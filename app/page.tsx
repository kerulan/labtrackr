import { loadLabs, loadListings } from "@/lib/data";

export default async function Home() {
  const [{ listings, source }, { labs }] = await Promise.all([loadListings(), loadLabs()]);
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">labtrackr</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        {listings.length} opportunities and {labs.length} labs loaded from the {source === "sheet" ? "Google Sheet" : "offline copy"}. The board is being built.
      </p>
    </main>
  );
}
