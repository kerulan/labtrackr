"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { createSavedText } from "@/components/saved";
import { mergeTrackers, parseTracker, serialiseTracker, setStage } from "@/lib/board";
import type { Stage, Tracker } from "@/lib/board";

export const TRACKER_STORAGE_KEY = "labtrackr:tracker:v1";

const savedTracker = createSavedText(TRACKER_STORAGE_KEY);
const readOnServer = (): string | null => null;

export const useTracker = (): {
  readonly tracker: Tracker;
  readonly changeStage: (id: string, stage: Stage | null) => void;
  readonly importTracker: (incoming: Tracker) => boolean;
  readonly saveFailed: boolean;
} => {
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useSyncExternalStore(savedTracker.subscribe, savedTracker.read, readOnServer);
  const tracker = useMemo(() => parseTracker(saved), [saved]);
  const changeStage = useCallback((id: string, stage: Stage | null) => {
    setSaveFailed(!savedTracker.write(serialiseTracker(setStage(parseTracker(savedTracker.read()), id, stage))));
  }, []);
  const importTracker = useCallback((incoming: Tracker): boolean => {
    const ok = savedTracker.write(serialiseTracker(mergeTrackers(parseTracker(savedTracker.read()), incoming)));
    setSaveFailed(!ok);
    return ok;
  }, []);
  return { tracker, changeStage, importTracker, saveFailed };
};
