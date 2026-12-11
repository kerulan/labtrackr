import Link from "next/link";
import { SiteNav } from "./SiteNav";

export function Header() {
  return (
    <header className="border-b border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="rounded text-base font-semibold tracking-tight hover:underline underline-offset-2">
          labtrackr
        </Link>
        <SiteNav />
      </div>
    </header>
  );
}
