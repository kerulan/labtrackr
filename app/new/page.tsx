import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { NewsList } from "@/components/news";
import { loadListings } from "@/lib/data";
import { pagePreview } from "@/lib/preview";
import { todayInLondon } from "@/lib/status";

const TITLE = "What's new · LabTrackr";

export const metadata: Metadata = {
  title: TITLE,
  ...pagePreview({
    title: TITLE,
    description: "Science internships and bursaries that opened, were added or were updated in the last 30 days.",
    path: "/new",
  }),
};

async function LiveNews() {
  const { listings } = await loadListings();
  await connection();
  return <NewsList listings={listings} today={todayInLondon(new Date())} />;
}

export default function NewPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">What&apos;s new</h1>
      <p className="mb-5 mt-1 text-zinc-600 dark:text-zinc-400">
        Schemes that opened, were added or were updated in the last 30 days.
      </p>
      <Suspense fallback={<p className="text-zinc-600 dark:text-zinc-400">Loading the latest changes…</p>}>
        <LiveNews />
      </Suspense>
    </main>
  );
}
