import type { Metadata } from "next";
import { LabsTable } from "@/components/labs";
import { loadLabs } from "@/lib/data";
import { pagePreview } from "@/lib/preview";

const TITLE = "Labs · labtrackr";

export const metadata: Metadata = {
  title: TITLE,
  ...pagePreview({
    title: TITLE,
    description:
      "Imperial College London PIs and what their labs research, for students looking for a summer project or UROP.",
    path: "/labs",
  }),
};

export default async function LabsPage() {
  const { labs } = await loadLabs();
  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6">
      <h1 className="text-2xl font-semibold tracking-tight">Labs</h1>
      <p className="mb-5 mt-1 text-zinc-600 dark:text-zinc-400">
        Research groups at Imperial that list public information. Contact details are not shown here: use the lab&apos;s
        official page.
      </p>
      <LabsTable labs={labs} />
    </main>
  );
}
