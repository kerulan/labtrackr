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
/**
 * Below `md` (phones) each row is a stacked block, not a line of cells: title, status, then dates and funding on the
 * left with the tracker menu on the right. It is the same table restyled, so nothing is sent twice. Changing a table's
 * `display` can make screen readers forget it is a table, which is why the roles are written out. `reading-flow` makes
 * the keyboard follow the order you see; browsers without it (not Chrome) still reach the tracker menu before the title.
 */
const cell = "block md:table-cell md:px-2 md:py-1 md:align-middle";
const phoneFull = "order-1 col-span-2";
const phoneLeft = "order-2 col-start-1 max-md:text-xs max-md:text-zinc-700 dark:max-md:text-zinc-300";
const phoneRight = "order-3 col-start-2 row-span-3 row-start-3 self-end";
const LAST_CYCLE_HINT = "Last cycle's date, not confirmed for this year";
const wideCell = "hidden md:table-cell md:px-2 md:py-1 md:align-middle";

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
}) {
  const { label, sortKey, sort, align, onSort } = props;
  const arrow = sort === null || sort.key !== sortKey ? "↕" : sort.direction === "asc" ? "↑" : "↓";
  return (
    <th
      scope="col"
      role="columnheader"
      aria-sort={ariaSortFor(sort, sortKey)}
      className={`${headCell} ${align === "center" ? "text-center" : "text-left"}`}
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

function DateCell(props: { readonly label: string; readonly isoDate: string; readonly lastCycle: boolean }) {
  const { label, isoDate, lastCycle } = props;
  const phoneLabel = <span className="md:hidden">{`${label} `}</span>;
  if (!isoDate) {
    return (
      <td role="cell" className={`${wideCell} text-center`}>
        <span aria-hidden="true">—</span>
        <span className="sr-only">No date</span>
      </td>
    );
  }
  if (!lastCycle) {
    return (
      <td role="cell" className={`${cell} ${phoneLeft} whitespace-nowrap tabular-nums md:text-center`}>
        {phoneLabel}
        {formatShortDate(isoDate)}
      </td>
    );
  }
  return (
    <td
      role="cell"
      title={LAST_CYCLE_HINT}
      className={`${cell} order-2 col-start-1 text-xs tabular-nums text-zinc-600 md:whitespace-nowrap md:text-center md:leading-tight dark:text-zinc-400`}
    >
      <span className="whitespace-nowrap">
        {phoneLabel}
        {formatShortDate(isoDate)}
      </span>{" "}
      <span className="whitespace-nowrap italic md:block">last cycle</span>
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
    <tr
      role="row"
      className="grid grid-cols-[minmax(0,1fr)_8.5rem] max-md:[reading-flow:grid-order] gap-x-3 border-t border-zinc-200 px-3 py-3 md:table-row md:p-0 odd:bg-white even:bg-zinc-50 dark:border-zinc-800 dark:odd:bg-zinc-950 dark:even:bg-zinc-900"
    >
      <td role="cell" className={`${cell} ${phoneRight}`}>
        <TrackerSelect
          listingTitle={listing.title}
          stage={stage}
          onChange={(next) => onChangeStage(listing.id, next)}
        />
        {stage === null ? null : <ChecklistProgress progress={progressOf(stepsFor(checklists, listing))} />}
      </td>
      <td role="cell" className={`${wideCell} text-left`}>
        <div className="line-clamp-2 leading-tight" title={listing.organisation}>
          {listing.organisation}
        </div>
      </td>
      <td role="cell" className={`${cell} ${phoneFull} text-left`}>
        <div className="leading-snug max-md:text-[15px] md:line-clamp-3 md:leading-tight" title={listing.title}>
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
        <div className="mt-0.5 text-xs leading-tight text-zinc-600 md:hidden dark:text-zinc-400">
          {listing.organisation}
        </div>
      </td>
      <td role="cell" className={`${cell} ${phoneFull} my-2 md:my-0 md:text-center`}>
        <StatusPill status={status} />
      </td>
      <DateCell label="Opens" isoDate={listing.opens} lastCycle={lastCycle} />
      <DateCell label="Closes" isoDate={listing.closes} lastCycle={lastCycle} />
      <td role="cell" className={`${wideCell} text-left`}>
        <span className="line-clamp-2 leading-tight" title={listing.fields.map(shortFieldLabel).join(", ")}>
          {listing.fields.map(shortFieldLabel).join(", ")}
        </span>
      </td>
      <td role="cell" className={`${listing.funded === "" ? wideCell : `${cell} ${phoneLeft}`} md:whitespace-nowrap md:text-center`} title={listing.fundingAmount || undefined}>
        <span className="md:hidden">Funded: </span>
        {fundedLabel(listing.funded)}
      </td>
      <td role="cell" className={`${wideCell} text-left`}>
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
    <tr role="row" className="block border-t border-zinc-300 bg-zinc-200 md:table-row dark:border-zinc-700 dark:bg-zinc-800">
      <th scope="colgroup" role="rowheader" colSpan={COLUMN_COUNT} className="block p-0 text-left md:table-cell">
        <button
          type="button"
          aria-expanded={!isFolded}
          onClick={() => onToggle(kind)}
          className="flex w-full items-center gap-2 min-h-10 border-l-4 border-accent px-2 py-1 text-left font-semibold md:min-h-0"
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
      <table role="table" className="block w-full table-fixed border-collapse text-[13px] md:table md:min-w-[76rem]">
        <colgroup className="hidden md:table-column-group">
          <col className="w-[7rem]" />
          <col className="w-[15.5rem]" />
          <col />
          <col className="w-[13.5rem]" />
          <col className="w-[5.75rem]" />
          <col className="w-[5.75rem]" />
          <col className="w-[7rem]" />
          <col className="w-[4rem]" />
          <col className="w-[5.5rem]" />
        </colgroup>
        <caption className="sr-only">Science opportunities, grouped by status</caption>
        <thead role="rowgroup" className="hidden bg-zinc-900 text-white md:table-header-group dark:bg-black">
          <tr role="row">
            <th scope="col" role="columnheader" className={`${headCell} text-left`}>
              My status
            </th>
            <SortableHeader
              label="Organisation"
              sortKey="organisation"
              sort={sort}
              align="left"
              onSort={onSort}
            />
            <SortableHeader
              label="Opportunity"
              sortKey="title"
              sort={sort}
              align="left"
              onSort={onSort}
            />
            <th scope="col" role="columnheader" className={`${headCell} text-center`}>
              Status
            </th>
            <SortableHeader label="Opens" sortKey="opens" sort={sort} align="center" onSort={onSort} />
            <SortableHeader label="Closes" sortKey="closes" sort={sort} align="center" onSort={onSort} />
            <th scope="col" role="columnheader" className={`${headCell} text-left`}>
              Fields
            </th>
            <th scope="col" role="columnheader" className={`${headCell} text-center`}>
              Funded
            </th>
            <th scope="col" role="columnheader" className={`${headCell} text-left`}>
              Year of study
            </th>
          </tr>
        </thead>
        {bands.length === 0 ? (
          <tbody role="rowgroup" className="block md:table-row-group">
            <tr role="row" className="block md:table-row">
              <td role="cell" colSpan={COLUMN_COUNT} className="block md:table-cell px-3 py-6 text-center text-zinc-600 dark:text-zinc-400">
                No listings match these filters.
              </td>
            </tr>
          </tbody>
        ) : (
          bands.map((band) => {
            const kind = band.kind;
            const isFolded = kind !== null && folded.has(kind);
            return (
              <tbody key={kind ?? "all"} role="rowgroup" className="block md:table-row-group">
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
