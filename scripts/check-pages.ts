import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import Papa from "papaparse";
import { buildReport, diffFingerprints, fingerprint, pageText, robotsAllows } from "../lib/pagecheck/index.ts";
import type { ChangedPage, ListingRef, ProblemPage } from "../lib/pagecheck/index.ts";

const USER_AGENT = "labtrackr-page-check (+https://labtrackr.vercel.app)";
const AGENT_NAME = "labtrackr-page-check";
const TIMEOUT_MS = 20_000;
const DELAY_MS = 1_000;
const MAX_BODY_CHARS = 3_000_000;

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const STATE_DIR = `${ROOT}.pagecheck`;
const STATE_FILE = `${STATE_DIR}/fingerprints.json`;
const REPORT_FILE = `${STATE_DIR}/report.md`;
const LOCAL_CSV = `${ROOT}data/listings.csv`;

type PageState = { readonly fingerprint: ReadonlyArray<string>; readonly checked: string };
type State = Readonly<Record<string, PageState>>;
type Outcome =
  | { readonly kind: "ok"; readonly fingerprint: ReadonlyArray<string> }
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

const loadCsvText = async () => {
  const url = (process.env.LISTINGS_CSV_URL ?? "").trim();
  if (url !== "") {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.ok) return { text: await response.text(), source: "LISTINGS_CSV_URL" };
      console.warn(`LISTINGS_CSV_URL answered HTTP ${response.status}; using data/listings.csv instead`);
    } catch (error) {
      console.warn(`LISTINGS_CSV_URL could not be fetched (${describeError(error)}); using data/listings.csv instead`);
    }
  }
  return { text: readFileSync(LOCAL_CSV, "utf8"), source: "data/listings.csv" };
};

const listingsByLink = (csvText: string): ReadonlyMap<string, ReadonlyArray<ListingRef>> =>
  Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: "greedy" }).data.reduce(
    (byLink, row) => {
      const link = (row.link ?? "").trim();
      const id = (row.id ?? "").trim();
      if (id === "" || !URL.canParse(link) || !/^https?:/.test(link)) return byLink;
      return new Map(byLink).set(link, [...(byLink.get(link) ?? []), { id, title: (row.title ?? "").trim() }]);
    },
    new Map<string, ReadonlyArray<ListingRef>>(),
  );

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

const robotsCache = new Map<string, Promise<string>>();
const robotsFor = (origin: string) => {
  const cached = robotsCache.get(origin);
  if (cached !== undefined) return cached;
  const request = politeFetch(`${origin}/robots.txt`)
    .then((response) => (response.ok ? response.text() : ""))
    .catch(() => "");
  robotsCache.set(origin, request);
  return request;
};

const BLOCKED_STATUSES = [401, 403, 429];

const checkPage = async (link: string): Promise<Outcome | { readonly kind: "robots" }> => {
  const url = new URL(link);
  const robots = await robotsFor(url.origin);
  if (!robotsAllows(robots, `${url.pathname}${url.search}`, AGENT_NAME)) return { kind: "robots" };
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

const main = async () => {
  const { text, source } = await loadCsvText();
  const links = listingsByLink(text);
  const previous = loadState();
  console.log(`Checking ${links.size} official pages (from ${source})`);

  const changed: ChangedPage[] = [];
  const blocked: ProblemPage[] = [];
  const failed: ProblemPage[] = [];
  let baselineMissing = 0;
  let next: State = {};

  for (const [link, listings] of links) {
    const before = previous[link];
    const outcome = await checkPage(link);
    next = before === undefined ? next : { ...next, [link]: before };

    if (outcome.kind === "robots") {
      blocked.push({ link, listings, reason: "skipped (robots.txt)" });
      console.log(`skipped (robots.txt)  ${link}`);
    } else if (outcome.kind === "blocked") {
      blocked.push({ link, listings, reason: outcome.reason });
      console.log(`blocked ${outcome.reason}  ${link}`);
    } else if (outcome.kind === "failed") {
      failed.push({ link, listings, reason: outcome.reason });
      console.log(`failed (${outcome.reason})  ${link}`);
    } else {
      next = { ...next, [link]: { fingerprint: outcome.fingerprint, checked: new Date().toISOString() } };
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

  const report = buildReport({ changed, blocked, failed, baselineMissing });
  mkdirSync(STATE_DIR, { recursive: true });
  writeFileSync(STATE_FILE, `${JSON.stringify(next, null, 2)}\n`);
  writeFileSync(REPORT_FILE, `${report}\n`);

  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) appendFileSync(summaryFile, `${report}\n`);
  const outputFile = process.env.GITHUB_OUTPUT;
  if (outputFile) appendFileSync(outputFile, `changed=${changed.length}\n`);

  console.log(
    `changed=${changed.length} blocked=${blocked.length} failed=${failed.length} baseline=${baselineMissing}`,
  );
};

await main();
