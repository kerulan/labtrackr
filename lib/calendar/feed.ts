import { NO_FILTERS, buildRows, fieldLabel, filterRows, isListingType, typeLabel, yearFromValue, yearLabel } from "@/lib/board";
import type { Filters } from "@/lib/board";
import type { Listing } from "@/lib/data";
import { SITE } from "@/lib/site";
import { calendarText, escapeText, eventsFor } from "./calendar";

/** The board filters a subscription can follow. Never the tracker: that would mean sending someone's choices to the server. */
export type FeedFilters = Pick<Filters, "field" | "type" | "year">;

export const NO_FEED_FILTERS: FeedFilters = { field: "", type: "", year: null };

const FEED_PATH = "/calendar.ics";
const REFRESH_EVERY = "PT12H";
const FIELD_TAG = /^[a-z]+(?:-[a-z]+)*$/;
const LONGEST_FIELD_TAG = 40;

/** Null when a filter is there but makes no sense, so nobody subscribes to the wrong list by accident. */
export const parseFeedFilters = (params: URLSearchParams): FeedFilters | null => {
  const field = params.get("field") ?? "";
  const type = params.get("type") ?? "";
  const yearText = params.get("year") ?? "";
  const year = yearFromValue(yearText);
  if (field !== "" && (field.length > LONGEST_FIELD_TAG || !FIELD_TAG.test(field))) return null;
  if (type !== "" && !isListingType(type)) return null;
  if (yearText !== "" && year === null) return null;
  return { field, type, year };
};

export const feedName = ({ field, type, year }: FeedFilters): string => {
  const parts = [
    ...(field === "" ? [] : [fieldLabel(field)]),
    ...(type === "" ? [] : [typeLabel(type)]),
    ...(year === null ? [] : [yearLabel(year)]),
  ];
  return `${SITE.name}: ${parts.length === 0 ? "all deadlines" : parts.join(", ")}`;
};

export const buildFeed = (input: {
  readonly listings: ReadonlyArray<Listing>;
  readonly filters: FeedFilters;
  readonly today: string;
  readonly stamp: Date;
}): string => {
  const { listings, filters, today, stamp } = input;
  const matching = filterRows(buildRows(listings, today), { ...NO_FILTERS, ...filters }, {}).map(({ listing }) => listing);
  const headers = [
    `X-WR-CALNAME:${escapeText(feedName(filters))}`,
    `REFRESH-INTERVAL;VALUE=DURATION:${REFRESH_EVERY}`,
    `X-PUBLISHED-TTL:${REFRESH_EVERY}`,
  ];
  return calendarText(eventsFor({ listings: matching, today, stamp }), headers);
};

export const feedUrl = ({ field, type, year }: FeedFilters): string => {
  const url = new URL(FEED_PATH, SITE.url);
  if (field !== "") url.searchParams.set("field", field);
  if (type !== "") url.searchParams.set("type", type);
  if (year !== null) url.searchParams.set("year", String(year));
  return url.href;
};

export const subscribeLinks = (filters: FeedFilters): { readonly apple: string; readonly google: string } => {
  const apple = feedUrl(filters).replace(/^https:/, "webcal:");
  const google = new URL("https://calendar.google.com/calendar/r");
  google.searchParams.set("cid", apple);
  return { apple, google: google.href };
};
