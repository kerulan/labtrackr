import { describe, expect, it } from "vitest";
import { buildCalendar, currentDates, foldLine } from "./index";
import type { CalendarListing } from "./index";

const TODAY = "2026-12-11";
const STAMP = new Date("2026-12-11T09:30:15Z");

const makeListing = (overrides: Partial<CalendarListing> = {}): CalendarListing => ({
  id: "microsoc-vacation",
  title: "Microbiology Society Vacation Studentship",
  opens: "2026-12-10",
  closes: "2027-02-10",
  link: "https://microbiologysociety.org/grants/vacation",
  ...overrides,
});

const build = (listing: CalendarListing, today = TODAY): string => {
  const calendar = buildCalendar({ listing, today, stamp: STAMP });
  if (calendar === null) throw new Error("expected a calendar");
  return calendar;
};

const unfolded = (calendar: string): ReadonlyArray<string> => calendar.replaceAll("\r\n ", "").split("\r\n");

const octets = (line: string): number => new TextEncoder().encode(line).length;

describe("currentDates", () => {
  it("lists opens and closes when both are today or later", () => {
    expect(currentDates({ opens: "2026-12-11", closes: "2027-02-10" }, TODAY)).toEqual([
      { kind: "opens", date: "2026-12-11" },
      { kind: "closes", date: "2027-02-10" },
    ]);
  });

  it("skips dates before today", () => {
    expect(currentDates({ opens: "2026-12-10", closes: "2027-02-10" }, TODAY)).toEqual([
      { kind: "closes", date: "2027-02-10" },
    ]);
  });

  it("skips blank dates", () => {
    expect(currentDates({ opens: "", closes: "" }, TODAY)).toEqual([]);
    expect(currentDates({ opens: "2027-01-04", closes: "" }, TODAY)).toEqual([{ kind: "opens", date: "2027-01-04" }]);
  });
});

describe("buildCalendar", () => {
  it("returns null when no date is today or later", () => {
    expect(
      buildCalendar({ listing: makeListing({ opens: "2026-01-01", closes: "2026-03-01" }), today: TODAY, stamp: STAMP }),
    ).toBeNull();
    expect(buildCalendar({ listing: makeListing({ opens: "", closes: "" }), today: TODAY, stamp: STAMP })).toBeNull();
  });

  it("wraps the events in a VCALENDAR with CRLF line endings and a final CRLF", () => {
    const calendar = build(makeListing());
    expect(calendar.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//labtrackr//EN\r\n")).toBe(true);
    expect(calendar.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n")).toBe(true);
    expect(calendar.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
  });

  it("writes one all-day event for the deadline when opening has passed", () => {
    const lines = unfolded(build(makeListing()));
    expect(lines.filter((line) => line === "BEGIN:VEVENT")).toHaveLength(1);
    expect(lines).toContain("UID:microsoc-vacation-closes@labtrackr");
    expect(lines).toContain("DTSTART;VALUE=DATE:20270210");
    expect(lines).toContain("DTEND;VALUE=DATE:20270211");
    expect(lines).toContain("SUMMARY:Deadline: Microbiology Society Vacation Studentship");
    expect(lines).not.toContain("UID:microsoc-vacation-opens@labtrackr");
  });

  it("writes an opening event and a deadline event when both are ahead", () => {
    const lines = unfolded(build(makeListing({ opens: "2026-12-14" })));
    expect(lines.filter((line) => line === "BEGIN:VEVENT")).toHaveLength(2);
    expect(lines).toContain("UID:microsoc-vacation-opens@labtrackr");
    expect(lines).toContain("DTSTART;VALUE=DATE:20261214");
    expect(lines).toContain("DTEND;VALUE=DATE:20261215");
    expect(lines).toContain("SUMMARY:Opens: Microbiology Society Vacation Studentship");
  });

  it("includes an event that falls today", () => {
    const lines = unfolded(build(makeListing({ opens: TODAY, closes: "" })));
    expect(lines).toContain("DTSTART;VALUE=DATE:20261211");
  });

  it("stamps every event with the supplied time in UTC", () => {
    const lines = unfolded(build(makeListing({ opens: "2026-12-14" })));
    expect(lines.filter((line) => line === "DTSTAMP:20261211T093015Z")).toHaveLength(2);
  });

  it("rolls the end date over month ends, year ends and leap days", () => {
    const endOf = (closes: string): string | undefined =>
      unfolded(build(makeListing({ opens: "", closes }), "2026-01-01")).find((line) => line.startsWith("DTEND"));
    expect(endOf("2026-12-31")).toBe("DTEND;VALUE=DATE:20270101");
    expect(endOf("2026-01-31")).toBe("DTEND;VALUE=DATE:20260201");
    expect(endOf("2026-02-28")).toBe("DTEND;VALUE=DATE:20260301");
    expect(endOf("2028-02-28")).toBe("DTEND;VALUE=DATE:20280229");
    expect(endOf("2028-02-29")).toBe("DTEND;VALUE=DATE:20280301");
  });

  it("gives the official link and a warning in the description", () => {
    const lines = unfolded(build(makeListing()));
    expect(lines).toContain(
      "DESCRIPTION:Official page: https://microbiologysociety.org/grants/vacation\\nCheck the official page before relying on this date.",
    );
    expect(lines).toContain("URL:https://microbiologysociety.org/grants/vacation");
  });

  it("escapes commas, semicolons, backslashes and newlines in text", () => {
    const lines = unfolded(build(makeListing({ title: "A, B; C\\D\nE", opens: "" })));
    expect(lines).toContain("SUMMARY:Deadline: A\\, B\; C\\\\D\\nE");
  });

  it("folds long lines at 75 octets, never inside a multi-byte character", () => {
    const calendar = build(makeListing({ title: "Étude ".repeat(30), opens: "" }));
    const physical = calendar.split("\r\n");
    expect(physical.every((line) => octets(line) <= 75)).toBe(true);
    expect(physical.some((line) => line.startsWith(" "))).toBe(true);
    expect(unfolded(calendar)).toContain(`SUMMARY:Deadline: ${"Étude ".repeat(30)}`);
  });

  it("uses the same UIDs on every download so calendars update instead of duplicating", () => {
    const first = build(makeListing());
    const second = buildCalendar({ listing: makeListing(), today: TODAY, stamp: new Date("2026-12-12T00:00:00Z") });
    const uids = (text: string | null) => unfolded(text ?? "").filter((line) => line.startsWith("UID:"));
    expect(uids(second)).toEqual(uids(first));
  });
});

describe("foldLine", () => {
  it("leaves a short line alone", () => {
    expect(foldLine("SUMMARY:short")).toBe("SUMMARY:short");
  });

  it("splits a line of exactly 76 octets into 75 then a space plus the remainder", () => {
    const line = "X".repeat(76);
    expect(foldLine(line)).toBe(`${"X".repeat(75)}\r\n X`);
  });

  it("starts each continuation with one space and keeps it within 75 octets", () => {
    const parts = foldLine("Y".repeat(200)).split("\r\n");
    expect(parts).toHaveLength(3);
    expect(parts.every((part) => octets(part) <= 75)).toBe(true);
    expect(parts.slice(1).every((part) => part.startsWith(" "))).toBe(true);
    expect(parts.map((part, index) => (index === 0 ? part : part.slice(1))).join("")).toBe("Y".repeat(200));
  });
});
