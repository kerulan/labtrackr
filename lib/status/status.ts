export type Recurring = "Y" | "N" | "rolling";

export type StatusInput = {
  readonly opens: string;
  readonly closes: string;
  readonly expected: string;
  readonly recurring: Recurring;
};

export type Status =
  | { readonly kind: "closing-soon"; readonly closes: string; readonly daysLeft: number }
  | { readonly kind: "open"; readonly closes: string | null; readonly daysLeft: number | null }
  | { readonly kind: "opening-soon"; readonly opens: string; readonly daysUntil: number }
  | { readonly kind: "upcoming"; readonly opens: string; readonly daysUntil: number }
  | { readonly kind: "expected"; readonly text: string }
  | { readonly kind: "rolling"; readonly text: string }
  | { readonly kind: "tbc" }
  | { readonly kind: "closed"; readonly closes: string; readonly runsAgain: boolean };

export type StatusKind = Status["kind"];

const CLOSING_SOON_DAYS = 7;
const OPENING_SOON_DAYS = 30;
/** After this, a yearly scheme's old deadline says little about the next round, so it goes back to Dates TBC. */
const CLOSED_THIS_ROUND_DAYS = 180;
const MS_PER_DAY = 86_400_000;

const toUtcDay = (isoDate: string): number => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
};

const daysBetween = (from: string, to: string): number => toUtcDay(to) - toUtcDay(from);

const withoutCurrentDates = (listing: StatusInput): Status => {
  const text = listing.expected.trim();
  if (listing.recurring === "rolling") return { kind: "rolling", text };
  if (text) return { kind: "expected", text };
  return { kind: "tbc" };
};

const afterClosing = (listing: StatusInput, closes: string, today: string): Status => {
  if (listing.recurring !== "Y") return { kind: "closed", closes, runsAgain: false };
  const text = listing.expected.trim();
  if (text) return { kind: "expected", text };
  return daysBetween(closes, today) <= CLOSED_THIS_ROUND_DAYS ? { kind: "closed", closes, runsAgain: true } : { kind: "tbc" };
};

const beforeOpening = (opens: string, today: string): Status => {
  const daysUntil = daysBetween(today, opens);
  return daysUntil <= OPENING_SOON_DAYS
    ? { kind: "opening-soon", opens, daysUntil }
    : { kind: "upcoming", opens, daysUntil };
};

const whileOpen = (closes: string, today: string): Status => {
  if (!closes) return { kind: "open", closes: null, daysLeft: null };
  const daysLeft = daysBetween(today, closes);
  return daysLeft <= CLOSING_SOON_DAYS
    ? { kind: "closing-soon", closes, daysLeft }
    : { kind: "open", closes, daysLeft };
};

export const getStatus = (listing: StatusInput, today: string): Status => {
  const { opens, closes } = listing;
  if (closes && daysBetween(today, closes) < 0) return afterClosing(listing, closes, today);
  if (opens && daysBetween(today, opens) > 0) return beforeOpening(opens, today);
  if (opens || closes) return whileOpen(closes, today);
  return withoutCurrentDates(listing);
};

const GROUP_ORDER: ReadonlyArray<StatusKind> = [
  "closing-soon",
  "open",
  "opening-soon",
  "upcoming",
  "expected",
  "rolling",
  "tbc",
  "closed",
];

const FAR_FUTURE = Number.MAX_SAFE_INTEGER;

const withinGroupKey = (status: Status): number => {
  switch (status.kind) {
    case "closing-soon":
      return toUtcDay(status.closes);
    case "open":
      return status.closes ? toUtcDay(status.closes) : FAR_FUTURE;
    case "opening-soon":
    case "upcoming":
      return toUtcDay(status.opens);
    case "closed":
      return -toUtcDay(status.closes);
    default:
      return 0;
  }
};

export const compareByStatus = (a: Status, b: Status): number =>
  GROUP_ORDER.indexOf(a.kind) - GROUP_ORDER.indexOf(b.kind) || withinGroupKey(a) - withinGroupKey(b);

const londonDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const todayInLondon = (now: Date): string => londonDate.format(now);
