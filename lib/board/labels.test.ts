import { describe, expect, it } from "vitest";
import { compareByStatus } from "@/lib/status";
import type { Status } from "@/lib/status";
import { STATUS_KINDS, formatShortDate, shortFieldLabel, statusLabel, typeLabel } from "./labels";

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
    [{ kind: "closed", closes: "2026-11-30" }, "Closed"],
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
        return { kind, closes: "2026-01-01" };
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
