"use client";

import { useMemo, useState } from "react";
import { NO_FILTERS, STATUS_KINDS, arrangeRows, buildRows, fieldsIn, filterRows, isBandOpen, nextSort, stageFor } from "@/lib/board";
import type { BandChoice, Filters, Sort, SortKey } from "@/lib/board";
import type { Listing } from "@/lib/data";
import type { StatusKind } from "@/lib/status";
import { useChecklists } from "@/components/checklist";
import { BoardControls } from "./BoardControls";
import { BoardTable } from "./BoardTable";
import { ImportBanner } from "./ImportBanner";
import { SortMenu } from "./SortMenu";
import { SubscribeCalendar } from "./SubscribeCalendar";
import { TrackedCalendar } from "./TrackedCalendar";
import { CopyTrackerLink } from "./TrackerLink";
import { useTracker } from "./use-tracker";

const SUGGEST_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfn7bJqT9NQ9PAkHqOOFAgUXDjRPc47stEAvpowjOprcxcPyg/viewform";

type Choices = Readonly<Partial<Record<StatusKind, BandChoice>>>;

type Props = {
  readonly listings: ReadonlyArray<Listing>;
  readonly today: string;
};

export function Board({ listings, today }: Props) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>(null);
  const [choices, setChoices] = useState<Choices>({});
  const { tracker, changeStage, importTracker, saveFailed } = useTracker();
  const { checklists } = useChecklists();

  const rows = useMemo(() => buildRows(listings, today), [listings, today]);
  const fieldOptions = useMemo(() => fieldsIn(listings), [listings]);
  const shown = useMemo(() => filterRows(rows, filters, tracker), [rows, filters, tracker]);
  const bands = useMemo(() => arrangeRows(shown, sort), [shown, sort]);
  const folded = useMemo(
    () => new Set(STATUS_KINDS.filter((kind) => !isBandOpen({ kind, filters, choice: choices[kind] }))),
    [filters, choices],
  );
  const tracked = useMemo(
    () =>
      listings.filter((listing) => {
        const stage = stageFor(tracker, listing.id);
        return stage !== null && stage !== "rejected";
      }),
    [listings, tracker],
  );
  const toggleBand = (kind: StatusKind) =>
    setChoices((current) => ({ ...current, [kind]: folded.has(kind) ? "open" : "folded" }));

  return (
    <div className="flex flex-col gap-3">
      <ImportBanner listings={listings} onImport={importTracker} />
      <BoardControls filters={filters} fieldOptions={fieldOptions} onChange={setFilters} />
      {filters.year === null ? null : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Based on a 3-year BSc. Listings whose page doesn&apos;t state a year are still shown.
        </p>
      )}
      <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
        {`Showing ${shown.length} of ${rows.length}`}
      </p>
      <SubscribeCalendar filters={filters} />
      <SortMenu sort={sort} onChange={setSort} />
      <BoardTable
        bands={bands}
        folded={folded}
        sort={sort}
        tracker={tracker}
        checklists={checklists}
        onSort={(key: SortKey) => setSort((current) => nextSort(current, key))}
        onToggleBand={toggleBand}
        onChangeStage={changeStage}
      />
      <div className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        <p>Your tracker is saved in this browser only.</p>
        <CopyTrackerLink tracker={tracker} />
        <TrackedCalendar tracked={tracked} today={today} />
        {saveFailed ? (
          <p role="status" className="font-medium text-red-700 dark:text-red-400">
            Couldn&apos;t save your tracker in this browser (storage is blocked or full).
          </p>
        ) : null}
        <p>
          Missing something or spotted a mistake?{" "}
          <a
            href={SUGGEST_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded font-medium text-accent underline underline-offset-2"
          >
            Suggest a listing
          </a>
        </p>
      </div>
    </div>
  );
}
