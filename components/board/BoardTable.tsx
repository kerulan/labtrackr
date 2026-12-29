import Link from "next/link";
import { ChecklistProgress } from "@/components/checklist";
import { STATUS_NAMES, formatShortDate, fundedLabel, shortFieldLabel, stageFor, yearsShortLabel } from "@/lib/board";
import type { Band, BoardRow, Sort, SortKey, Stage, Tracker } from "@/lib/board";
import { progressOf, stepsFor } from "@/lib/checklist";
import type { Checklists } from "@/lib/checklist";
import type { StatusKind } from "@/lib/status";
import { StatusPill } from "./StatusPill";
import { TrackerSelect } from "./TrackerSelect";

type Props = {
  readonly bands: ReadonlyArray<Band>;
  readonly folded: ReadonlySet<StatusKind>;
  readonly sort: Sort;
  readonly tracker: Tracker;
  readonly checklists: Checklists;
  readonly onSort: (key: SortKey) => void;
  readonly onToggleBand: (kind: StatusKind) => void;
  readonly onChangeStage: (id: string, stage: Stage | null) => void;
};

const COLUMN_COUNT = 9;
const headCell = "px-2 py-1.5 text-xs font-semibold uppercase tracking-wide";
const cell = "px-2 py-1 align-middle";
const LAST_CYCLE_HINT = "Last cycle's date, not confirmed for this year";
const wideOnly = "hidden md:table-cell";

const ariaSortFor = (sort: Sort, key: SortKey): "ascending" | "descending" | "none" => {
  if (sort === null || sort.key !== key) return "none";
  return sort.direction === "asc" ? "ascending" : "descending";
};

