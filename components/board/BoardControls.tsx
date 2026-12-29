import { useId } from "react";
import {
  LISTING_TYPE_ORDER,
  STATUS_KINDS,
  STUDY_YEAR_CHOICES,
  fieldLabel,
  isListingType,
  isStatusKind,
  statusFilterLabel,
  typeLabel,
  yearFromValue,
  yearLabel,
} from "@/lib/board";
import type { Filters } from "@/lib/board";

type Props = {
  readonly filters: Filters;
  readonly fieldOptions: ReadonlyArray<string>;
  readonly onChange: (filters: Filters) => void;
};

const labelClass = "text-xs font-semibold text-zinc-700 dark:text-zinc-300";
const controlClass =
  "min-h-10 w-full rounded border border-zinc-300 bg-white px-2 py-1.5 text-base md:min-h-0 md:w-auto md:text-sm dark:border-zinc-600 dark:bg-zinc-900";
const checkClass = "size-4 accent-[var(--accent)]";

export function BoardControls({ filters, fieldOptions, onChange }: Props) {
  const id = useId();
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-3 md:flex md:flex-wrap md:items-end md:gap-x-4">
      <div className="col-span-2 flex min-w-48 flex-1 flex-col gap-1">
        <label htmlFor={`${id}-search`} className={labelClass}>
          Search
        </label>
        <input
          id={`${id}-search`}
          type="search"
          value={filters.search}
          placeholder="Title, field, place…"
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          className={controlClass}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor={`${id}-field`} className={labelClass}>
          Field
        </label>
        <select
          id={`${id}-field`}
          value={filters.field}
          onChange={(event) => onChange({ ...filters, field: event.target.value })}
          className={controlClass}
        >
          <option value="">All fields</option>
          {fieldOptions.map((field) => (
            <option key={field} value={field}>
              {fieldLabel(field)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor={`${id}-type`} className={labelClass}>
          Type
        </label>
        <select
          id={`${id}-type`}
          value={filters.type}
          onChange={(event) =>
            onChange({ ...filters, type: isListingType(event.target.value) ? event.target.value : "" })
          }
          className={controlClass}
        >
          <option value="">All types</option>
          {LISTING_TYPE_ORDER.map((type) => (
            <option key={type} value={type}>
              {typeLabel(type)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor={`${id}-status`} className={labelClass}>
          Status
        </label>
        <select
          id={`${id}-status`}
          value={filters.statusKind}
          onChange={(event) =>
            onChange({ ...filters, statusKind: isStatusKind(event.target.value) ? event.target.value : "" })
          }
          className={controlClass}
        >
          <option value="">All statuses</option>
          {STATUS_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {statusFilterLabel(kind)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <label htmlFor={`${id}-year`} className={labelClass}>
          Your year
        </label>
        <select
          id={`${id}-year`}
          value={filters.year === null ? "" : String(filters.year)}
          onChange={(event) => onChange({ ...filters, year: yearFromValue(event.target.value) })}
          className={controlClass}
        >
          <option value="">Any year</option>
          {STUDY_YEAR_CHOICES.map((year) => (
            <option key={year} value={String(year)}>
              {yearLabel(year)}
            </option>
          ))}
        </select>
      </div>
      <label className="flex min-h-10 items-center gap-2 text-sm md:min-h-0 md:pb-2">
        <input
          type="checkbox"
          checked={filters.fundedOnly}
          onChange={(event) => onChange({ ...filters, fundedOnly: event.target.checked })}
          className={checkClass}
        />
        Funded only
      </label>
      <label className="flex min-h-10 items-center gap-2 text-sm md:min-h-0 md:pb-2">
        <input
          type="checkbox"
          checked={filters.trackedOnly}
          onChange={(event) => onChange({ ...filters, trackedOnly: event.target.checked })}
          className={checkClass}
        />
        My tracker only
      </label>
    </div>
  );
}
