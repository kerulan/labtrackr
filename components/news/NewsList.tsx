import Link from "next/link";
import { StatusPill } from "@/components/board";
import { formatShortDate } from "@/lib/board";
import type { Listing } from "@/lib/data";
import { NEWS_DAYS, recentNews } from "@/lib/news";
import type { NewsKind } from "@/lib/news";
import { getStatus } from "@/lib/status";

const KIND_LABELS: Readonly<Record<NewsKind, string>> = {
  opened: "Applications opened",
  updated: "Updated",
  added: "New listing",
};

type Props = {
  readonly listings: ReadonlyArray<Listing>;
  readonly today: string;
};

export function NewsList({ listings, today }: Props) {
  const days = recentNews({ listings, today });
  if (days.length === 0) {
    return <p className="text-zinc-600 dark:text-zinc-400">{`Nothing new in the last ${NEWS_DAYS} days.`}</p>;
  }
  return (
    <div className="flex flex-col gap-6">
      {days.map(({ date, items }) => (
        <section key={date} aria-labelledby={`news-${date}`}>
          <h2 id={`news-${date}`} className="text-lg font-semibold">
            {formatShortDate(date)}
          </h2>
          <ul className="mt-2 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {items.map(({ listing, kind, text }) => (
              <li
                key={`${listing.id}-${kind}`}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">{KIND_LABELS[kind]}</p>
                  <Link
                    href={`/listing/${listing.id}`}
                    prefetch={false}
                    className="rounded font-medium text-accent underline-offset-2 hover:underline"
                  >
                    {listing.title}
                  </Link>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{listing.organisation}</p>
                  {text === "" ? null : <p className="mt-1 text-sm">{text}</p>}
                </div>
                <div className="shrink-0 sm:max-w-[45%]">
                  <StatusPill status={getStatus(listing, today)} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
