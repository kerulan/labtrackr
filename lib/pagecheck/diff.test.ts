import { describe, expect, it } from "vitest";
import { diffFingerprints } from "./diff.ts";

describe("diffFingerprints", () => {
  it("reports what was added and what was removed, sorted", () => {
    const before = ["date: 2026-01-10", "status: applications closed"];
    const after = ["date: 2027-02-10", "date: 2027-01-10", "status: applications closed"];
    expect(diffFingerprints(before, after)).toEqual({
      added: ["date: 2027-01-10", "date: 2027-02-10"],
      removed: ["date: 2026-01-10"],
    });
  });

  it("reports nothing when the two are the same", () => {
    expect(diffFingerprints(["a", "b"], ["b", "a"])).toEqual({ added: [], removed: [] });
  });

  it("handles empty sides", () => {
    expect(diffFingerprints([], ["x"])).toEqual({ added: ["x"], removed: [] });
    expect(diffFingerprints(["x"], [])).toEqual({ added: [], removed: ["x"] });
  });
});
