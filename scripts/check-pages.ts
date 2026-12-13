import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import Papa from "papaparse";
import {
  buildReport,
  diffFingerprints,
  fingerprint,
  pageText,
  robotsAllows,
  robotsPolicy,
  truncateReport,
} from "../lib/pagecheck/index.ts";
import type { ChangedPage, ListingRef, ProblemPage, RobotsPolicy } from "../lib/pagecheck/index.ts";

const USER_AGENT = "labtrackr-page-check (+https://labtrackr.vercel.app)";
const AGENT_NAME = "labtrackr-page-check";
const TIMEOUT_MS = 20_000;
const DELAY_MS = 1_000;
const MAX_BODY_CHARS = 3_000_000;
const ISSUE_BODY_LIMIT = 60_000;

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const STATE_DIR = `${ROOT}.pagecheck`;
const STATE_FILE = `${STATE_DIR}/fingerprints.json`;
const REPORT_FILE = `${STATE_DIR}/report.md`;
const ISSUE_FILE = `${STATE_DIR}/issue.md`;
const LOCAL_CSV = `${ROOT}data/listings.csv`;

type PageState = { readonly fingerprint: ReadonlyArray<string>; readonly checked: string };
type State = Readonly<Record<string, PageState>>;
type Outcome =
  | { readonly kind: "ok"; readonly fingerprint: ReadonlyArray<string> }
  | { readonly kind: "skipped"; readonly reason: string }
  | { readonly kind: "blocked"; readonly reason: string }
  | { readonly kind: "failed"; readonly reason: string };

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let lastRequestAt = 0;
const politeFetch = async (url: string) => {
  const wait = lastRequestAt + DELAY_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
  return fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5" },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
};

const describeError = (error: unknown) => {
  if (!(error instanceof Error)) return String(error);
  if (error.name === "TimeoutError") return `timed out after ${TIMEOUT_MS / 1000} s`;
  const cause = error.cause;
  const code = cause instanceof Error && "code" in cause ? String(cause.code) : "";
  return code === "" ? error.message : `${error.message} (${code})`;
};

const parseListings = (csvText: string): ReadonlyMap<string, ReadonlyArray<ListingRef>> => {
  const parsed = Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: "greedy" });
  const fields = parsed.meta.fields ?? [];
  if (!fields.includes("id") || !fields.includes("link")) return new Map();
  return parsed.data.reduce((byLink, row) => {
    const link = (row.link ?? "").trim();
    const id = (row.id ?? "").trim();
    if (id === "" || !URL.canParse(link) || !/^https?:/.test(link)) return byLink;
    return new Map(byLink).set(link, [...(byLink.get(link) ?? []), { id, title: (row.title ?? "").trim() }]);
  }, new Map<string, ReadonlyArray<ListingRef>>());
};

const fetchSheetListings = async () => {
  const url = (process.env.LISTINGS_CSV_URL ?? "").trim();
  if (url === "") return new Map<string, ReadonlyArray<ListingRef>>();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? parseListings(await response.text()) : new Map<string, ReadonlyArray<ListingRef>>();
  } catch {
    return new Map<string, ReadonlyArray<ListingRef>>();
  }
};

const loadListings = async () => {
  const fromSheet = await fetchSheetListings();
  if (fromSheet.size > 0) return { links: fromSheet, source: "the Sheet" };
  if ((process.env.LISTINGS_CSV_URL ?? "").trim() !== "") {
    console.warn("Couldn't fetch the Sheet, using data/listings.csv");
  }
  return { links: parseListings(readFileSync(LOCAL_CSV, "utf8")), source: "data/listings.csv" };
};

const isPageState = (value: unknown): value is PageState =>
  typeof value === "object" &&
  value !== null &&
  "fingerprint" in value &&
  Array.isArray(value.fingerprint) &&
  value.fingerprint.every((entry: unknown) => typeof entry === "string") &&
  "checked" in value &&
  typeof value.checked === "string";

const loadState = (): State => {
  if (!existsSync(STATE_FILE)) return {};
  try {
    const parsed: unknown = JSON.parse(readFileSync(STATE_FILE, "utf8"));
    if (typeof parsed !== "object" || parsed === null) return {};
    return Object.fromEntries(Object.entries(parsed).filter((entry): entry is [string, PageState] => isPageState(entry[1])));
  } catch {
    return {};
  }
};

const robotsCache = new Map<string, Promise<RobotsPolicy>>();
const robotsFor = (origin: string) => {
  const cached = robotsCache.get(origin);
  if (cached !== undefined) return cached;
  const request = politeFetch(`${origin}/robots.txt`)
    .then(async (response) => robotsPolicy(response.status, await response.text()))
    .catch(() => robotsPolicy(null, ""));
  robotsCache.set(origin, request);
  return request;
};

