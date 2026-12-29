import { useId } from "react";
import { SORT_CHOICES, sortFromValue, valueOfSort } from "@/lib/board";
import type { Sort } from "@/lib/board";

type Props = {
  readonly sort: Sort;
  readonly onChange: (sort: Sort) => void;
};

/** Phones only: rows are stacked there, so there are no column headings to click. */
export function SortMenu({ sort, onChange }: Props) {
  const id = useId();
  return (
    <div className="flex items-center gap-2 md:hidden">
      <label htmlFor={id} className="shrink-0 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
        Sort by
      </label>
      <select
        id={id}
        value={valueOfSort(sort)}
        onChange={(event) => onChange(sortFromValue(event.target.value))}
        className="min-h-10 min-w-0 flex-1 rounded border border-zinc-300 bg-white px-2 text-base dark:border-zinc-600 dark:bg-zinc-900"
      >
        <option value="">Status</option>
        {SORT_CHOICES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
