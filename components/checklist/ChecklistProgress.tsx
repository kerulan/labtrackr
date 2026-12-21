import type { Progress } from "@/lib/checklist";

export function ChecklistProgress({ progress }: { readonly progress: Progress }) {
  if (progress.total === 0) return null;
  return (
    <div className="mt-0.5 text-xs leading-tight tabular-nums text-zinc-600 dark:text-zinc-400">
      <span aria-hidden="true">{`${progress.done}/${progress.total} steps`}</span>
      <span className="sr-only">{`${progress.done} of ${progress.total} steps done`}</span>
    </div>
  );
}
