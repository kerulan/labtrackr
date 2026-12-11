import { describe, expect, it } from "vitest";
import { TRACKER_STAGES, parseTracker, serialiseTracker, setStage, stageFor } from "./tracker";

describe("parseTracker", () => {
  it("reads a saved tracker", () => {
    expect(parseTracker('{"amgen-eth":"applied","daad-rise":"interested"}')).toEqual({
      "amgen-eth": "applied",
      "daad-rise": "interested",
    });
  });

  it("gives an empty tracker when nothing is saved", () => {
    expect(parseTracker(null)).toEqual({});
    expect(parseTracker("")).toEqual({});
  });

  it("gives an empty tracker for text that is not JSON or not an object", () => {
    expect(parseTracker("{oops")).toEqual({});
    expect(parseTracker("[1,2]")).toEqual({});
    expect(parseTracker('"applied"')).toEqual({});
    expect(parseTracker("null")).toEqual({});
  });

  it("drops entries with a stage we do not know but keeps the good ones", () => {
    expect(parseTracker('{"a":"offer","b":"maybe","c":7,"d":null}')).toEqual({ a: "offer" });
  });

  it("does not let a __proto__ key change what every tracker inherits", () => {
    const tracker = parseTracker('{"__proto__":"offer"}');
    expect(stageFor({}, "x")).toBeNull();
    expect(stageFor(tracker, "anything")).toBeNull();
  });
});

describe("setStage", () => {
  it("adds a stage without changing the original tracker", () => {
    const before = { a: "interested" } as const;
    const after = setStage(before, "b", "applied");
    expect(after).toEqual({ a: "interested", b: "applied" });
    expect(before).toEqual({ a: "interested" });
  });

  it("replaces an existing stage", () => {
    expect(setStage({ a: "interested" }, "a", "offer")).toEqual({ a: "offer" });
  });

  it("clears a stage when given null", () => {
    expect(setStage({ a: "interested", b: "applied" }, "a", null)).toEqual({ b: "applied" });
  });
});

describe("stageFor", () => {
  it("returns the saved stage, or null when the listing is not tracked", () => {
    expect(stageFor({ a: "offer" }, "a")).toBe("offer");
    expect(stageFor({ a: "offer" }, "b")).toBeNull();
    expect(stageFor({}, "constructor")).toBeNull();
  });
});

describe("serialiseTracker", () => {
  it("round-trips through parseTracker", () => {
    const tracker = { a: "rejected", b: "interview" } as const;
    expect(parseTracker(serialiseTracker(tracker))).toEqual(tracker);
  });
});

describe("TRACKER_STAGES", () => {
  it("runs Interested, Applied, Interview, Offer, Rejected", () => {
    expect(TRACKER_STAGES.map((stage) => stage.label)).toEqual([
      "Interested",
      "Applied",
      "Interview",
      "Offer",
      "Rejected",
    ]);
  });
});
