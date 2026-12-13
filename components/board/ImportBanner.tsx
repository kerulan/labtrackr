"use client";

import { useEffect, useMemo, useState } from "react";
import { decodeTracker } from "@/lib/board";
import type { Tracker } from "@/lib/board";
import type { Listing } from "@/lib/data";
import { useLinkHash } from "./use-link-hash";

const HASH_PREFIX = "#t=";

type Props = {
  readonly listings: ReadonlyArray<Listing>;
  readonly onImport: (incoming: Tracker) => boolean;
};

const listingsLabel = (count: number): string => `${count} ${count === 1 ? "listing" : "listings"}`;

const knownOnly = (incoming: Tracker, listings: ReadonlyArray<Listing>): Tracker => {
  const known = new Set(listings.map((listing) => listing.id));
  return Object.fromEntries(Object.entries(incoming).filter(([id]) => known.has(id)));
};

const buttonClass =
  "rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";

export function ImportBanner({ listings, onImport }: Props) {
  const { hash, clearHash } = useLinkHash();
  const [imported, setImported] = useState<number | null>(null);
  const isTrackerLink = hash.startsWith(HASH_PREFIX);
  const incoming = useMemo(() => {
    const decoded = isTrackerLink ? decodeTracker(hash.slice(HASH_PREFIX.length)) : null;
    return decoded === null ? null : knownOnly(decoded, listings);
  }, [hash, isTrackerLink, listings]);
  const count = incoming === null ? 0 : Object.keys(incoming).length;
  useEffect(() => {
    if (isTrackerLink && count === 0) clearHash();
  }, [isTrackerLink, count, clearHash]);

  const onAccept = () => {
    if (incoming === null) return;
    if (onImport(incoming)) setImported(count);
    clearHash();
  };
  return (
    <>
      {incoming !== null && count > 0 ? (
        <div
          role="group"
          aria-label="Import tracker from link"
          className="flex flex-col items-start gap-2 rounded-lg border border-zinc-300 bg-zinc-50 p-3 text-sm sm:flex-row sm:flex-wrap sm:items-center dark:border-zinc-700 dark:bg-zinc-900"
        >
          <p className="font-medium">{`Import ${count} tracked ${count === 1 ? "listing" : "listings"} from this link?`}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onAccept}
              className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 dark:text-zinc-950"
            >
              Import
            </button>
            <button type="button" onClick={clearHash} className={buttonClass}>
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
      <p role="status" className="text-sm font-medium text-zinc-700 empty:sr-only dark:text-zinc-300">
        {imported === null ? "" : `Imported ${listingsLabel(imported)}.`}
      </p>
    </>
  );
}
