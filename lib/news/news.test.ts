import { describe, expect, it } from "vitest";
import { recentNews } from "./index";
import type { NewsListing } from "./index";

const TODAY = "2027-01-20";

const listing = (overrides: Partial<NewsListing>): NewsListing => ({
  id: "x",
  title: "A scheme",
  opens: "",
  closes: "",
  added: "",
  update: null,
  ...overrides,
});

const news = (...listings: ReadonlyArray<NewsListing>) =>
  recentNews({ listings, today: TODAY }).flatMap((day) => day.items.map((item) => `${day.date} ${item.kind} ${item.listing.id}`));

describe("recentNews", () => {
  it("lists what opened, was added or was updated, newest day first", () => {
    expect(
      news(
        listing({ id: "added", added: "2027-01-02" }),
        listing({ id: "opened", opens: "2027-01-15" }),
        listing({ id: "updated", update: { date: "2027-01-10", text: "Deadline confirmed" } }),
      ),
    ).toEqual(["2027-01-15 opened opened", "2027-01-10 updated updated", "2027-01-02 added added"]);
  });

  it("covers today and the 30 days before it, and nothing in the future", () => {
    expect(
      news(
        listing({ id: "today", added: "2027-01-20" }),
        listing({ id: "day-30", added: "2026-12-21" }),
        listing({ id: "day-31", added: "2026-12-20" }),
        listing({ id: "tomorrow", opens: "2027-01-21" }),
      ),
    ).toEqual(["2027-01-20 added today", "2026-12-21 added day-30"]);
  });

  it("keeps the note for an update", () => {
    const [day] = recentNews({ listings: [listing({ update: { date: "2027-01-10", text: "Now closes in March" } })], today: TODAY });
    expect(day?.items[0]?.text).toBe("Now closes in March");
  });

  it("can show a listing twice when separate things happened to it", () => {
    expect(news(listing({ id: "a", added: "2027-01-02", opens: "2027-01-15" }))).toEqual([
      "2027-01-15 opened a",
      "2027-01-02 added a",
    ]);
  });

  it("doesn't repeat a listing whose opening or update came before it was added", () => {
    expect(
      news(listing({ id: "a", added: "2027-01-15", opens: "2027-01-10", update: { date: "2027-01-15", text: "Checked" } })),
    ).toEqual(["2027-01-15 added a"]);
  });

  it("doesn't announce an opening that has already closed", () => {
    expect(news(listing({ opens: "2027-01-05", closes: "2027-01-19" }))).toEqual([]);
    expect(news(listing({ id: "last-day", opens: "2027-01-05", closes: TODAY }))).toEqual(["2027-01-05 opened last-day"]);
  });

  it("puts openings before updates before additions on the same day, then goes by title", () => {
    const day = "2027-01-15";
    expect(
      news(
        listing({ id: "z", title: "Zed", added: day }),
        listing({ id: "a", title: "Alpha", added: day }),
        listing({ id: "u", update: { date: day, text: "New" } }),
        listing({ id: "o", opens: day }),
      ),
    ).toEqual([`${day} opened o`, `${day} updated u`, `${day} added a`, `${day} added z`]);
  });

  it("is empty when nothing happened", () => {
    expect(recentNews({ listings: [listing({})], today: TODAY })).toEqual([]);
  });
});
