const MONTH_NUMBERS: Readonly<Record<string, number>> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sept: 9,
  sep: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

const MONTH = "(january|february|march|april|may|june|july|august|september|october|november|december|sept|jan|feb|mar|apr|jun|jul|aug|sep|oct|nov|dec)";
const YEAR = "(20(?:2[5-9]|30))";
const DAY = "(\\d{1,2})";
const ORDINAL = "(?:st|nd|rd|th)?";

type DateMatch = { readonly year: number; readonly month: number; readonly day: number | null };
type DatePattern = { readonly regex: RegExp; readonly read: (groups: ReadonlyArray<string>) => DateMatch };

const monthNumber = (name: string) => MONTH_NUMBERS[name.toLowerCase()] ?? 0;

const DATE_PATTERNS: ReadonlyArray<DatePattern> = [
  {
    regex: new RegExp(`\\b${YEAR}-(\\d{2})-(\\d{2})\\b`, "gi"),
    read: ([year, month, day]) => ({ year: Number(year), month: Number(month), day: Number(day) }),
  },
  {
    regex: new RegExp(`\\b${DAY}/(\\d{1,2})/${YEAR}\\b`, "gi"),
    read: ([day, month, year]) => ({ year: Number(year), month: Number(month), day: Number(day) }),
  },
  {
    regex: new RegExp(`\\b${DAY}${ORDINAL}\\s+(?:of\\s+)?${MONTH}\\b\\.?,?\\s+${YEAR}\\b`, "gi"),
    read: ([day, month, year]) => ({ year: Number(year), month: monthNumber(month), day: Number(day) }),
  },
  {
    regex: new RegExp(`\\b${MONTH}\\b\\.?\\s+${DAY}${ORDINAL},?\\s+${YEAR}\\b`, "gi"),
    read: ([month, day, year]) => ({ year: Number(year), month: monthNumber(month), day: Number(day) }),
  },
  {
    regex: new RegExp(`\\b${MONTH}\\b\\.?,?\\s+${YEAR}\\b`, "gi"),
    read: ([month, year]) => ({ year: Number(year), month: monthNumber(month), day: null }),
  },
];

const isRealDate = ({ year, month, day }: DateMatch) => {
  if (month < 1 || month > 12) return false;
  if (day === null) return true;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day >= 1 && day <= lastDay;
};

const pad = (value: number) => String(value).padStart(2, "0");

const formatDate = ({ year, month, day }: DateMatch) =>
  `date: ${year}-${pad(month)}${day === null ? "" : `-${pad(day)}`}`;

const collectDates = (text: string) =>
  DATE_PATTERNS.reduce<{ readonly found: ReadonlyArray<string>; readonly rest: string }>(
    ({ found, rest }, pattern) => {
      const dates = Array.from(rest.matchAll(pattern.regex)).map((match) => pattern.read(match.slice(1)));
      return {
        found: [...found, ...dates.filter(isRealDate).map(formatDate)],
        rest: rest.replace(pattern.regex, " "),
      };
    },
    { found: [], rest: text },
  ).found;

const STATUS_PHRASES: ReadonlyArray<string> = [
  "applications are now open",
  "applications open",
  "applications are closed",
  "applications closed",
  "now closed",
  "deadline",
  "closing date",
  "opens in",
  "will open",
  "not running",
  "suspended",
  "paused",
];

const STATUS_PATTERNS = STATUS_PHRASES.map((phrase) => ({
  phrase,
  regex: new RegExp(`\\b${phrase.replace(/ /g, "\\s+")}\\b`, "i"),
}));

const LINK_HINTS = /\bopens\s+in\s+(?:a\s+)?new\s+(?:tab|window)\b/gi;

const collectStatuses = (text: string) =>
  STATUS_PATTERNS.filter(({ regex }) => regex.test(text.replace(LINK_HINTS, " "))).map(({ phrase }) => `status: ${phrase}`);

export const fingerprint = (text: string): ReadonlyArray<string> =>
  [...new Set([...collectDates(text), ...collectStatuses(text)])].sort();
