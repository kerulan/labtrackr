import { fundedLabel, recurringLabel } from "@/lib/board";
import type { Listing } from "@/lib/data";

const fundedText = (listing: Listing): string => {
  const funded = fundedLabel(listing.funded);
  return listing.fundingAmount ? `${funded} · ${listing.fundingAmount}` : funded;
};

export function Facts({ listing }: { readonly listing: Listing }) {
  const facts: ReadonlyArray<readonly [string, string]> = [
    ["Location", listing.location],
    ["Year of study", listing.yearOfStudy],
    ["Who can apply", listing.ukOrIntl],
    ["Funded", fundedText(listing)],
    ["How often", recurringLabel(listing.recurring)],
    ["Notes", listing.notes],
  ];
  return (
    <section
      aria-label="At a glance"
      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold">At a glance</h2>
      <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_1fr]">
        {facts
          .filter(([, value]) => value !== "")
          .map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
