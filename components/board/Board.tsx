"use client";

import { useMemo, useState } from "react";
import { NO_FILTERS, arrangeRows, buildRows, fieldsIn, filterRows, nextSort } from "@/lib/board";
import type { Filters, Sort, SortKey } from "@/lib/board";
import type { Listing } from "@/lib/data";
import type { StatusKind } from "@/lib/status";
import { BoardControls } from "./BoardControls";
import { BoardTable } from "./BoardTable";
import { useTracker } from "./use-tracker";

const SUGGEST_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfn7bJqT9NQ9PAkHqOOFAgUXDjRPc47stEAvpowjOprcxcPyg/viewform";

const withToggled = (folded: ReadonlySet<StatusKind>, kind: StatusKind): ReadonlySet<StatusKind> =>
  folded.has(kind) ? new Set([...folded].filter((other) => other !== kind)) : new Set([...folded, kind]);

type Props = {
  readonly listings: ReadonlyArray<Listing>;
  readonly today: string;
};

export function Board({ listings, today }: Props) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>(null);
  const [folded, setFolded] = useState<ReadonlySet<StatusKind>>(() => new Set<StatusKind>(["closed"]));
  const { tracker, changeStage } = useTracker();

  const rows = useMemo(() => buildRows(listings, today), [listings, today]);
  const fieldOptions = useMemo(() => fieldsIn(listings), [listings]);
  const shown = useMemo(() => filterRows(rows, filters, tracker), [rows, filters, tracker]);
  const bands = useMemo(() => arrangeRows(shown, sort), [shown, sort]);

  return (
    <div className="flex flex-col gap-3">
      <BoardControls filters={filters} fieldOptions={fieldOptions} onChange={setFilters} />
      <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
        {`Showing ${shown.length} of ${rows.length}`}
      </p>
      <BoardTable
        bands={bands}
        folded={folded}
        sort={sort}
        tracker={tracker}
        today={today}
        onSort={(key: SortKey) => setSort((current) => nextSort(current, key))}
        onToggleBand={(kind) => setFolded((current) => withToggled(current, kind))}
        onChangeStage={changeStage}
      />
      <div className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        <p>Your tracker is saved in this browser only.</p>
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
