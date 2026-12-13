export type ListingRef = { readonly id: string; readonly title: string };
export type ChangedPage = {
  readonly link: string;
  readonly listings: ReadonlyArray<ListingRef>;
  readonly added: ReadonlyArray<string>;
  readonly removed: ReadonlyArray<string>;
};
export type ProblemPage = {
  readonly link: string;
  readonly listings: ReadonlyArray<ListingRef>;
  readonly reason: string;
};
export type ReportInput = {
  readonly changed: ReadonlyArray<ChangedPage>;
  readonly blocked: ReadonlyArray<ProblemPage>;
  readonly failed: ReadonlyArray<ProblemPage>;
  readonly empty: ReadonlyArray<ProblemPage>;
  readonly baselineMissing: number;
  readonly baselineLost: boolean;
};

const MAX_LINES_PER_SIDE = 30;

const listingName = ({ id, title }: ListingRef) => `\`${id}\` ${title}`;

const changeLines = (sign: string, entries: ReadonlyArray<string>) => [
  ...entries.slice(0, MAX_LINES_PER_SIDE).map((entry) => `- ${sign} ${entry}`),
  ...(entries.length > MAX_LINES_PER_SIDE ? [`- ... and ${entries.length - MAX_LINES_PER_SIDE} more`] : []),
];

const changedSection = (pages: ReadonlyArray<ChangedPage>) => [
  `## Changed (${pages.length})`,
  ...(pages.length === 0
    ? ["No pages changed since the last check."]
    : pages.flatMap((page) => [
        `### ${page.listings.map(listingName).join("; ")}`,
        page.link,
        ...changeLines("+", page.added),
        ...changeLines("−", page.removed),
      ])),
];

const problemSection = (heading: string, pages: ReadonlyArray<ProblemPage>) => [
  `## ${heading} (${pages.length})`,
  ...(pages.length === 0
    ? ["None."]
    : pages.map((page) => `- ${page.listings.map(listingName).join("; ")}: ${page.link} (${page.reason})`)),
];

const emptySection = (pages: ReadonlyArray<ProblemPage>) => [
  ...problemSection("Nothing to track", pages),
  ...(pages.length === 0 ? [] : ["These pages have no dates or status text, so changes can't be seen. The page may be JS-rendered: check by hand."]),
];

export const buildReport = ({ changed, blocked, failed, empty, baselineMissing, baselineLost }: ReportInput): string =>
  [
    "# Official pages check",
    ...(baselineLost ? ["**Baseline missing — all pages re-baselined this week.** Changes since the last check could not be detected."] : []),
    "Dates or status wording on these official pages changed since the last weekly check. Open each page and, if the Sheet row is out of date, update it by hand. Nothing was edited automatically.",
    ...changedSection(changed),
    ...problemSection("Blocked bots — check by hand", blocked),
    ...problemSection("Couldn't load", failed),
    ...emptySection(empty),
    `## No baseline yet (${baselineMissing})`,
    "Pages seen for the first time this run; they are compared from the next run on.",
  ].join("\n\n");

const TRUNCATION_NOTE = "…truncated, see the run summary";

export const truncateReport = (report: string, limit: number): string => {
  if (report.length <= limit) return report;
  const room = limit - TRUNCATION_NOTE.length - 2;
  const cutAt = report.lastIndexOf("\n", room);
  return `${report.slice(0, cutAt > 0 ? cutAt : room)}\n\n${TRUNCATION_NOTE}`;
};
