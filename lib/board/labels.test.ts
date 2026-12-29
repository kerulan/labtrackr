import { describe, expect, it } from "vitest";
import { compareByStatus } from "@/lib/status";
import type { Status } from "@/lib/status";
import { STATUS_KINDS, STUDY_YEAR_CHOICES, countdownLabel, formatShortDate, recurringLabel, shortFieldLabel, sourceLabel, statusLabel, typeLabel, yearFromValue, yearLabel, yearsShortLabel } from "./labels";

describe("formatShortDate", () => {
  it("writes a YYYY-MM-DD string as day, month and year", () => {
    expect(formatShortDate("2027-02-10")).toBe("10 Feb 2027");
  });

  it("drops the leading zero on the day", () => {
    expect(formatShortDate("2026-12-04")).toBe("4 Dec 2026");
  });

  it("returns blank for a blank date and leaves unrecognised text alone", () => {
    expect(formatShortDate("")).toBe("");
    expect(formatShortDate("soon")).toBe("soon");
  });
});

describe("statusLabel", () => {
  const cases: ReadonlyArray<readonly [Status, string]> = [
    [{ kind: "closing-soon", closes: "2026-12-14", daysLeft: 3 }, "Closing soon · 3 days left"],
    [{ kind: "closing-soon", closes: "2026-12-12", daysLeft: 1 }, "Closing soon · 1 day left"],
    [{ kind: "closing-soon", closes: "2026-12-11", daysLeft: 0 }, "Closing soon · closes today"],
    [{ kind: "open", closes: "2027-02-10", daysLeft: 61 }, "Open · closes 10 Feb"],
    [{ kind: "open", closes: null, daysLeft: null }, "Open · closing date TBC"],
    [{ kind: "opening-soon", opens: "2026-12-14", daysUntil: 3 }, "Opening soon · opens 14 Dec"],
    [{ kind: "upcoming", opens: "2027-02-01", daysUntil: 52 }, "Upcoming · opens 1 Feb"],
    [{ kind: "expected", text: "Reopens Spring 2027" }, "Expected · Reopens Spring 2027"],
    [{ kind: "rolling", text: "Rolling: no deadline" }, "Rolling"],
    [{ kind: "tbc" }, "Dates TBC"],
    [{ kind: "closed", closes: "2026-11-30", runsAgain: false }, "Closed"],
    [{ kind: "closed", closes: "2026-11-30", runsAgain: true }, "Closed for this round"],
  ];

  it.each(cases)("labels %j as %s", (status, label) => {
    expect(statusLabel(status)).toBe(label);
  });
});

describe("STATUS_KINDS", () => {
  const sample = (kind: Status["kind"]): Status => {
    switch (kind) {
      case "closing-soon":
        return { kind, closes: "2026-12-12", daysLeft: 1 };
      case "open":
        return { kind, closes: "2027-01-01", daysLeft: 21 };
      case "opening-soon":
        return { kind, opens: "2026-12-20", daysUntil: 9 };
      case "upcoming":
        return { kind, opens: "2027-06-01", daysUntil: 172 };
      case "expected":
      case "rolling":
        return { kind, text: "x" };
      case "tbc":
        return { kind };
      case "closed":
        return { kind, closes: "2026-01-01", runsAgain: false };
    }
  };

  it("lists every status in the same order the board sorts them", () => {
    const pairs = STATUS_KINDS.slice(1).map((kind, index) => [sample(STATUS_KINDS[index]), sample(kind)] as const);
    expect(pairs).toHaveLength(7);
    pairs.forEach(([earlier, later]) => expect(compareByStatus(earlier, later)).toBeLessThan(0));
  });
});

describe("typeLabel", () => {
  it("uses plain words for each listing type", () => {
    expect(typeLabel("uni_scheme")).toBe("University scheme");
    expect(typeLabel("society_bursary")).toBe("Society bursary");
    expect(typeLabel("international")).toBe("International programme");
    expect(typeLabel("industry")).toBe("Industry");
  });
});

