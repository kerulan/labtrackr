import { countdownLabel, formatShortDate, isLastCycle } from "@/lib/board";
import type { Listing } from "@/lib/data";
import { currentDates } from "@/lib/calendar";
import type { Status } from "@/lib/status";
import { StatusPill } from "@/components/board";

type Props = {
  readonly listing: Listing;
  readonly status: Status;
  readonly today: string;
};

const LAST_CYCLE_HINT = "Last cycle's date, not confirmed for this year";

function DateTile(props: { readonly label: string; readonly isoDate: string; readonly lastCycle: boolean }) {
  const { label, isoDate, lastCycle } = props;
  return (
    <div className="rounded-lg bg-zinc-100 px-3 py-2 dark:bg-zinc-800">
      <dt className="text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className="mt-0.5 tabular-nums">
        {isoDate === "" ? (
          <span className="text-zinc-600 dark:text-zinc-400">Not confirmed</span>
        ) : lastCycle ? (
          <span title={LAST_CYCLE_HINT} className="text-zinc-600 dark:text-zinc-400">
            {formatShortDate(isoDate)}
            <span className="block text-xs italic">last cycle</span>
          </span>
        ) : (
          <span className="font-medium">{formatShortDate(isoDate)}</span>
        )}
      </dd>
    </div>
  );
}

export function StatusCard({ listing, status, today }: Props) {
  const countdown = countdownLabel(status);
  const lastCycle = isLastCycle(status, listing.closes, today);
  const canAddToCalendar = currentDates(listing, today).length > 0;
  return (
    <section
      aria-label="Status"
      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <StatusPill status={status} />
      {countdown ? <p className="mt-3 text-2xl font-semibold tracking-tight">{countdown}</p> : null}
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <DateTile label="Opens" isoDate={listing.opens} lastCycle={lastCycle} />
        <DateTile label="Closes" isoDate={listing.closes} lastCycle={lastCycle} />
      </dl>
      {listing.expected ? (
        <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
          <span className="font-medium">From the official page: </span>
          <span>{listing.expected}</span>
        </p>
      ) : null}
      <a
        href={listing.link}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 block rounded-full bg-accent px-5 py-2.5 text-center font-semibold text-white hover:opacity-90 dark:text-zinc-950"
      >
        Go to official page
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {canAddToCalendar ? (
        <a
          href={`/listing/${listing.id}/ics`}
          className="mt-3 block text-center text-sm font-medium text-accent underline-offset-2 hover:underline"
        >
          Add to calendar (.ics)
        </a>
      ) : null}
    </section>
  );
}
