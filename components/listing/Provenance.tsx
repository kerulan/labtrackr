import { formatShortDate, sourceLabel } from "@/lib/board";
import type { Listing } from "@/lib/data";

const CORRECTION_FORM =
  "https://docs.google.com/forms/d/e/1FAIpQLSfn7bJqT9NQ9PAkHqOOFAgUXDjRPc47stEAvpowjOprcxcPyg/viewform";

export function Provenance({ listing }: { readonly listing: Listing }) {
  return (
    <footer className="border-t border-zinc-200 pt-4 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
      <p>
        Last verified {formatShortDate(listing.lastVerified)} · Source: {sourceLabel(listing)}
      </p>
      <p className="mt-1">
        Spotted a mistake?{" "}
        <a
          href={CORRECTION_FORM}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded text-accent underline underline-offset-2"
        >
          Suggest a correction
        </a>
      </p>
    </footer>
  );
}
