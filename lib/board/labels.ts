import type { Listing, ListingType, StudyYear } from "@/lib/data";
import type { Recurring, Status, StatusKind } from "@/lib/status";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const splitDate = (isoDate: string) => {
  const match = ISO_DATE.exec(isoDate);
  if (!match) return null;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? { year: match[1], month, day: String(Number(match[3])) } : null;
};

export const formatDayMonth = (isoDate: string): string => {
  const parts = splitDate(isoDate);
  return parts ? `${parts.day} ${parts.month}` : isoDate;
};

export const formatShortDate = (isoDate: string): string => {
  const parts = splitDate(isoDate);
  return parts ? `${parts.day} ${parts.month} ${parts.year}` : isoDate;
};

export const STUDY_YEAR_CHOICES: ReadonlyArray<StudyYear> = [1, 2, 3];

const YEAR_LABELS: Readonly<Record<StudyYear, string>> = { 1: "1st year", 2: "2nd year", 3: "3rd year" };

export const yearLabel = (year: StudyYear): string => YEAR_LABELS[year];

export const yearsShortLabel = (years: ReadonlyArray<StudyYear>): string => {
  if (years.length === 0) return "Not stated";
  if (years.length === STUDY_YEAR_CHOICES.length) return "Any year";
  const [first] = years;
  const last = years[years.length - 1];
  if (years.length === 1) return `Year ${first}`;
  const consecutive = years.every((year, index) => year === first + index);
  return consecutive ? `Years ${first}–${last}` : `Years ${years.join(", ")}`;
};

export const yearFromValue = (value: string): StudyYear | null =>
  STUDY_YEAR_CHOICES.find((year) => String(year) === value) ?? null;

export const STATUS_KINDS: ReadonlyArray<StatusKind> = [
  "closing-soon",
  "open",
  "opening-soon",
  "upcoming",
  "expected",
  "rolling",
  "tbc",
  "closed",
];

export const isStatusKind = (value: string): value is StatusKind => STATUS_KINDS.some((kind) => kind === value);

export const STATUS_NAMES: Readonly<Record<StatusKind, string>> = {
  "closing-soon": "Closing soon",
  open: "Open",
  "opening-soon": "Opening soon",
  upcoming: "Upcoming",
  expected: "Expected",
  rolling: "Rolling",
  tbc: "Dates TBC",
  closed: "Closed",
};

/** The Status menu's wording. It must match what `filterRows` keeps for each choice. */
export const statusFilterLabel = (kind: StatusKind): string =>
  kind === "open" ? "Open (including closing soon)" : STATUS_NAMES[kind];

const capitalise = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

const daysLeftLabel = (daysLeft: number): string => {
  if (daysLeft <= 0) return "closes today";
  return daysLeft === 1 ? "1 day left" : `${daysLeft} days left`;
};

const daysUntilLabel = (daysUntil: number): string =>
  daysUntil === 1 ? "Opens in 1 day" : `Opens in ${daysUntil} days`;

export const countdownLabel = (status: Status): string | null => {
  switch (status.kind) {
    case "closing-soon":
      return capitalise(daysLeftLabel(status.daysLeft));
    case "open":
      return status.daysLeft === null ? "Closing date TBC" : capitalise(daysLeftLabel(status.daysLeft));
    case "opening-soon":
    case "upcoming":
      return daysUntilLabel(status.daysUntil);
    case "closed":
      return `Closed on ${formatShortDate(status.closes)}`;
    case "expected":
    case "rolling":
    case "tbc":
      return null;
  }
};

const RECURRING_LABELS: Readonly<Record<Recurring, string>> = {
  Y: "Runs every year",
  N: "One-off",
  rolling: "Rolling, no fixed deadline",
};

export const recurringLabel = (recurring: Recurring): string => RECURRING_LABELS[recurring];

export const statusLabel = (status: Status): string => {
  switch (status.kind) {
    case "closing-soon":
      return `Closing soon · ${daysLeftLabel(status.daysLeft)}`;
    case "open":
      return status.closes ? `Open · closes ${formatDayMonth(status.closes)}` : "Open · closing date TBC";
    case "opening-soon":
      return `Opening soon · opens ${formatDayMonth(status.opens)}`;
    case "upcoming":
      return `Upcoming · opens ${formatDayMonth(status.opens)}`;
    case "expected":
      return `Expected · ${status.text}`;
    case "rolling":
      return "Rolling";
    case "tbc":
      return "Dates TBC";
    case "closed":
      return status.runsAgain ? "Closed for this round" : "Closed";
  }
};

export const LISTING_TYPE_ORDER: ReadonlyArray<ListingType> = [
  "uni_scheme",
  "society_bursary",
  "international",
  "industry",
];

export const isListingType = (value: string): value is ListingType =>
  LISTING_TYPE_ORDER.some((type) => type === value);

const TYPE_LABELS: Readonly<Record<ListingType, string>> = {
  uni_scheme: "University scheme",
  society_bursary: "Society bursary",
  international: "International programme",
  industry: "Industry",
};

export const typeLabel = (type: ListingType): string => TYPE_LABELS[type];

const KNOWN_FIELD_LABELS: Readonly<Record<string, string>> = {
  biochem: "Biochemistry",
  neuro: "Neuroscience",
  neurotech: "Neurotech",
  "infection-immunity": "Infection and immunity",
  "cell-developmental": "Cell and developmental",
  "engineering-biology": "Engineering biology",
  "physiology-pharmacology": "Physiology and pharmacology",
  "cardio-respiratory": "Cardio-respiratory",
  "metabolism-endocrine": "Metabolism and endocrine",
};

export const fieldLabel = (field: string): string =>
  KNOWN_FIELD_LABELS[field] ?? capitalise(field.replaceAll("-", " "));

export const fundedLabel = (funded: string): string => (funded === "Y" ? "Yes" : funded === "N" ? "No" : funded);

const SHORT_FIELD_LABELS: Readonly<Record<string, string>> = {
  microbiology: "Microbio",
  biochem: "Biochem",
  neuro: "Neuro",
  neurotech: "Neurotech",
  general: "General",
};

export const shortFieldLabel = (field: string): string => SHORT_FIELD_LABELS[field] ?? fieldLabel(field);

export const sourceLabel = ({ sourceType, thirdParty }: Pick<Listing, "sourceType" | "thirdParty">): string => {
  if (thirdParty) return sourceType;
  const detail = sourceType.replace(/^official/i, "").trim();
  return detail === "" ? "official page" : `official page ${detail}`;
};