describe("shortFieldLabel", () => {
  it("gives short labels that fit one line in the board", () => {
    expect(shortFieldLabel("microbiology")).toBe("Microbio");
    expect(shortFieldLabel("neuro")).toBe("Neuro");
    expect(shortFieldLabel("biochem")).toBe("Biochem");
    expect(shortFieldLabel("general")).toBe("General");
  });

  it("falls back to the full label for fields without a short one", () => {
    expect(shortFieldLabel("infection-immunity")).toBe("Infection and immunity");
  });
});

describe("countdownLabel", () => {
  const cases: ReadonlyArray<readonly [Status, string | null]> = [
    [{ kind: "closing-soon", closes: "2026-12-14", daysLeft: 3 }, "3 days left"],
    [{ kind: "closing-soon", closes: "2026-12-12", daysLeft: 1 }, "1 day left"],
    [{ kind: "closing-soon", closes: "2026-12-11", daysLeft: 0 }, "Closes today"],
    [{ kind: "open", closes: "2027-02-10", daysLeft: 61 }, "61 days left"],
    [{ kind: "open", closes: null, daysLeft: null }, "Closing date TBC"],
    [{ kind: "opening-soon", opens: "2026-12-23", daysUntil: 12 }, "Opens in 12 days"],
    [{ kind: "opening-soon", opens: "2026-12-12", daysUntil: 1 }, "Opens in 1 day"],
    [{ kind: "upcoming", opens: "2027-02-01", daysUntil: 52 }, "Opens in 52 days"],
    [{ kind: "closed", closes: "2026-11-30", runsAgain: true }, "Closed on 30 Nov 2026"],
    [{ kind: "expected", text: "Reopens Spring 2027" }, null],
    [{ kind: "rolling", text: "Rolling" }, null],
    [{ kind: "tbc" }, null],
  ];

  it.each(cases)("says %j as %s, and nothing when no date is confirmed", (status, text) => {
    expect(countdownLabel(status)).toBe(text);
  });
});

describe("recurringLabel", () => {
  it("explains each recurring value in plain words", () => {
    expect(recurringLabel("Y")).toBe("Runs every year");
    expect(recurringLabel("N")).toBe("One-off");
    expect(recurringLabel("rolling")).toBe("Rolling, no fixed deadline");
  });
});

describe("sourceLabel", () => {
  it("says official page for an official source", () => {
    expect(sourceLabel({ sourceType: "official", thirdParty: false })).toBe("official page");
    expect(sourceLabel({ sourceType: "", thirdParty: false })).toBe("official page");
  });

  it("keeps the detail in brackets for an official source such as a programme hub", () => {
    expect(sourceLabel({ sourceType: "official (programme hub)", thirdParty: false })).toBe(
      "official page (programme hub)",
    );
  });

  it("shows the source text as written for a third-party source", () => {
    expect(sourceLabel({ sourceType: "third-party (GSK advert on TargetJobs)", thirdParty: true })).toBe(
      "third-party (GSK advert on TargetJobs)",
    );
  });
});

describe("year choices", () => {
  it("offers the three years of a BSc", () => {
    expect(STUDY_YEAR_CHOICES).toEqual([1, 2, 3]);
  });

  it("labels each year the way a student says it", () => {
    expect(STUDY_YEAR_CHOICES.map(yearLabel)).toEqual(["1st year", "2nd year", "3rd year"]);
  });

  it("turns a menu value back into a year, with blank or unknown meaning any year", () => {
    expect(yearFromValue("2")).toBe(2);
    expect(yearFromValue("")).toBeNull();
    expect(yearFromValue("4")).toBeNull();
  });
});

describe("yearsShortLabel", () => {
  it("says Not stated when the page gives no year", () => {
    expect(yearsShortLabel([])).toBe("Not stated");
  });
  it("says Any year when all three years can apply", () => {
    expect(yearsShortLabel([1, 2, 3])).toBe("Any year");
  });
  it("names a single year", () => {
    expect(yearsShortLabel([2])).toBe("Year 2");
  });
  it("shows a consecutive range with a dash", () => {
    expect(yearsShortLabel([1, 2])).toBe("Years 1–2");
    expect(yearsShortLabel([2, 3])).toBe("Years 2–3");
  });
  it("lists non-consecutive years", () => {
    expect(yearsShortLabel([1, 3])).toBe("Years 1, 3");
  });
});
