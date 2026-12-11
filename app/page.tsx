import { Suspense } from "react";
import { connection } from "next/server";
import { Board } from "@/components/board";
import { loadListings } from "@/lib/data";
import { todayInLondon } from "@/lib/status";

async function LiveBoard() {
  const { listings } = await loadListings();
  await connection();
  return <Board listings={listings} today={todayInLondon(new Date())} />;
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">labtrackr</h1>
      <p className="mb-5 mt-1 text-zinc-600 dark:text-zinc-400">
        Science internships, bursaries and research placements for UK biology undergraduates, with open and close
        dates checked against each listing&apos;s source page.
      </p>
      <Suspense fallback={<p className="text-zinc-600 dark:text-zinc-400">Loading opportunities…</p>}>
        <LiveBoard />
      </Suspense>
    </main>
  );
}
