import { z } from "zod";

export const MAX_NOTE_LENGTH = 1000;

export const SHORTLIST_STAGES = [
  { value: "reading", label: "Reading" },
  { value: "emailed", label: "Emailed" },
  { value: "replied", label: "Replied" },
] as const;

const entryShape = z.object({ stage: z.enum(["reading", "emailed", "replied"]), note: z.string() }).readonly();
const savedShape = z.record(z.string(), z.unknown());

export type ShortlistEntry = z.infer<typeof entryShape>;
export type ShortlistStage = ShortlistEntry["stage"];
/** Saved PIs by lab id. Notes are private: they stay in this browser and must never be sent anywhere. */
export type Shortlist = Readonly<Record<string, ShortlistEntry>>;

export const isShortlistStage = (value: string): value is ShortlistStage =>
  SHORTLIST_STAGES.some((stage) => stage.value === value);

export const entryFor = (shortlist: Shortlist, id: string): ShortlistEntry | null =>
  Object.hasOwn(shortlist, id) ? shortlist[id] : null;

export const setShortlistStage = (shortlist: Shortlist, id: string, stage: ShortlistStage | null): Shortlist => {
  if (stage === null) return Object.fromEntries(Object.entries(shortlist).filter(([key]) => key !== id));
  return { ...shortlist, [id]: { stage, note: entryFor(shortlist, id)?.note ?? "" } };
};

export const setNote = (shortlist: Shortlist, id: string, note: string): Shortlist => {
  const entry = entryFor(shortlist, id);
  return entry === null ? shortlist : { ...shortlist, [id]: { ...entry, note: note.slice(0, MAX_NOTE_LENGTH) } };
};

const readJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const parseShortlist = (saved: string | null): Shortlist => {
  if (!saved) return {};
  const parsed = savedShape.safeParse(readJson(saved));
  if (!parsed.success) return {};
  return Object.fromEntries(
    Object.entries(parsed.data).flatMap(([id, value]): Array<[string, ShortlistEntry]> => {
      const entry = entryShape.safeParse(value);
      return entry.success ? [[id, entry.data]] : [];
    }),
  );
};

export const serialiseShortlist = (shortlist: Shortlist): string => JSON.stringify(shortlist);
