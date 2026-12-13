import { describe, expect, it } from "vitest";
import { buildReport, truncateReport } from "./report.ts";
import type { ReportInput } from "./report.ts";

const listing = { id: "imperial-urop", title: "Imperial UROP" };

const emptyInput: ReportInput = {
  changed: [],
  blocked: [],
  failed: [],
  empty: [],
  baselineMissing: 0,
  baselineLost: false,
};

describe("buildReport", () => {
  it("lists changed pages with the listings that use them and what changed", () => {
    const report = buildReport({
      ...emptyInput,
      changed: [
        {
          link: "https://example.org/urop",
          listings: [listing],
          added: ["date: 2027-01-14"],
          removed: ["status: applications closed"],
        },
      ],
    });
    expect(report).toContain("## Changed (1)");
    expect(report).toContain("imperial-urop");
    expect(report).toContain("Imperial UROP");
    expect(report).toContain("https://example.org/urop");
    expect(report).toContain("+ date: 2027-01-14");
    expect(report).toContain("− status: applications closed");
  });

  it("lists every listing sharing a changed link", () => {
    const report = buildReport({
      ...emptyInput,
      changed: [
        {
          link: "https://example.org/x",
          listings: [listing, { id: "other", title: "Other scheme" }],
          added: ["a"],
          removed: [],
        },
      ],
    });
    expect(report).toContain("imperial-urop");
    expect(report).toContain("other");
  });

  it("has a section for pages that blocked us and for pages that would not load", () => {
    const report = buildReport({
      ...emptyInput,
      blocked: [{ link: "https://a.org", listings: [listing], reason: "HTTP 403" }],
      failed: [{ link: "https://b.org", listings: [listing], reason: "HTTP 404" }],
    });
    expect(report).toContain("## Blocked bots — check by hand (1)");
    expect(report).toContain("HTTP 403");
    expect(report).toContain("## Couldn't load (1)");
    expect(report).toContain("HTTP 404");
  });

  it("lists pages with nothing to track and says why that might be", () => {
    const report = buildReport({
      ...emptyInput,
      empty: [{ link: "https://c.org", listings: [listing], reason: "no dates or status wording found" }],
    });
    expect(report).toContain("## Nothing to track (1)");
    expect(report).toContain("may be JS-rendered");
    expect(report).toContain("https://c.org");
  });

  it("only counts pages with no baseline yet", () => {
    const report = buildReport({ ...emptyInput, baselineMissing: 7 });
    expect(report).toContain("## No baseline yet (7)");
    expect(report).toContain("No pages changed");
  });

  it("warns loudly at the top when the earlier baseline went missing", () => {
    const report = buildReport({ ...emptyInput, baselineLost: true });
    expect(report).toContain("Baseline missing — all pages re-baselined this week");
    expect(report.indexOf("Baseline missing")).toBeLessThan(report.indexOf("## Changed"));
  });

  it("does not warn when the baseline is fine", () => {
    expect(buildReport(emptyInput)).not.toContain("Baseline missing");
  });

  it("shortens very long change lists", () => {
    const added = Array.from({ length: 45 }, (_, i) => `date: 2027-01-${String((i % 28) + 1).padStart(2, "0")}-${i}`);
    const report = buildReport({
      ...emptyInput,
      changed: [{ link: "https://example.org", listings: [listing], added, removed: [] }],
    });
    expect(report).toContain("and 15 more");
  });
});

describe("truncateReport", () => {
  it("leaves a short report alone", () => {
    expect(truncateReport("short", 100)).toBe("short");
  });

  it("cuts at a line break, stays within the limit and says where the rest is", () => {
    const report = Array.from({ length: 50 }, (_, i) => `line ${i} ${"x".repeat(20)}`).join("\n");
    const cut = truncateReport(report, 300);
    expect(cut.length).toBeLessThanOrEqual(300);
    expect(cut.endsWith("…truncated, see the run summary")).toBe(true);
    expect(cut).toContain("line 0 ");
    expect(cut).not.toContain("line 49");
  });
});
