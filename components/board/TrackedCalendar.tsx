import { buildCalendarFor, currentDates } from "@/lib/calendar";
import type { CalendarListing } from "@/lib/calendar";

type Props = {
  readonly tracked: ReadonlyArray<CalendarListing>;
  readonly today: string;
};

const FILENAME = "labtrackr-tracked.ics";

const download = (calendar: string): void => {
  const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = FILENAME;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Revoking straight after click() can cancel the download in Safari.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const countLabel = (count: number): string =>
  `${count} tracked ${count === 1 ? "listing" : "listings"} with dates ahead`;

export function TrackedCalendar({ tracked, today }: Props) {
  if (tracked.length === 0) return null;
  const withDates = tracked.filter((listing) => currentDates(listing, today).length > 0);
  if (withDates.length === 0) {
    return <p>None of your tracked listings has a confirmed date ahead yet.</p>;
  }
  const onClick = () => {
    const calendar = buildCalendarFor({ listings: withDates, today, stamp: new Date() });
    if (calendar !== null) download(calendar);
  };
  return (
    <div className="flex flex-col items-start gap-1.5 py-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
      <button
        type="button"
        onClick={onClick}
        className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 dark:text-zinc-950"
      >
        Add tracked deadlines to your calendar (.ics)
      </button>
      <p role="status">{`${countLabel(withDates.length)} · reminders 7 days and 1 day before each deadline`}</p>
    </div>
  );
}
