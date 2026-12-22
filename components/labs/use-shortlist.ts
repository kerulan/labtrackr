"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { createSavedText } from "@/components/saved";
import { parseShortlist, serialiseShortlist } from "@/lib/shortlist";
import type { Shortlist } from "@/lib/shortlist";

const savedShortlist = createSavedText("labtrackr:shortlist:v1");
const readOnServer = (): string | null => null;

export const useShortlist = (): {
  readonly shortlist: Shortlist;
  readonly update: (change: (current: Shortlist) => Shortlist) => void;
  readonly saveFailed: boolean;
} => {
  const [saveFailed, setSaveFailed] = useState(false);
  const saved = useSyncExternalStore(savedShortlist.subscribe, savedShortlist.read, readOnServer);
  const shortlist = useMemo(() => parseShortlist(saved), [saved]);
  const update = useCallback((change: (current: Shortlist) => Shortlist) => {
    setSaveFailed(!savedShortlist.write(serialiseShortlist(change(parseShortlist(savedShortlist.read())))));
  }, []);
  return { shortlist, update, saveFailed };
};
