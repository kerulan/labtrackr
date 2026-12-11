"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

const INTERNAL_LINKS: ReadonlyArray<{ readonly href: string; readonly label: string }> = [
  { href: "/", label: "Board" },
  { href: "/labs", label: "Labs" },
];

const linkClass = (isCurrent: boolean): string =>
  `rounded text-zinc-700 hover:text-zinc-950 hover:underline underline-offset-2 ${
    isCurrent ? "font-semibold text-zinc-950 underline" : ""
  }`;

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        {INTERNAL_LINKS.map((link) => {
          const isCurrent = pathname === link.href;
          return (
            <li key={link.href}>
              <Link href={link.href} aria-current={isCurrent ? "page" : undefined} className={linkClass(isCurrent)}>
                {link.label}
              </Link>
            </li>
          );
        })}
        <li>
          <a
            href={SITE.suggestUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass(false)}
          >
            Suggest a listing
          </a>
        </li>
      </ul>
    </nav>
  );
}
