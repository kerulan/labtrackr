import { z } from "zod";
import type { Listing, ListingType } from "@/lib/data";

export const MAX_STEPS = 30;
export const MAX_STEP_LENGTH = 120;

const stepShape = z.object({ id: z.string().min(1), label: z.string().min(1), done: z.boolean() }).readonly();

export type Step = z.infer<typeof stepShape>;
export type Checklists = Readonly<Record<string, ReadonlyArray<Step>>>;
export type ChecklistListing = Pick<Listing, "id" | "type">;
export type Progress = { readonly done: number; readonly total: number };

const step = (id: string, label: string): Step => ({ id, label, done: false });

const CV = step("cv", "Update your CV");
const SUBMIT = step("submit", "Submit the application");
const UNIVERSITY_STEPS: ReadonlyArray<Step> = [
  CV,
  step("statement", "Write a personal statement"),
  step("referee", "Ask a referee"),
  SUBMIT,
];

/** Our own suggestions, never official requirements. The page has to say so wherever these are shown. */
const SUGGESTED_STEPS: Readonly<Record<ListingType, ReadonlyArray<Step>>> = {
  society_bursary: [
    step("supervisor", "Find a supervisor"),
    step("outline", "Write a project outline"),
    step("supervisor-statement", "Get the supervisor's statement"),
    CV,
    SUBMIT,
  ],
  industry: [
    CV,
    step("form", "Fill in the application form"),
    step("test", "Take the online test"),
    step("interview", "Prepare for the interview"),
  ],
  uni_scheme: UNIVERSITY_STEPS,
  international: UNIVERSITY_STEPS,
};

/** The saved steps for a listing, or the suggested ones if it has never been changed. */
export const stepsFor = (checklists: Checklists, { id, type }: ChecklistListing): ReadonlyArray<Step> =>
  Object.hasOwn(checklists, id) ? checklists[id] : SUGGESTED_STEPS[type];

export const progressOf = (steps: ReadonlyArray<Step>): Progress => ({
  done: steps.filter(({ done }) => done).length,
  total: steps.length,
});

export const toggleStep = (checklists: Checklists, listing: ChecklistListing, stepId: string): Checklists => ({
  ...checklists,
  [listing.id]: stepsFor(checklists, listing).map((item) => (item.id === stepId ? { ...item, done: !item.done } : item)),
});

export const removeStep = (checklists: Checklists, listing: ChecklistListing, stepId: string): Checklists => ({
  ...checklists,
  [listing.id]: stepsFor(checklists, listing).filter((item) => item.id !== stepId),
});

const nextOwnId = (steps: ReadonlyArray<Step>): string => {
  const used = steps.map(({ id }) => Number(/^own-(\d+)$/.exec(id)?.[1] ?? 0));
  return `own-${Math.max(0, ...used) + 1}`;
};

export const addStep = (checklists: Checklists, listing: ChecklistListing, text: string): Checklists => {
  const label = text.trim().replace(/\s+/g, " ").slice(0, MAX_STEP_LENGTH);
  const steps = stepsFor(checklists, listing);
  if (label === "" || steps.length >= MAX_STEPS) return checklists;
  return { ...checklists, [listing.id]: [...steps, step(nextOwnId(steps), label)] };
};

const savedShape = z.record(z.string(), z.unknown());

const readJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const parseChecklists = (saved: string | null): Checklists => {
  if (!saved) return {};
  const parsed = savedShape.safeParse(readJson(saved));
  if (!parsed.success) return {};
  return Object.fromEntries(
    Object.entries(parsed.data).flatMap(([id, value]): Array<[string, ReadonlyArray<Step>]> => {
      if (!Array.isArray(value)) return [];
      const steps = value.flatMap((item: unknown) => {
        const result = stepShape.safeParse(item);
        return result.success ? [result.data] : [];
      });
      return [[id, steps]];
    }),
  );
};

export const serialiseChecklists = (checklists: Checklists): string => JSON.stringify(checklists);
