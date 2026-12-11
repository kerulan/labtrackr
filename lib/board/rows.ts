import type { Listing, ListingType } from "@/lib/data";
import { compareByStatus, getStatus } from "@/lib/status";
import type { Status, StatusKind } from "@/lib/status";
import { stageFor } from "./tracker";
import type { Tracker } from "./tracker";

export type BoardRow = { readonly listing: Listing; readonly status: Status };

export type Filters = {
  readonly search: string;
  readonly field: string;
  readonly type: ListingType | "";
  readonly fundedOnly: boolean;
  readonly statusKind: StatusKind | "";
  readonly trackedOnly: boolean;
};

export const NO_FILTERS: Filters = {
  search: "",
  field: "",
  type: "",
  fundedOnly: false,
  statusKind: "",
  trackedOnly: false,
};

export type SortKey = "title" | "organisation" | "opens" | "closes";
export type Sort = { readonly key: SortKey; readonly direction: "asc" | "desc" } | null;

export type Band = { readonly kind: StatusKind | null; readonly rows: ReadonlyArray<BoardRow> };

export const buildRows = (listings: ReadonlyArray<Listing>, today: string): ReadonlyArray<BoardRow> =>
  listings.map((listing) => ({ listing, status: getStatus(listing, today) }));

const matchesSearch = (listing: Listing, search: string): boolean => {
  const needle = search.trim().toLowerCase();
  return needle === "" || `${listing.title}\n${listing.organisation}`.toLowerCase().includes(needle);
};

const matchesField = (listing: Listing, field: string): boolean =>
  field === "" || listing.fields.includes(field) || listing.fields.includes("general");

export const filterRows = (
  rows: ReadonlyArray<BoardRow>,
  filters: Filters,
  tracker: Tracker,
): ReadonlyArray<BoardRow> =>
  rows.filter(
    ({ listing, status }) =>
      matchesSearch(listing, filters.search) &&
      matchesField(listing, filters.field) &&
      (filters.type === "" || listing.type === filters.type) &&
      (!filters.fundedOnly || listing.funded === "Y") &&
      (filters.statusKind === "" || status.kind === filters.statusKind) &&
      (!filters.trackedOnly || stageFor(tracker, listing.id) !== null),
  );

const byStatus = (a: BoardRow, b: BoardRow): number => compareByStatus(a.status, b.status);

const groupByStatus = (sorted: ReadonlyArray<BoardRow>): ReadonlyArray<Band> =>
  sorted.reduce<ReadonlyArray<Band>>((bands, row) => {
    const last = bands.at(-1);
    return last && last.kind === row.status.kind
      ? [...bands.slice(0, -1), { kind: last.kind, rows: [...last.rows, row] }]
      : [...bands, { kind: row.status.kind, rows: [row] }];
  }, []);

const textOf = (row: BoardRow, key: "title" | "organisation"): string => row.listing[key];
const dateOf = (row: BoardRow, key: "opens" | "closes"): string => row.listing[key];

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

export const isLastCycle = (status: Status, closes: string, today: string): boolean =>
  (status.kind === "expected" || status.kind === "tbc") && closes !== "" && closes < today;