function SortableHeader(props: {
  readonly label: string;
  readonly sortKey: SortKey;
  readonly sort: Sort;
  readonly align: "left" | "center";
  readonly onSort: (key: SortKey) => void;
  readonly className?: string;
}) {
  const { label, sortKey, sort, align, onSort, className } = props;
  const arrow = sort === null || sort.key !== sortKey ? "↕" : sort.direction === "asc" ? "↑" : "↓";
  return (
    <th
      scope="col"
      aria-sort={ariaSortFor(sort, sortKey)}
      className={`${headCell} ${align === "center" ? "text-center" : "text-left"} ${className ?? ""}`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="inline-flex items-center gap-1 rounded uppercase tracking-wide hover:underline"
      >
        {label}
        <span aria-hidden="true" className={sortKey === sort?.key ? "" : "opacity-50"}>
          {arrow}
        </span>
      </button>
    </th>
  );
}

function DateCell({ isoDate, lastCycle }: { readonly isoDate: string; readonly lastCycle: boolean }) {
  if (!isoDate) {
    return (
      <td className={`${cell} text-center`}>
        <span aria-hidden="true">—</span>
        <span className="sr-only">No date</span>
      </td>
    );
  }
  if (!lastCycle) {
    return <td className={`${cell} whitespace-nowrap text-center tabular-nums`}>{formatShortDate(isoDate)}</td>;
  }
  return (
    <td
      title={LAST_CYCLE_HINT}
      className={`${cell} whitespace-nowrap text-center text-xs tabular-nums leading-tight text-zinc-600 dark:text-zinc-400`}
    >
      {formatShortDate(isoDate)}
      <span className="block italic">last cycle</span>
    </td>
  );
}

function ListingRow(props: {
  readonly row: BoardRow;
  readonly tracker: Tracker;
  readonly checklists: Checklists;
  readonly onChangeStage: (id: string, stage: Stage | null) => void;
}) {
  const { row, tracker, checklists, onChangeStage } = props;
  const { listing, status } = row;
  const lastCycle = row.lastCycle;
  const stage = stageFor(tracker, listing.id);
  return (
    <tr className="border-t border-zinc-200 odd:bg-white even:bg-zinc-50 dark:border-zinc-800 dark:odd:bg-zinc-950 dark:even:bg-zinc-900">
      <td className={cell}>
        <TrackerSelect
          listingTitle={listing.title}
          stage={stage}
          onChange={(next) => onChangeStage(listing.id, next)}
        />
        {stage === null ? null : <ChecklistProgress progress={progressOf(stepsFor(checklists, listing))} />}
      </td>
      <td className={`${cell} ${wideOnly} text-left`}>
        <div className="line-clamp-2 leading-tight" title={listing.organisation}>
          {listing.organisation}
        </div>
      </td>
      <td className={`${cell} sticky left-0 z-10 bg-inherit text-left md:static`}>
        <div className="line-clamp-2 leading-tight md:line-clamp-3" title={listing.title}>
          <Link
            href={`/listing/${listing.id}`}
            prefetch={false}
            className="rounded font-medium text-accent underline-offset-2 hover:underline"
          >
            {listing.title}
          </Link>
          {listing.thirdParty ? (
            <span
              title="This listing comes from a third-party source, not the organisation's own page"
              className="ml-1.5 whitespace-nowrap rounded border border-zinc-400 px-1 text-xs text-zinc-700 dark:border-zinc-500 dark:text-zinc-300"
            >
              third-party source
            </span>
          ) : null}
        </div>
        <div className="truncate text-xs leading-tight text-zinc-600 md:hidden dark:text-zinc-400" title={listing.organisation}>
          {listing.organisation}
        </div>
      </td>
      <td className={`${cell} text-center`}>
        <StatusPill status={status} />
      </td>
      <DateCell isoDate={listing.opens} lastCycle={lastCycle} />
      <DateCell isoDate={listing.closes} lastCycle={lastCycle} />
      <td className={`${cell} ${wideOnly} text-left`}>
        <span className="line-clamp-2 leading-tight" title={listing.fields.map(shortFieldLabel).join(", ")}>
          {listing.fields.map(shortFieldLabel).join(", ")}
        </span>
      </td>
      <td className={`${cell} whitespace-nowrap text-center`} title={listing.fundingAmount || undefined}>
        {fundedLabel(listing.funded)}
      </td>
      <td className={`${cell} ${wideOnly} text-left`}>
        <span className="block cursor-help whitespace-nowrap underline decoration-dotted underline-offset-2" title={listing.yearOfStudy}>
          {yearsShortLabel(listing.years)}
        </span>
      </td>
    </tr>
  );
}

function BandRow(props: {
  readonly kind: StatusKind;
  readonly count: number;
  readonly isFolded: boolean;
  readonly onToggle: (kind: StatusKind) => void;
}) {
  const { kind, count, isFolded, onToggle } = props;
  return (
    <tr className="border-t border-zinc-300 bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800">
      <th scope="colgroup" colSpan={COLUMN_COUNT} className="p-0 text-left">
        <button
          type="button"
          aria-expanded={!isFolded}
          onClick={() => onToggle(kind)}
          className="flex w-full items-center gap-2 border-l-4 border-accent px-2 py-1 text-left font-semibold"
        >
          <span aria-hidden="true" className="w-3 text-xs">
            {isFolded ? "▸" : "▾"}
          </span>
          {`${STATUS_NAMES[kind]} · ${count}`}
        </button>
      </th>
    </tr>
  );
}

export function BoardTable({ bands, folded, sort, tracker, checklists, onSort, onToggleBand, onChangeStage }: Props) {
  return (
    // `relative` keeps the hidden screen-reader text inside this box; without it the whole page slides sideways on phones.
    <div
      role="region"
      aria-label="Opportunities table"
      tabIndex={0}
      className="relative overflow-x-auto rounded border border-zinc-300 dark:border-zinc-700"
    >
      <table className="w-full min-w-[50rem] table-fixed border-collapse text-[13px] md:min-w-[76rem]">
        <colgroup>
          <col className="w-[7rem]" />
          <col className="hidden w-[15.5rem] md:table-column" />
          <col className="w-[13rem] md:w-auto" />
          <col className="w-[13.5rem]" />
          <col className="w-[5.75rem]" />
          <col className="w-[5.75rem]" />
          <col className="hidden w-[7rem] md:table-column" />
          <col className="w-[4rem]" />
          <col className="hidden w-[5.5rem] md:table-column" />
        </colgroup>
        <caption className="sr-only">Science opportunities, grouped by status</caption>
        <thead className="bg-zinc-900 text-white dark:bg-black">
          <tr>
            <th scope="col" className={`${headCell} text-left`}>
              My status
            </th>
            <SortableHeader
              label="Organisation"
              sortKey="organisation"
              sort={sort}
              align="left"
              onSort={onSort}
              className={wideOnly}
            />
            <SortableHeader
              label="Opportunity"
              sortKey="title"
              sort={sort}
              align="left"
              onSort={onSort}
              className="sticky left-0 z-10 bg-zinc-900 md:static dark:bg-black"
            />
            <th scope="col" className={`${headCell} text-center`}>
              Status
            </th>
            <SortableHeader label="Opens" sortKey="opens" sort={sort} align="center" onSort={onSort} />
            <SortableHeader label="Closes" sortKey="closes" sort={sort} align="center" onSort={onSort} />
            <th scope="col" className={`${headCell} ${wideOnly} text-left`}>
              Fields
            </th>
            <th scope="col" className={`${headCell} text-center`}>
              Funded
            </th>
            <th scope="col" className={`${headCell} ${wideOnly} text-left`}>
              Year of study
            </th>
          </tr>
        </thead>
        {bands.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={COLUMN_COUNT} className="px-3 py-6 text-center text-zinc-600 dark:text-zinc-400">
                No listings match these filters.
              </td>
            </tr>
          </tbody>
        ) : (
          bands.map((band) => {
            const kind = band.kind;
            const isFolded = kind !== null && folded.has(kind);
            return (
              <tbody key={kind ?? "all"}>
                {kind === null ? null : (
                  <BandRow kind={kind} count={band.rows.length} isFolded={isFolded} onToggle={onToggleBand} />
                )}
                {isFolded
                  ? null
                  : band.rows.map((row) => (
                      <ListingRow key={row.listing.id} row={row} tracker={tracker} checklists={checklists} onChangeStage={onChangeStage} />
                    ))}
              </tbody>
            );
          })
        )}
      </table>
    </div>
  );
}
