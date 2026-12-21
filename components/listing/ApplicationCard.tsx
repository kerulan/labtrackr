"use client";

import { TrackerSelect, useTracker } from "@/components/board";
import { Checklist } from "@/components/checklist";
import { stageFor } from "@/lib/board";
import type { Listing } from "@/lib/data";

export function ApplicationCard({ id, title, type }: Pick<Listing, "id" | "title" | "type">) {
  const { tracker, changeStage, saveFailed } = useTracker();
  const stage = stageFor(tracker, id);
  return (
    <section
      aria-labelledby="application-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="application-heading" className="text-lg font-semibold">
          My application
        </h2>
        <div className="w-36">
          <TrackerSelect listingTitle={title} stage={stage} onChange={(next) => changeStage(id, next)} />
        </div>
      </div>
      {stage === null ? (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Choose a status to track this and get a checklist.</p>
      ) : (
        <Checklist listing={{ id, type }} />
      )}
      {saveFailed ? (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700 dark:text-red-400">
          Couldn&apos;t save your tracker in this browser (storage is blocked or full).
        </p>
      ) : null}
      <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">Saved in this browser only.</p>
    </section>
  );
}
