import { describe, expect, it } from "vitest";
import { compareByStatus, getStatus, todayInLondon, type StatusInput } from "./index";

const listing = (overrides: Partial<StatusInput> = {}): StatusInput => ({
  opens: "",
  closes: "",
  expected: "",
  recurring: "N",
  ...overrides,
});

const TODAY = "2026-12-11";

describe("getStatus", () => {
  describe("when the window is open", () => {
    it("is Open when the closing date is more than 7 days away", () => {
      expect(getStatus(listing({ opens: "2026-11-01", closes: "2026-12-19" }), TODAY)).toEqual({
        kind: "open",
        closes: "2026-12-19",
        daysLeft: 8,
      });
    });

    it("is Closing soon when the closing date is exactly 7 days away", () => {
      expect(getStatus(listing({ opens: "2026-11-01", closes: "2026-12-18" }), TODAY)).toEqual({
        kind: "closing-soon",
        closes: "2026-12-18",
        daysLeft: 7,
      });
    });

    it("is Closing soon on the closing day itself", () => {
      expect(getStatus(listing({ opens: "2026-11-01", closes: TODAY }), TODAY)).toMatchObject({
        kind: "closing-soon",
        daysLeft: 0,
      });
    });

    it("is Open on the opening day itself", () => {
      expect(getStatus(listing({ opens: TODAY, closes: "2027-02-01" }), TODAY)).toMatchObject({
        kind: "open",
      });
    });

    it("is Open with no closing date when it has opened but the deadline is unknown", () => {
      expect(getStatus(listing({ opens: "2026-12-01" }), TODAY)).toEqual({ kind: "open", closes: null, daysLeft: null });
    });

    it("is Open when only a future closing date is known", () => {
      expect(getStatus(listing({ closes: "2027-03-01" }), TODAY)).toMatchObject({ kind: "open", daysLeft: 80 });
    });

    it("counts days across the end of February", () => {
      expect(getStatus(listing({ closes: "2027-03-02" }), "2027-02-27")).toMatchObject({
        kind: "closing-soon",
        daysLeft: 3,
      });
    });

    it("counts days across the new year", () => {
      expect(getStatus(listing({ closes: "2027-01-05" }), "2026-12-30")).toMatchObject({
        kind: "closing-soon",
        daysLeft: 6,
      });
    });
  });

  describe("when the window has not opened yet", () => {
    it("is Opening soon when it opens exactly 30 days from today", () => {
      expect(getStatus(listing({ opens: "2027-01-10", closes: "2027-03-01" }), TODAY)).toEqual({
        kind: "opening-soon",
        opens: "2027-01-10",
        daysUntil: 30,
      });
    });

    it("is Upcoming when it opens 31 days from today", () => {
      expect(getStatus(listing({ opens: "2027-01-11" }), TODAY)).toEqual({
        kind: "upcoming",
        opens: "2027-01-11",
        daysUntil: 31,
      });
    });

    it("is Opening soon when it opens tomorrow", () => {
      expect(getStatus(listing({ opens: "2026-12-12" }), TODAY)).toMatchObject({ kind: "opening-soon", daysUntil: 1 });
    });
  });

  describe("when the window has closed", () => {
    it("is Closed for a one-off listing", () => {
      expect(getStatus(listing({ opens: "2026-10-01", closes: "2026-12-10" }), TODAY)).toEqual({
        kind: "closed",
        closes: "2026-12-10",
        runsAgain: false,
      });
    });

    it("shows the expected next window for a recurring listing that has expected text", () => {
      expect(
        getStatus(listing({ closes: "2026-11-30", recurring: "Y", expected: "Reopens Oct 2027" }), TODAY),
      ).toEqual({ kind: "expected", text: "Reopens Oct 2027" });
    });

    it("is Closed for a rolling listing whose last deadline has passed", () => {
      expect(getStatus(listing({ closes: "2026-12-01", recurring: "rolling", expected: "Rolling" }), TODAY)).toEqual({
        kind: "closed",
        closes: "2026-12-01",
        runsAgain: false,
      });
    });

    it("is Closed the day after the deadline for a yearly listing, and says it runs again", () => {
      expect(getStatus(listing({ closes: "2026-12-10", recurring: "Y" }), TODAY)).toEqual({
        kind: "closed",
        closes: "2026-12-10",
        runsAgain: true,
      });
    });

    it("keeps a yearly listing Closed up to 180 days after its deadline", () => {
      expect(getStatus(listing({ closes: "2026-06-14", recurring: "Y" }), TODAY)).toMatchObject({ kind: "closed" });
    });

    it("goes back to Dates TBC for a yearly listing 181 days after its deadline", () => {
      expect(getStatus(listing({ closes: "2026-06-13", recurring: "Y" }), TODAY)).toEqual({ kind: "tbc" });
    });
  });

  describe("when no current dates are known", () => {
    it("is Rolling for a rolling listing, even if it has expected text", () => {
      expect(getStatus(listing({ recurring: "rolling", expected: "Contact staff directly" }), TODAY)).toEqual({
        kind: "rolling",
        text: "Contact staff directly",
      });
    });

    it("is Expected when the official page gives the next window", () => {
      expect(getStatus(listing({ recurring: "Y", expected: "Reopens end of Feb 2027" }), TODAY)).toEqual({
        kind: "expected",
        text: "Reopens end of Feb 2027",
      });
    });

    it("is Dates TBC when nothing is known", () => {
      expect(getStatus(listing(), TODAY)).toEqual({ kind: "tbc" });
    });

    it("ignores whitespace-only expected text", () => {
      expect(getStatus(listing({ expected: "   " }), TODAY)).toEqual({ kind: "tbc" });
    });
  });
});

