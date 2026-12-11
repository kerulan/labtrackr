import Link from "next/link";
import { fieldLabel, typeLabel } from "@/lib/board";
import type { Listing } from "@/lib/data";

export function ListingHeader({ listing }: { readonly listing: Listing }) {
  return (
    <header>
      <nav aria-label="Breadcrumb" className="text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/" className="rounded text-accent underline-offset-2 hover:underline">
          Board
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{listing.organisation}</span>
      </nav>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{listing.title}</h1>
      <p className="mt-1 text-lg text-zinc-700 dark:text-zinc-300">{listing.organisation}</p>
      <ul className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <li className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium dark:bg-zinc-800">{typeLabel(listing.type)}</li>
        {listing.fields.map((field) => (
          <li
            key={field}
            className="rounded-full border border-zinc-300 px-2.5 py-0.5 text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"
          >
            {fieldLabel(field)}
          </li>
        ))}
        {listing.thirdParty ? (
          <li
            title="This listing comes from a third-party source, not the organisation's own page"
            className="rounded border border-zinc-400 px-1.5 py-0.5 text-xs text-zinc-700 dark:border-zinc-500 dark:text-zinc-300"
          >
            third-party source
          </li>
        ) : null}
      </ul>
    </header>
  );
}
