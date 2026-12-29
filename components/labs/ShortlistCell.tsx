import { MAX_NOTE_LENGTH, SHORTLIST_STAGES, isShortlistStage } from "@/lib/shortlist";
import type { ShortlistEntry, ShortlistStage } from "@/lib/shortlist";

type Props = {
  readonly piName: string;
  readonly entry: ShortlistEntry | null;
  readonly onStage: (stage: ShortlistStage | null) => void;
  readonly onNote: (note: string) => void;
};

export function ShortlistCell({ piName, entry, onStage, onNote }: Props) {
  const onChange = (value: string) => {
    if (isShortlistStage(value)) return onStage(value);
    const losesNote = entry !== null && entry.note.trim() !== "";
    if (losesNote && !window.confirm(`Remove ${piName} from your shortlist and delete your note?`)) return;
    onStage(null);
  };
  return (
    <>
      <select
        aria-label={`My list: ${piName}`}
        value={entry?.stage ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className={`min-h-10 w-full rounded border border-zinc-300 bg-white px-1 py-0.5 text-base md:min-h-0 md:text-xs dark:border-zinc-600 dark:bg-zinc-900 ${
          entry === null ? "italic text-zinc-500 dark:text-zinc-400" : "font-semibold text-accent"
        }`}
      >
        <option value="">Not saved</option>
        {SHORTLIST_STAGES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {entry === null ? null : (
        <textarea
          aria-label={`Private note: ${piName}`}
          placeholder="Private note"
          rows={2}
          maxLength={MAX_NOTE_LENGTH}
          value={entry.note}
          onChange={(event) => onNote(event.target.value)}
          className="mt-1 block w-full resize-y rounded border border-zinc-300 bg-white px-1.5 py-1 text-base leading-tight md:text-xs dark:border-zinc-600 dark:bg-zinc-900"
        />
      )}
    </>
  );
}
