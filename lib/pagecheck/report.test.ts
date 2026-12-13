import { describe, expect, it } from "vitest";
import { buildReport } from "./report.ts";

const listing = { id: "imperial-urop", title: "Imperial UROP" };

describe("buildReport", () => {
  it("lists changed pages with the listings that use them and what changed", () => {
    const report = buildReport({
      changed: [
        {
          link: "https://example.org/urop",
          listings: [listing],
          added: ["date: 2027-01-14"],
          removed: ["status: applications closed"],
        },
      ],
      blocked: [],
      failed: [],
      baselineMissing: 0,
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
      changed: [
        {
          link: "https://example.org/x",
          listings: [listing, { id: "other", title: "Other scheme" }],
          added: ["a"],
          removed: [],
        },
      ],
      blocked: [],
      failed: [],
      baselineMissing: 0,
    });
    expect(report).toContain("imperial-urop");
    expect(report).toContain("other");
  });

  it("has a section for pages that blocked us and for pages that would not load", () => {
    const report = buildReport({
      changed: [],
      blocked: [{ link: "https://a.org", listings: [listing], reason: "HTTP 403" }],
      failed: [{ link: "https://b.org", listings: [listing], reason: "HTTP 404" }],
      baselineMissing: 0,
    });
    expect(report).toContain("## Blocked bots — check by hand (1)");
    expect(report).toContain("HTTP 403");
    expect(report).toContain("## Couldn't load (1)");
    expect(report).toContain("HTTP 404");
  });

  it("only counts pages with no baseline yet", () => {
    const report = buildReport({ changed: [], blocked: [], failed: [], baselineMissing: 7 });
    expect(report).toContain("## No baseline yet (7)");
    expect(report).toContain("No pages changed");
  });

  it("shortens very long change lists", () => {
    const added = Array.from({ length: 45 }, (_, i) => `date: 2027-01-${String((i % 28) + 1).padStart(2, "0")}-${i}`);
    const report = buildReport({
      changed: [{ link: "https://example.org", listings: [listing], added, removed: [] }],
      blocked: [],
      failed: [],
      baselineMissing: 0,
    });
    expect(report).toContain("and 15 more");
  });
});
