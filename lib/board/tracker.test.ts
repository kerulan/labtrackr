import { describe, expect, it } from "vitest";
import { TRACKER_STAGES, decodeTracker, encodeTracker, mergeTrackers, parseTracker, serialiseTracker, setStage, stageFor } from "./tracker";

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

const toBase64Url = (text: string): string =>
  btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

describe("encodeTracker and decodeTracker", () => {
  it("round-trips a tracker with every stage", () => {
    const tracker = { a: "interested", b: "applied", c: "interview", d: "offer", e: "rejected" } as const;
    expect(decodeTracker(encodeTracker(tracker))).toEqual(tracker);
  });

  it("round-trips an empty tracker", () => {
    expect(decodeTracker(encodeTracker({}))).toEqual({});
  });

  it("round-trips unicode ids", () => {
    const tracker = { "bourse-é-日本": "offer", "emoji-🧪": "applied" } as const;
    expect(decodeTracker(encodeTracker(tracker))).toEqual(tracker);
  });

  it("only uses URL-safe characters, with no padding", () => {
    const encoded = encodeTracker({ "a?b/c+d=e": "applied", "日本": "offer" });
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("stores each stage as one letter", () => {
    const encoded = encodeTracker({ x: "interview" });
    expect(Buffer.from(encoded, "base64url").toString()).toBe('{"x":"v"}');
  });

  it("drops unknown stages but keeps the good entries", () => {
    expect(decodeTracker(toBase64Url('{"a":"o","b":"z","c":7,"d":"applied"}'))).toEqual({ a: "offer" });
  });

  it("gives null for garbage", () => {
    expect(decodeTracker("")).toBeNull();
    expect(decodeTracker("!!not base64!!")).toBeNull();
    expect(decodeTracker("a")).toBeNull();
    expect(decodeTracker(toBase64Url("{oops"))).toBeNull();
    expect(decodeTracker(toBase64Url("[1,2]"))).toBeNull();
    expect(decodeTracker(toBase64Url("null"))).toBeNull();
    expect(decodeTracker("_w")).toBeNull();
  });

  it("keeps at most 500 entries", () => {
    const big = Object.fromEntries(Array.from({ length: 600 }, (_, index) => [`id-${index}`, "interested"] as const));
    const decoded = decodeTracker(encodeTracker(big));
    expect(Object.keys(decoded ?? {})).toHaveLength(500);
  });

  it("rejects an absurdly long string", () => {
    expect(decodeTracker("A".repeat(100_000))).toBeNull();
  });

  it("drops a __proto__ key so it can never touch what every tracker inherits", () => {
    const decoded = decodeTracker(toBase64Url('{"__proto__":"o","a":"o"}'));
    expect(decoded).toEqual({ a: "offer" });
    expect(Object.getPrototypeOf(decoded)).toBe(Object.prototype);
    expect(Object.hasOwn(decoded ?? {}, "__proto__")).toBe(false);
    expect(stageFor({}, "x")).toBeNull();
  });

  it("drops ids longer than 200 characters", () => {
    const decoded = decodeTracker(encodeTracker({ ["x".repeat(200)]: "offer", ["y".repeat(201)]: "offer" }));
    expect(Object.keys(decoded ?? {})).toEqual(["x".repeat(200)]);
  });
});

describe("mergeTrackers", () => {
  it("keeps both sides and lets the incoming stage win a conflict", () => {
    const current = { a: "interested", b: "applied" } as const;
    expect(mergeTrackers(current, { b: "offer", c: "rejected" })).toEqual({ a: "interested", b: "offer", c: "rejected" });
    expect(current).toEqual({ a: "interested", b: "applied" });
  });
});