const BLOCKED_STATUSES = [401, 403, 429];

const checkPage = async (link: string): Promise<Outcome> => {
  const url = new URL(link);
  const robots = await robotsFor(url.origin);
  if (!robots.reachable) return { kind: "skipped", reason: "skipped (robots.txt unreachable)" };
  if (!robotsAllows(robots.text, `${url.pathname}${url.search}`, AGENT_NAME)) {
    return { kind: "skipped", reason: "skipped (robots.txt)" };
  }
  try {
    const response = await politeFetch(link);
    if (BLOCKED_STATUSES.includes(response.status)) return { kind: "blocked", reason: `HTTP ${response.status}` };
    if (!response.ok) return { kind: "failed", reason: `HTTP ${response.status}` };
    const contentType = response.headers.get("content-type") ?? "";
    if (contentType !== "" && !/html|xml|text\//i.test(contentType)) {
      return { kind: "failed", reason: `not a web page (${contentType.split(";")[0]})` };
    }
    const body = (await response.text()).slice(0, MAX_BODY_CHARS);
    return { kind: "ok", fingerprint: fingerprint(pageText(body)) };
  } catch (error) {
    return { kind: "failed", reason: describeError(error) };
  }
};

const writeOutput = (changed: number) => {
  const outputFile = process.env.GITHUB_OUTPUT;
  if (outputFile) appendFileSync(outputFile, `changed=${changed}\n`);
  console.log(`changed=${changed}`);
};

const main = async () => {
  mkdirSync(STATE_DIR, { recursive: true });
  rmSync(REPORT_FILE, { force: true });
  rmSync(ISSUE_FILE, { force: true });

  const { links, source } = await loadListings();
  if (links.size === 0) {
    console.log("No listing links found in the Sheet or data/listings.csv; nothing checked, state left as it was.");
    writeOutput(0);
    return;
  }
  const previous = loadState();
  const baselineLost = process.env.PAGECHECK_BASELINE_EXPECTED === "true" && Object.keys(previous).length === 0;
  if (baselineLost) console.log("::warning::Baseline missing — all pages re-baselined this week");
  console.log(`Checking ${links.size} official pages (from ${source})`);

  const changed: ChangedPage[] = [];
  const blocked: ProblemPage[] = [];
  const failed: ProblemPage[] = [];
  const empty: ProblemPage[] = [];
  let baselineMissing = 0;
  let next: State = previous;

  for (const [link, listings] of links) {
    const before = previous[link];
    const outcome = await checkPage(link);

    if (outcome.kind === "skipped") {
      blocked.push({ link, listings, reason: outcome.reason });
      console.log(`${outcome.reason}  ${link}`);
    } else if (outcome.kind === "blocked") {
      blocked.push({ link, listings, reason: outcome.reason });
      console.log(`blocked ${outcome.reason}  ${link}`);
    } else if (outcome.kind === "failed") {
      failed.push({ link, listings, reason: outcome.reason });
      console.log(`failed (${outcome.reason})  ${link}`);
    } else {
      next = { ...next, [link]: { fingerprint: outcome.fingerprint, checked: new Date().toISOString() } };
      if (outcome.fingerprint.length === 0) {
        empty.push({ link, listings, reason: "no dates or status wording found" });
      }
      if (before === undefined) {
        baselineMissing += 1;
        console.log(`baseline  ${link}`);
      } else {
        const { added, removed } = diffFingerprints(before.fingerprint, outcome.fingerprint);
        if (added.length > 0 || removed.length > 0) {
          changed.push({ link, listings, added, removed });
          console.log(`CHANGED  ${link}`);
        } else {
          console.log(`unchanged  ${link}`);
        }
      }
    }
  }

  const report = buildReport({ changed, blocked, failed, empty, baselineMissing, baselineLost });
  writeFileSync(STATE_FILE, `${JSON.stringify(next, null, 2)}\n`);
  writeFileSync(REPORT_FILE, `${report}\n`);
  writeFileSync(ISSUE_FILE, `${truncateReport(report, ISSUE_BODY_LIMIT)}\n`);

  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) appendFileSync(summaryFile, `${report}\n`);
  console.log(
    `blocked=${blocked.length} failed=${failed.length} empty=${empty.length} baseline=${baselineMissing}`,
  );
  writeOutput(changed.length);
};

const shortMessage = (error: unknown) => {
  const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  return text.replace(/https?:\/\/\S+/g, "[link]").slice(0, 200);
};

try {
  await main();
} catch (error) {
  console.log(`Page check stopped unexpectedly (${shortMessage(error)}). No state was written.`);
  writeOutput(0);
}
