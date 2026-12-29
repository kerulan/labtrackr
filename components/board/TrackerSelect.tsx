import { TRACKER_STAGES, isStage } from "@/lib/board";
import type { Stage } from "@/lib/board";

type Props = {
  readonly listingTitle: string;
  readonly stage: Stage | null;
  readonly onChange: (stage: Stage | null) => void;
};

export function TrackerSelect({ listingTitle, stage, onChange }: Props) {
  return (
    <select
      aria-label={`My status for ${listingTitle}`}
      value={stage ?? ""}
      onChange={(event) => onChange(isStage(event.target.value) ? event.target.value : null)}
      className={`min-h-10 w-full rounded border border-zinc-300 bg-white px-1 py-0.5 text-base md:min-h-0 md:text-xs dark:border-zinc-600 dark:bg-zinc-900 ${
        stage === null ? "italic text-zinc-500 dark:text-zinc-400" : "font-semibold text-accent"
      }`}
    >
      <option value="">Not tracked</option>
      {TRACKER_STAGES.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