describe("compareByStatus", () => {
  const sortIds = (rows: ReadonlyArray<{ id: string; input: StatusInput }>) =>
    [...rows]
      .map((row) => ({ id: row.id, status: getStatus(row.input, TODAY) }))
      .sort((a, b) => compareByStatus(a.status, b.status))
      .map((row) => row.id);

  it("orders Closing soon, Open, Opening soon, Upcoming, Expected, Rolling, TBC, Closed", () => {
    const rows = [
      { id: "closed", input: listing({ closes: "2026-12-01" }) },
      { id: "tbc", input: listing() },
      { id: "rolling", input: listing({ recurring: "rolling" }) },
      { id: "expected", input: listing({ expected: "Spring 2027" }) },
      { id: "upcoming", input: listing({ opens: "2027-03-01" }) },
      { id: "opening-soon", input: listing({ opens: "2026-12-20" }) },
      { id: "open", input: listing({ closes: "2027-02-01" }) },
      { id: "closing-soon", input: listing({ closes: "2026-12-15" }) },
    ];
    expect(sortIds(rows)).toEqual([
      "closing-soon",
      "open",
      "opening-soon",
      "upcoming",
      "expected",
      "rolling",
      "tbc",
      "closed",
    ]);
  });

  it("puts the earliest deadline first among open listings, with unknown deadlines last", () => {
    const rows = [
      { id: "no-deadline", input: listing({ opens: "2026-12-01" }) },
      { id: "march", input: listing({ closes: "2027-03-01" }) },
      { id: "february", input: listing({ closes: "2027-02-01" }) },
    ];
    expect(sortIds(rows)).toEqual(["february", "march", "no-deadline"]);
  });

  it("puts the soonest opening first among listings that have not opened", () => {
    const rows = [
      { id: "march", input: listing({ opens: "2027-03-01" }) },
      { id: "february", input: listing({ opens: "2027-02-01" }) },
    ];
    expect(sortIds(rows)).toEqual(["february", "march"]);
  });

  it("puts the most recently closed first among closed listings", () => {
    const rows = [
      { id: "october", input: listing({ closes: "2026-10-01" }) },
      { id: "november", input: listing({ closes: "2026-11-01" }) },
    ];
    expect(sortIds(rows)).toEqual(["november", "october"]);
  });
});

describe("todayInLondon", () => {
  it("gives the London calendar date in winter", () => {
    expect(todayInLondon(new Date("2026-12-11T23:30:00Z"))).toBe("2026-12-11");
  });

  it("rolls over at London midnight in summer, an hour before UTC midnight", () => {
    expect(todayInLondon(new Date("2027-06-30T23:30:00Z"))).toBe("2027-07-01");
  });
});
