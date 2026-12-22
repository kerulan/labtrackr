import { describe, expect, it } from "vitest";
import { MAX_NOTE_LENGTH, entryFor, parseShortlist, serialiseShortlist, setNote, setShortlistStage } from "./index";

describe("shortlist", () => {
  it("saves a PI at a stage and lets the stage move on without losing the note", () => {
    const saved = setNote(setShortlistStage({}, "pi", "reading"), "pi", "Ask about flies");
    expect(entryFor(setShortlistStage(saved, "pi", "emailed"), "pi")).toEqual({ stage: "emailed", note: "Ask about flies" });
  });

  it("removes only the PI asked for", () => {
    const two = setShortlistStage(setShortlistStage({}, "a", "reading"), "b", "replied");
    expect(setShortlistStage(two, "a", null)).toEqual({ b: { stage: "replied", note: "" } });
  });

  it("ignores a note for a PI that isn't saved", () => {
    expect(setNote({}, "pi", "hello")).toEqual({});
  });

  it("cuts a note at the limit", () => {
    const list = setNote(setShortlistStage({}, "pi", "reading"), "pi", "a".repeat(MAX_NOTE_LENGTH + 50));
    expect(entryFor(list, "pi")?.note).toHaveLength(MAX_NOTE_LENGTH);
  });

  it("has nothing for an unknown PI, even one named like a built-in object word", () => {
    expect(entryFor({}, "constructor")).toBeNull();
  });

  it("reads back exactly what was saved", () => {
    const list = setNote(setShortlistStage({}, "pi", "replied"), "pi", "Line one\nline two");
    expect(parseShortlist(serialiseShortlist(list))).toEqual(list);
  });

  it.each([null, "", "nope", "[]", "7"])("treats %s as an empty shortlist", (text) => {
    expect(parseShortlist(text)).toEqual({});
  });

  it("drops broken entries but keeps the good ones", () => {
    const good = { stage: "reading", note: "" };
    expect(parseShortlist(JSON.stringify({ good, bad: { stage: "married", note: "" }, worse: 3 }))).toEqual({ good });
  });
});
