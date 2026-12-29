import type { Listing, ListingType, StudyYear } from "@/lib/data";
import { matchScore, searchWords } from "@/lib/search";
import type { SearchWord } from "@/lib/search";
import { compareByStatus, getStatus } from "@/lib/status";
import type { Status, StatusKind } from "@/lib/status";
import { fieldLabel, typeLabel } from "./labels";
import { stageFor } from "./tracker";
import type { Tracker } from "./tracker";

export type BoardRow = {
  readonly listing: Listing;
  readonly status: Status;
  readonly lastCycle: boolean;
};

export type Filters = {
  readonly search: string;
  readonly field: string;
  readonly type: ListingType | "";
  readonly fundedOnly: boolean;
  readonly statusKind: StatusKind | "";
  readonly trackedOnly: boolean;
  readonly year: StudyYear | null;
};

export const NO_FILTERS: Filters = {
  search: "",
  field: "",
  type: "",
  fundedOnly: false,
  statusKind: "",
  trackedOnly: false,
  year: null,
};

export type SortKey = "title" | "organisation" | "opens" | "closes";
export type Sort = { readonly key: SortKey; readonly direction: "asc" | "desc" } | null;

export type Band = { readonly kind: StatusKind | null; readonly rows: ReadonlyArray<BoardRow> };

export const isLastCycle = (status: Status, closes: string, today: string): boolean =>
  (status.kind === "expected" || status.kind === "tbc") && closes !== "" && closes < today;

export const buildRows = (listings: ReadonlyArray<Listing>, today: string): ReadonlyArray<BoardRow> =>
  listings.map((listing) => {
    const status = getStatus(listing, today);
    return { listing, status, lastCycle: isLastCycle(status, listing.closes, today) };
  });

/**
 * Rows stay in status order, so every place counts the same: a listing either matches or it doesn't.
 * The "general" tag is left out, or typing "gene" would find every General listing.
 */
const matchesSearch = (listing: Listing, words: ReadonlyArray<SearchWord>): boolean => {
  if (words.length === 0) return true;
  const fields = listing.fields
    .filter((field) => field !== "general")
    .map(fieldLabel)
    .join(" ");
  const places = [listing.title, listing.organisation, fields, listing.location, typeLabel(listing.type)].map((text) => ({
    text,
    wholeWord: 1,
    wordStart: 1,
  }));
  return matchScore({ places, topic: `${listing.title} ${fields}`, words }) > 0;
};

const matchesField = (listing: Listing, field: string): boolean =>
  field === "" || listing.fields.includes(field) || listing.fields.includes("general");

const matchesYear = (listing: Listing, year: StudyYear | null): boolean =>
  year === null || listing.years.length === 0 || listing.years.includes(year);

/** "Open" means "can I apply now?", so it includes listings that close soon. */
const matchesStatus = (status: Status, kind: StatusKind | ""): boolean =>
  kind === "" || status.kind === kind || (kind === "open" && status.kind === "closing-soon");

export const filterRows = (
  rows: ReadonlyArray<BoardRow>,
  filters: Filters,
  tracker: Tracker,
): ReadonlyArray<BoardRow> => {
  const words = searchWords(filters.search);
  return rows.filter(
    ({ listing, status }) =>
      matchesSearch(listing, words) &&
      matchesField(listing, filters.field) &&
      matchesYear(listing, filters.year) &&
      (filters.type === "" || listing.type === filters.type) &&
      (!filters.fundedOnly || listing.funded === "Y") &&
      matchesStatus(status, filters.statusKind) &&
      (!filters.trackedOnly || stageFor(tracker, listing.id) !== null),
  );
};

const byStatus = (a: BoardRow, b: BoardRow): number => compareByStatus(a.status, b.status);

const groupByStatus = (sorted: ReadonlyArray<BoardRow>): ReadonlyArray<Band> =>
  sorted.reduce<ReadonlyArray<Band>>((bands, row) => {
    const last = bands.at(-1);
    return last && last.kind === row.status.kind
      ? [...bands.slice(0, -1), { kind: last.kind, rows: [...last.rows, row] }]
      : [...bands, { kind: row.status.kind, rows: [row] }];
  }, []);

const textOf = (row: BoardRow, key: "title" | "organisation"): string => row.listing[key];
/** A yearly scheme whose round is over sorts as if it had no date, so it never comes before a deadline you can still meet. */
const isRoundOver = ({ status, lastCycle }: BoardRow): boolean => lastCycle || (status.kind === "closed" && status.runsAgain);

const dateOf = (row: BoardRow, key: "opens" | "closes"): string => (isRoundOver(row) ? "" : row.listing[key]);

const compareBy = (key: SortKey, directionSign: 1 | -1) => (a: BoardRow, b: BoardRow): number => {
  if (key === "title" || key === "organisation") {
    return directionSign * textOf(a, key).localeCompare(textOf(b, key), "en", { sensitivity: "base" });
  }
  const left = dateOf(a, key);
  const right = dateOf(b, key);
  if (left === right) return 0;
  if (left === "") return 1;
  if (right === "") return -1;
  return directionSign * (left < right ? -1 : 1);
};

export const arrangeRows = (rows: ReadonlyArray<BoardRow>, sort: Sort): ReadonlyArray<Band> => {
  const inBoardOrder = [...rows].sort(byStatus);
  if (sort === null) return groupByStatus(inBoardOrder);
  if (rows.length === 0) return [];
  const sorted = [...inBoardOrder].sort(compareBy(sort.key, sort.direction === "asc" ? 1 : -1));
  return [{ kind: null, rows: sorted }];
};

export const nextSort = (current: Sort, key: SortKey): Sort => {
  if (current === null || current.key !== key) return { key, direction: "asc" };
  return current.direction === "asc" ? { key, direction: "desc" } : null;
};

export const fieldsIn = (listings: ReadonlyArray<Listing>): ReadonlyArray<string> =>
  [...new Set(listings.flatMap((listing) => listing.fields))].filter((field) => field !== "general").sort();

const sameOrganisation = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

export const moreFromOrganisation = (
  listings: ReadonlyArray<Listing>,
  listing: Listing,
): ReadonlyArray<Listing> =>
  listings
    .filter((other) => other.id !== listing.id && sameOrganisation(other.organisation, listing.organisation))
    .toSorted((a, b) => a.title.localeCompare(b.title, "en", { sensitivity: "base" }));

export type BandChoice = "open" | "folded" | undefined;

export const isBandOpen = (band: { readonly kind: StatusKind; readonly filters: Filters; readonly choice: BandChoice }): boolean => {
  const { kind, filters, choice } = band;
  if (choice !== undefined) return choice === "open";
  if (kind !== "closed") return true;
  return filters.statusKind === kind || filters.trackedOnly || filters.year !== null || filters.search.trim() !== "";
};
