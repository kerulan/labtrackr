import { describe, expect, it } from "vitest";
import { buildCalendar, buildCalendarFor, currentDates, foldLine } from "./index";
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
    expect(lines).toContain("SUMMARY:Deadline: A\\, B\\; C\\\\D\\nE");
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

const alarmsOf = (calendar: string, uid: string): ReadonlyArray<ReadonlyArray<string>> => {
  const lines = unfolded(calendar);
  const start = lines.indexOf(`UID:${uid}`);
  const end = lines.indexOf("END:VEVENT", start);
  const event = lines.slice(start, end);
  return event.reduce<ReadonlyArray<ReadonlyArray<string>>>((alarms, line) => {
    if (line === "BEGIN:VALARM") return [...alarms, []];
    const open = alarms.at(-1);
    if (!open || open.at(-1) === "END:VALARM") return alarms;
    return [...alarms.slice(0, -1), [...open, line]];
  }, []);
};

describe("alarms", () => {
  it("gives a deadline two reminders, 09:00 seven days before and 09:00 the day before", () => {
    const calendar = build(makeListing());
    expect(alarmsOf(calendar, "microsoc-vacation-closes@labtrackr")).toEqual([
      [
        "ACTION:DISPLAY",
        "TRIGGER:-P6DT15H",
        "DESCRIPTION:Deadline in 7 days: Microbiology Society Vacation Studentship",
        "END:VALARM",
      ],
      [
        "ACTION:DISPLAY",
        "TRIGGER:-PT15H",
        "DESCRIPTION:Deadline tomorrow: Microbiology Society Vacation Studentship",
        "END:VALARM",
      ],
    ]);
  });

  it("gives an opening one reminder at 09:00 on the day", () => {
    const calendar = build(makeListing({ opens: "2026-12-14" }));
    expect(alarmsOf(calendar, "microsoc-vacation-opens@labtrackr")).toEqual([
      [
        "ACTION:DISPLAY",
        "TRIGGER:PT9H",
        "DESCRIPTION:Applications open today: Microbiology Society Vacation Studentship",
        "END:VALARM",
      ],
    ]);
  });

  it("puts each alarm inside its event, before END:VEVENT", () => {
    const lines = unfolded(build(makeListing({ opens: "2026-12-14" })));
    const depth = lines.reduce<{ readonly ok: boolean; readonly stack: ReadonlyArray<string> }>(
      (state, line) => {
        if (line.startsWith("BEGIN:")) return { ...state, stack: [...state.stack, line.slice(6)] };
        if (!line.startsWith("END:")) return state;
        return { ok: state.ok && state.stack.at(-1) === line.slice(4), stack: state.stack.slice(0, -1) };
      },
      { ok: true, stack: [] },
    );
    expect(depth).toEqual({ ok: true, stack: [] });
    expect(lines.filter((line) => line === "BEGIN:VALARM")).toHaveLength(3);
  });

  it("escapes the title in the reminder text and keeps every line within 75 octets", () => {
    const calendar = build(makeListing({ title: `A, B ${"Étude ".repeat(30)}`, opens: "" }));
    expect(unfolded(calendar)).toContain(`DESCRIPTION:Deadline tomorrow: A\\, B ${"Étude ".repeat(30)}`);
    expect(calendar.split("\r\n").every((line) => octets(line) <= 75)).toBe(true);
  });
});

describe("buildCalendarFor", () => {
  const second = makeListing({
    id: "physoc-studentship",
    title: "Physiological Society Studentship",
    opens: "",
    closes: "2027-03-01",
    link: "https://physoc.org/studentship",
  });

  it("writes one calendar holding the events of every listing", () => {
    const calendar = buildCalendarFor({ listings: [makeListing(), second], today: TODAY, stamp: STAMP });
    const lines = unfolded(calendar ?? "");
    expect(lines.filter((line) => line === "BEGIN:VCALENDAR")).toHaveLength(1);
    expect(lines.filter((line) => line === "END:VCALENDAR")).toHaveLength(1);
    expect(lines.filter((line) => line === "BEGIN:VEVENT")).toHaveLength(2);
    expect(lines).toContain("UID:microsoc-vacation-closes@labtrackr");
    expect(lines).toContain("UID:physoc-studentship-closes@labtrackr");
    expect(lines).toContain("DTSTART;VALUE=DATE:20270301");
  });

  it("skips listings with no date ahead but keeps the others", () => {
    const past = makeListing({ id: "past", opens: "2026-01-01", closes: "2026-02-01" });
    const lines = unfolded(buildCalendarFor({ listings: [past, second], today: TODAY, stamp: STAMP }) ?? "");
    expect(lines.filter((line) => line === "BEGIN:VEVENT")).toHaveLength(1);
    expect(lines).not.toContain("UID:past-closes@labtrackr");
  });

  it("returns null for no listings or when no listing has a date ahead", () => {
    expect(buildCalendarFor({ listings: [], today: TODAY, stamp: STAMP })).toBeNull();
    const past = makeListing({ opens: "", closes: "2026-02-01" });
    expect(buildCalendarFor({ listings: [past], today: TODAY, stamp: STAMP })).toBeNull();
  });

  it("matches the single-listing calendar for one listing, with the same headers", () => {
    const listing = makeListing({ opens: "2026-12-14" });
    expect(buildCalendarFor({ listings: [listing], today: TODAY, stamp: STAMP })).toBe(build(listing));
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
