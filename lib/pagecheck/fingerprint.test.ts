import { describe, expect, it } from "vitest";
import { fingerprint } from "./fingerprint.ts";

describe("fingerprint dates", () => {
  it("finds day-month-year dates and writes them as ISO dates", () => {
    expect(fingerprint("Applications close on 15 January 2027.")).toEqual(["date: 2027-01-15"]);
  });

  it("treats ordinals and 'of' the same as plain day numbers", () => {
    expect(fingerprint("by 15th January 2027")).toEqual(["date: 2027-01-15"]);
    expect(fingerprint("by the 1st of March 2027")).toEqual(["date: 2027-03-01"]);
  });

  it("finds month-day-year dates", () => {
    expect(fingerprint("Deadline: January 15, 2027")).toContain("date: 2027-01-15");
  });

  it("finds three-letter and September-style month names", () => {
    expect(fingerprint("Opens 3 Feb 2027 and closes 4 Sept 2027")).toEqual(["date: 2027-02-03", "date: 2027-09-04"]);
  });

  it("finds month-and-year mentions without a day", () => {
    expect(fingerprint("Applications open in January 2027")).toContain("date: 2027-01");
  });

  it("does not also report the month when a full date was found", () => {
    expect(fingerprint("15 January 2027")).toEqual(["date: 2027-01-15"]);
  });

  it("finds ISO dates and UK day/month/year dates", () => {
    expect(fingerprint("2027-01-15 and 05/02/2027")).toEqual(["date: 2027-01-15", "date: 2027-02-05"]);
  });

  it("ignores years outside 2025-2030 and impossible dates", () => {
    expect(fingerprint("Founded 12 May 1998; see 31 February 2027; 40 January 2027; 3 June 2031")).toEqual([]);
  });

  it("is not fooled by ordinary words that look like months", () => {
    expect(fingerprint("You may apply in 2027 and march forward")).toEqual([]);
  });

  it("is case-insensitive about month names", () => {
    expect(fingerprint("15 JANUARY 2027")).toEqual(["date: 2027-01-15"]);
  });
});

describe("fingerprint status phrases", () => {
  it("finds status phrases, lowercased", () => {
    expect(fingerprint("Applications ARE NOW OPEN. Deadline soon.")).toEqual([
      "status: applications are now open",
      "status: deadline",
    ]);
  });

  it("finds the closed, opening and paused wordings", () => {
    const text =
      "Applications closed. This scheme is now closed. Closing date TBC. Opens in spring. It will open later. Not running this year, suspended or paused.";
    expect(fingerprint(text)).toEqual([
      "status: applications closed",
      "status: closing date",
      "status: not running",
      "status: now closed",
      "status: opens in",
      "status: paused",
      "status: suspended",
      "status: will open",
    ]);
  });

  it("matches phrases across line breaks and extra spaces", () => {
    expect(fingerprint("applications\n   are  closed")).toEqual(["status: applications are closed"]);
  });

  it("ignores 'opens in a new tab' and 'opens in a new window' link hints", () => {
    expect(fingerprint("Apply here (opens in a new tab) or (Opens in new window)")).toEqual([]);
    expect(fingerprint("Opens in a new tab. Applications open in March 2027.")).toEqual([
      "date: 2027-03",
      "status: applications open",
    ]);
  });

  it("does not match inside longer words", () => {
    expect(fingerprint("reopens in the autumn; unsuspended")).toEqual([]);
  });
});

describe("fingerprint output", () => {
  it("is sorted, unique and deterministic", () => {
    const text = "Deadline 15 January 2027. Deadline again 15 January 2027. Opens 1 December 2026? no: 1 December 2026.";
    const first = fingerprint(text);
    expect(first).toEqual(["date: 2026-12-01", "date: 2027-01-15", "status: deadline"]);
    expect(fingerprint(text)).toEqual(first);
  });

  it("returns an empty list when there is nothing to track", () => {
    expect(fingerprint("Welcome to our lab.")).toEqual([]);
  });
});
