import type { Sort } from "./rows";

type SortChoice = { readonly value: string; readonly label: string; readonly sort: NonNullable<Sort> };

const choice = (key: SortChoice["sort"]["key"], direction: SortChoice["sort"]["direction"], label: string): SortChoice => ({
  value: `${key}:${direction}`,
  label,
  sort: { key, direction },
});

/** The phone's "Sort by" menu: everything the laptop's column headings can do. No choice means grouped by status. */
export const SORT_CHOICES: ReadonlyArray<SortChoice> = [
  choice("closes", "asc", "Closing date, soonest first"),
  choice("opens", "asc", "Opening date, earliest first"),
  choice("title", "asc", "Title, A to Z"),
  choice("organisation", "asc", "Organisation, A to Z"),
  choice("closes", "desc", "Closing date, latest first"),
  choice("opens", "desc", "Opening date, latest first"),
  choice("title", "desc", "Title, Z to A"),
  choice("organisation", "desc", "Organisation, Z to A"),
];

export const sortFromValue = (value: string): Sort => SORT_CHOICES.find((option) => option.value === value)?.sort ?? null;

export const valueOfSort = (sort: Sort): string =>
  SORT_CHOICES.find((option) => option.sort.key === sort?.key && option.sort.direction === sort.direction)?.value ?? "";
