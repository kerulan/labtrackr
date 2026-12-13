"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { mergeTrackers, parseTracker, serialiseTracker, setStage } from "@/lib/board";
import type { Stage, Tracker } from "@/lib/board";

export const TRACKER_STORAGE_KEY = "labtrackr:tracker:v1";

const listeners = new Set<() => void>();

const subscribe = (onChange: () => void): (() => void) => {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
};

const readSaved = (): string | null => {
  try {
    return window.localStorage.getItem(TRACKER_STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeSaved = (value: string): boolean => {
  try {
    window.localStorage.setItem(TRACKER_STORAGE_KEY, value);
    return true;
  } catch {
    return false;
  }
};

const readOnServer = (): string | null => null;

export const useTracker = (): {
  readonly tracker: Tracker;
  readonly changeStage: (id: string, stage: Stage | null) => void;
  readonly importTracker: (incoming: Tracker) => boolean;
  readonly saveFailed: boolean;
} => {
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useSyncExternalStore(subscribe, readSaved, readOnServer);
  const tracker = useMemo(() => parseTracker(saved), [saved]);
  const changeStage = useCallback((id: string, stage: Stage | null) => {
    setSaveFailed(!writeSaved(serialiseTracker(setStage(parseTracker(readSaved()), id, stage))));
    listeners.forEach((notify) => notify());
  }, []);
  const importTracker = useCallback((incoming: Tracker): boolean => {
    const saved = writeSaved(serialiseTracker(mergeTrackers(parseTracker(readSaved()), incoming)));
    setSaveFailed(!saved);
    listeners.forEach((notify) => notify());
    return saved;
  }, []);
  return { tracker, changeStage, importTracker, saveFailed };
};
