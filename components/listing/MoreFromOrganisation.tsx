import Link from "next/link";
import { typeLabel } from "@/lib/board";
import type { Listing } from "@/lib/data";

export function MoreFromOrganisation(props: {
  readonly organisation: string;
  readonly others: ReadonlyArray<Listing>;
}) {
  const { organisation, others } = props;
  if (others.length === 0) return null;
  return (
    <section
      aria-label={`More from ${organisation}`}
      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-lg font-semibold">More from {organisation}</h2>
      <ul className="mt-3 divide-y divide-zinc-200 dark:divide-zinc-800">
        {others.map((other) => (
          <li key={other.id} className="py-2">
            <Link
              href={`/listing/${other.id}`}
              prefetch={false}
              className="rounded font-medium text-accent underline-offset-2 hover:underline"
            >
              {other.title}
            </Link>
            <span className="block text-sm text-zinc-600 dark:text-zinc-400">{typeLabel(other.type)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
