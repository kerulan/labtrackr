import { z } from "zod";

export const TRACKER_STAGES = [
  { value: "interested", label: "Interested" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
] as const;

export type Stage = (typeof TRACKER_STAGES)[number]["value"];
export type Tracker = Readonly<Record<string, Stage>>;

export const isStage = (value: unknown): value is Stage => TRACKER_STAGES.some((stage) => stage.value === value);

const savedShape = z.record(z.string(), z.unknown());

const readJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const parseTracker = (saved: string | null): Tracker => {
  if (!saved) return {};
  const parsed = savedShape.safeParse(readJson(saved));
  if (!parsed.success) return {};
  return Object.fromEntries(Object.entries(parsed.data).filter((entry): entry is [string, Stage] => isStage(entry[1])));
};

export const serialiseTracker = (tracker: Tracker): string => JSON.stringify(tracker);

export const stageFor = (tracker: Tracker, id: string): Stage | null => (Object.hasOwn(tracker, id) ? tracker[id] : null);

export const setStage = (tracker: Tracker, id: string, stage: Stage | null): Tracker => {
  const others = Object.fromEntries(Object.entries(tracker).filter(([key]) => key !== id));
  return stage === null ? others : { ...others, [id]: stage };
};
