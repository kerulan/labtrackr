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

const STAGE_LETTERS: Readonly<Record<Stage, string>> = {
  interested: "i",
  applied: "a",
  interview: "v",
  offer: "o",
  rejected: "r",
};

const stageFromLetter = (letter: unknown): Stage | null =>
  TRACKER_STAGES.find((stage) => STAGE_LETTERS[stage.value] === letter)?.value ?? null;

export const MAX_LINK_ENTRIES = 500;
const MAX_LINK_TEXT = 40_000;
const MAX_ID_LENGTH = 200;
const BASE64URL = /^[A-Za-z0-9_-]+$/;

const toBase64Url = (text: string): string => {
  const binary = Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
};

const fromBase64Url = (text: string): string | null => {
  try {
    const base64 = text.replaceAll("-", "+").replaceAll("_", "/");
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
  } catch {
    return null;
  }
};

/** A short URL-safe string (base64url of {id: stage letter}) that carries a tracker in a link. */
export const encodeTracker = (tracker: Tracker): string =>
  toBase64Url(JSON.stringify(Object.fromEntries(Object.entries(tracker).map(([id, stage]) => [id, STAGE_LETTERS[stage]]))));

/** Strict inverse of encodeTracker: unknown stages are dropped, anything else malformed gives null. */
export const decodeTracker = (text: string): Tracker | null => {
  if (text.length === 0 || text.length > MAX_LINK_TEXT || !BASE64URL.test(text)) return null;
  const json = fromBase64Url(text);
  if (json === null) return null;
  const parsed = savedShape.safeParse(readJson(json));
  if (!parsed.success) return null;
  const entries = Object.entries(parsed.data).flatMap(([id, letter]): Array<[string, Stage]> => {
    const stage = stageFromLetter(letter);
    return stage === null || id === "__proto__" || id.length > MAX_ID_LENGTH ? [] : [[id, stage]];
  });
  return Object.fromEntries(entries.slice(0, MAX_LINK_ENTRIES));
};

/** Incoming entries win when both trackers have the same listing. */
export const mergeTrackers = (current: Tracker, incoming: Tracker): Tracker => ({ ...current, ...incoming });
