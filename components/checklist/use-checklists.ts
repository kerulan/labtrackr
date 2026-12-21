"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { createSavedText } from "@/components/saved";
import { parseChecklists, serialiseChecklists } from "@/lib/checklist";
import type { Checklists } from "@/lib/checklist";

const savedChecklists = createSavedText("labtrackr:checklist:v1");
const readOnServer = (): string | null => null;

export const useChecklists = (): {
  readonly checklists: Checklists;
  readonly update: (change: (current: Checklists) => Checklists) => void;
  readonly saveFailed: boolean;
} => {
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useSyncExternalStore(savedChecklists.subscribe, savedChecklists.read, readOnServer);
  const checklists = useMemo(() => parseChecklists(saved), [saved]);
  const update = useCallback((change: (current: Checklists) => Checklists) => {
    setSaveFailed(!savedChecklists.write(serialiseChecklists(change(parseChecklists(savedChecklists.read())))));
  }, []);
  return { checklists, update, saveFailed };
};
