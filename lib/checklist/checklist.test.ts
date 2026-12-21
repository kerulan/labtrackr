import { describe, expect, it } from "vitest";
import { LISTING_TYPE_ORDER } from "@/lib/board";
import {
  MAX_STEPS,
  MAX_STEP_LENGTH,
  addStep,
  parseChecklists,
  progressOf,
  removeStep,
  serialiseChecklists,
  stepsFor,
  toggleStep,
} from "./index";
import type { Checklists } from "./index";

const bursary = { id: "soc", type: "society_bursary" } as const;
const company = { id: "co", type: "industry" } as const;

const labelsFor = (checklists: Checklists, listing: Parameters<typeof stepsFor>[1]) =>
  stepsFor(checklists, listing).map((step) => step.label);

describe("suggested steps", () => {
  it("starts a bursary with finding a supervisor and ends with submitting", () => {
    expect(labelsFor({}, bursary)).toEqual([
      "Find a supervisor",
      "Write a project outline",
      "Get the supervisor's statement",
      "Update your CV",
      "Submit the application",
    ]);
  });

  it("gives a company the CV, form, online test and interview", () => {
    expect(labelsFor({}, company)).toEqual([
      "Update your CV",
      "Fill in the application form",
      "Take the online test",
      "Prepare for the interview",
    ]);
  });

  it.each(["uni_scheme", "international"] as const)("gives a %s listing a CV, statement, referee and submit", (type) => {
    expect(labelsFor({}, { id: "x", type })).toEqual([
      "Update your CV",
      "Write a personal statement",
      "Ask a referee",
      "Submit the application",
    ]);
  });

  it.each(LISTING_TYPE_ORDER)("starts %s with nothing ticked and a different id for each step", (type) => {
    const steps = stepsFor({}, { id: "x", type });
    expect(steps.every((step) => !step.done)).toBe(true);
    expect(new Set(steps.map((step) => step.id)).size).toBe(steps.length);
  });
});

describe("ticking, adding and removing", () => {
  it("ticks one step, then unticks it", () => {
    const [first] = stepsFor({}, bursary);
    const ticked = toggleStep({}, bursary, first.id);
    expect(progressOf(stepsFor(ticked, bursary))).toEqual({ done: 1, total: 5 });
    expect(stepsFor(ticked, bursary)[0].done).toBe(true);
    expect(progressOf(stepsFor(toggleStep(ticked, bursary, first.id), bursary))).toEqual({ done: 0, total: 5 });
  });

  it("changes only the listing it was asked to change", () => {
    const [first] = stepsFor({}, bursary);
    const both = toggleStep(addStep({}, company, "Email HR"), bursary, first.id);
    expect(progressOf(stepsFor(both, company))).toEqual({ done: 0, total: 5 });
    expect(labelsFor(both, company)).toContain("Email HR");
  });

  it("adds a tidied step at the end, unticked", () => {
    const steps = stepsFor(addStep({}, bursary, "  Ask   my tutor "), bursary);
    expect(steps.at(-1)).toMatchObject({ label: "Ask my tutor", done: false });
    expect(steps).toHaveLength(6);
  });

  it("ignores a blank step", () => {
    expect(addStep({}, bursary, "   ")).toEqual({});
  });

  it("shortens a very long step", () => {
    expect(stepsFor(addStep({}, bursary, "a".repeat(500)), bursary).at(-1)?.label).toHaveLength(MAX_STEP_LENGTH);
  });

  it("stops adding once the list is full", () => {
    const full = Array.from({ length: MAX_STEPS + 5 }).reduce<Checklists>(
      (current, _, index) => addStep(current, bursary, `Step ${index}`),
      {},
    );
    expect(stepsFor(full, bursary)).toHaveLength(MAX_STEPS);
  });

  it("never reuses an id that is still in the list after a removal", () => {
    const two = addStep(addStep({}, bursary, "One"), bursary, "Two");
    const oneId = stepsFor(two, bursary).find((step) => step.label === "One")?.id ?? "";
    const steps = stepsFor(addStep(removeStep(two, bursary, oneId), bursary, "Three"), bursary);
    expect(new Set(steps.map((step) => step.id)).size).toBe(steps.length);
  });

  it("removes a suggested step, and an emptied list stays empty", () => {
    const [first] = stepsFor({}, bursary);
    expect(labelsFor(removeStep({}, bursary, first.id), bursary)).not.toContain("Find a supervisor");
    const emptied = stepsFor({}, bursary).reduce<Checklists>((current, step) => removeStep(current, bursary, step.id), {});
    expect(stepsFor(parseChecklists(serialiseChecklists(emptied)), bursary)).toEqual([]);
  });
});

describe("saving", () => {
  it("reads back exactly what was saved", () => {
    const saved = addStep({}, bursary, "Ask my tutor");
    expect(parseChecklists(serialiseChecklists(saved))).toEqual(saved);
  });

  it.each([null, "", "not json", "[]", "3", '{"soc":"x"}'])("treats %s as nothing saved", (text) => {
    expect(parseChecklists(text)).toEqual({});
  });

  it("drops broken steps but keeps the good ones", () => {
    const good = { id: "cv", label: "Update your CV", done: true };
    expect(parseChecklists(JSON.stringify({ soc: [good, { id: "bad" }, 7] }))).toEqual({ soc: [good] });
  });

  it("uses suggested steps for a listing whose id is a built-in object name", () => {
    expect(stepsFor({}, { id: "constructor", type: "industry" })).toHaveLength(4);
  });
});
