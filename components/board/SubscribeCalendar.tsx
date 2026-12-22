import { feedName, feedUrl, subscribeLinks } from "@/lib/calendar";
import type { FeedFilters } from "@/lib/calendar";
import { SITE } from "@/lib/site";

const linkClass =
  "rounded-full border border-zinc-300 px-3 py-1.5 font-medium text-accent hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-800";

export function SubscribeCalendar({ filters }: { readonly filters: FeedFilters }) {
  const { apple, google } = subscribeLinks(filters);
  return (
    <details className="text-sm text-zinc-600 dark:text-zinc-400">
      <summary className="w-fit cursor-pointer rounded font-medium text-accent">Get deadlines in your calendar</summary>
      <div className="mt-2 flex flex-col gap-2 rounded border border-zinc-300 p-3 dark:border-zinc-700">
        <p>
          You&apos;ll subscribe to <strong>{feedName(filters).slice(`${SITE.name}: `.length)}</strong>. New dates appear by
          themselves. Change the field, type or year above to change what you get.
        </p>
        <div className="flex flex-wrap gap-2">
          <a href={apple} className={linkClass}>
            Apple Calendar
          </a>
          <a href={google} target="_blank" rel="noopener noreferrer" className={linkClass}>
            Google Calendar
          </a>
        </div>
        <p>Google Calendar&apos;s phone app can&apos;t add subscriptions, so use a computer.</p>
        <p className="break-all">
          Other apps: subscribe to <span className="select-all">{feedUrl(filters)}</span>
        </p>
        <p>
          It follows the field, type and year filters, not your search, status, funded or tracker choices. Your calendar app
          decides how often to refresh, sometimes only once a day, and some ignore the built-in reminders. Always check the
          official page.
        </p>
      </div>
    </details>
  );
}
