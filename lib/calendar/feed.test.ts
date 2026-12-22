import { describe, expect, it } from "vitest";
import type { Listing } from "@/lib/data";
import { NO_FEED_FILTERS, buildFeed, feedName, feedUrl, parseFeedFilters, subscribeLinks } from "./index";
import type { FeedFilters } from "./index";

const makeListing = (overrides: Partial<Listing>): Listing => ({
  id: "x",
  title: "A scheme",
  organisation: "Some Society",
  type: "society_bursary",
  fields: ["neuro"],
  location: "UK",
  yearOfStudy: "",
  ukOrIntl: "",
  funded: "Y",
  fundingAmount: "",
  opens: "",
  closes: "2027-02-10",
  expected: "",
  recurring: "Y",
  link: "https://example.org/",
  lastVerified: "2026-12-21",
  sourceType: "official",
  thirdParty: false,
  notes: "",
  years: [],
  added: "",
  update: null,
  ...overrides,
});

const listings = [
  makeListing({ id: "neuro-first", years: [1] }),
  makeListing({ id: "neuro-second", years: [2] }),
  makeListing({ id: "plant-any", fields: ["plant"], type: "international" }),
  makeListing({ id: "general-any", fields: ["general"], type: "industry" }),
  makeListing({ id: "past", closes: "2026-11-30" }),
];

const feed = (filters: Partial<FeedFilters> = {}, from: ReadonlyArray<Listing> = listings): string =>
  buildFeed({
    listings: from,
    filters: { ...NO_FEED_FILTERS, ...filters },
    today: "2026-12-22",
    stamp: new Date("2026-12-22T09:00:00Z"),
  });
const idsIn = (calendar: string) => [...calendar.matchAll(/UID:(.+)-(?:opens|closes)@/g)].map((match) => match[1]);
const parse = (query: string) => parseFeedFilters(new URLSearchParams(query));

describe("buildFeed", () => {
  it("holds every date still ahead when nothing is filtered", () => {
    expect(idsIn(feed())).toEqual(["neuro-first", "neuro-second", "plant-any", "general-any"]);
  });

  it("filters the same way the board does: general listings match any field, unstated years match any year", () => {
    expect(idsIn(feed({ field: "neuro" }))).toEqual(["neuro-first", "neuro-second", "general-any"]);
    expect(idsIn(feed({ year: 1 }))).toEqual(["neuro-first", "plant-any", "general-any"]);
    expect(idsIn(feed({ type: "industry" }))).toEqual(["general-any"]);
    expect(idsIn(feed({ field: "neuro", year: 1, type: "society_bursary" }))).toEqual(["neuro-first"]);
  });

  it("is still a valid, empty calendar when nothing matches yet, so a subscription doesn't break", () => {
    const empty = feed({}, []);
    expect(empty).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(empty).toMatch(/END:VCALENDAR\r\n$/);
    expect(empty).not.toContain("BEGIN:VEVENT");
  });

  it("names the calendar and suggests refreshing twice a day", () => {
    const lines = feed({ field: "neuro", year: 1 }).split("\r\n");
    expect(lines).toContain("X-WR-CALNAME:LabTrackr: Neuroscience\\, 1st year");
    expect(lines).toContain("REFRESH-INTERVAL;VALUE=DURATION:PT12H");
    expect(lines).toContain("X-PUBLISHED-TTL:PT12H");
  });
});

describe("feedName", () => {
  it("says what is in the calendar", () => {
    expect(feedName(NO_FEED_FILTERS)).toBe("LabTrackr: all deadlines");
    expect(feedName({ field: "", type: "industry", year: null })).toBe("LabTrackr: Industry");
  });
});

describe("parseFeedFilters", () => {
  it("reads no filters, or all three", () => {
    expect(parse("")).toEqual(NO_FEED_FILTERS);
    expect(parse("field=neuro&type=industry&year=2")).toEqual({ field: "neuro", type: "industry", year: 2 });
    expect(parse("field=&type=&year=")).toEqual(NO_FEED_FILTERS);
  });

  it.each(["year=9", "year=1.0", "type=party", "field=Neuro%0AX", `field=${"a".repeat(80)}`])("refuses %s", (query) => {
    expect(parse(query)).toBeNull();
  });

  it("reads back the filters from the address it builds", () => {
    const filters: FeedFilters = { field: "cell-developmental", type: "uni_scheme", year: 3 };
    expect(parseFeedFilters(new URL(feedUrl(filters)).searchParams)).toEqual(filters);
  });
});

describe("subscribeLinks", () => {
  it("keeps the address short when nothing is filtered", () => {
    expect(feedUrl(NO_FEED_FILTERS)).toBe("https://labtrackr.vercel.app/calendar.ics");
  });

  it("opens Apple Calendar with webcal, and hands Google the whole address including filters", () => {
    const links = subscribeLinks({ field: "neuro", type: "", year: 1 });
    expect(links.apple).toBe("webcal://labtrackr.vercel.app/calendar.ics?field=neuro&year=1");
    expect(new URL(links.google).host).toBe("calendar.google.com");
    expect(new URL(links.google).searchParams.get("cid")).toBe(links.apple);
  });
});
