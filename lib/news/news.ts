import type { Listing } from "@/lib/data";

export const NEWS_DAYS = 30;
const MS_PER_DAY = 86_400_000;

export type NewsKind = "opened" | "updated" | "added";
export type NewsListing = Pick<Listing, "id" | "title" | "opens" | "closes" | "added" | "update">;
export type NewsItem<Row extends NewsListing = NewsListing> = {
  readonly listing: Row;
  readonly kind: NewsKind;
  readonly date: string;
  readonly text: string;
};
export type NewsDay<Row extends NewsListing = NewsListing> = {
  readonly date: string;
  readonly items: ReadonlyArray<NewsItem<Row>>;
};

const KIND_ORDER: Readonly<Record<NewsKind, number>> = { opened: 0, updated: 1, added: 2 };

const daysBefore = (isoDate: string, days: number): string =>
  new Date(Date.parse(`${isoDate}T00:00:00Z`) - days * MS_PER_DAY).toISOString().slice(0, 10);

const itemsFor = <Row extends NewsListing>(listing: Row, today: string): ReadonlyArray<NewsItem<Row>> => {
  const { added, opens, closes, update } = listing;
  const isStillOpen = closes === "" || closes >= today;
  return [
    ...(added === "" ? [] : [{ listing, kind: "added" as const, date: added, text: "" }]),
    ...(opens > added && isStillOpen ? [{ listing, kind: "opened" as const, date: opens, text: "" }] : []),
    ...(update !== null && update.date > added
      ? [{ listing, kind: "updated" as const, date: update.date, text: update.text }]
      : []),
  ];
};

const inNewsOrder = (a: NewsItem, b: NewsItem): number =>
  b.date.localeCompare(a.date) ||
  KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
  a.listing.title.localeCompare(b.listing.title, "en", { sensitivity: "base" });

/** What happened today and in the 30 days before, newest day first. */
export const recentNews = <Row extends NewsListing>(input: {
  readonly listings: ReadonlyArray<Row>;
  readonly today: string;
}): ReadonlyArray<NewsDay<Row>> => {
  const { listings, today } = input;
  const earliest = daysBefore(today, NEWS_DAYS);
  const items = listings
    .flatMap((listing) => itemsFor(listing, today))
    .filter(({ date }) => date >= earliest && date <= today);
  const sorted = [...items].sort(inNewsOrder);
  return [...new Set(sorted.map(({ date }) => date))].map((date) => ({
    date,
    items: sorted.filter((item) => item.date === date),
  }));
};
