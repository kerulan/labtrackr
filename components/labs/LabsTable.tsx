"use client";

import { useState } from "react";
import { fieldLabel } from "@/lib/board";
import type { Lab } from "@/lib/data";
import { filterLabs, labFields } from "@/lib/labs";
import { entryFor } from "@/lib/shortlist";
import { LabRow } from "./LabRow";
import { useShortlist } from "./use-shortlist";

type Props = {
  readonly labs: ReadonlyArray<Lab>;
};

const headCell = "px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide";
const COLUMN_COUNT = 6;

export function LabsTable({ labs }: Props) {
  const [query, setQuery] = useState("");
  const [field, setField] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const { shortlist, update, saveFailed } = useShortlist();
  const isSaved = (lab: Lab): boolean => entryFor(shortlist, lab.id) !== null;
  const savedCount = labs.filter(isSaved).length;
  const visible = filterLabs(savedOnly ? labs.filter(isSaved) : labs, { query, field });
  const emptyText =
    savedOnly && savedCount === 0
      ? "Your shortlist is empty. Pick a stage in a PI's My list menu to save a PI."
      : "No labs match these filters. Try fewer words, or a broader topic.";
  const isSearching = query.trim() !== "";
  const countText = `Showing ${visible.length} of ${labs.length}${isSearching && visible.length > 1 ? ", best matches first" : ""}`;
  const fields = labFields(labs);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3 text-sm">
        <label className="flex w-full flex-col gap-1 md:w-auto">
          <span className="font-medium">Search labs</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Topic, PI or department"
            className="min-h-10 w-full rounded border border-zinc-300 bg-white px-2 py-1 text-base md:min-h-0 md:w-72 md:text-sm text-zinc-900 dark:border-zinc-700"
          />
        </label>
        <label className="flex w-full flex-col gap-1 md:w-auto">
          <span className="font-medium">Field</span>
          <select
            value={field}
            onChange={(event) => setField(event.target.value)}
            className="min-h-10 rounded border border-zinc-300 bg-white px-2 py-1 text-base text-zinc-900 md:min-h-0 md:text-sm dark:border-zinc-700"
          >
            <option value="">All fields</option>
            {fields.map((tag) => (
              <option key={tag} value={tag}>
                {fieldLabel(tag)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 pb-1">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(event) => setSavedOnly(event.target.checked)}
            className="size-4 accent-accent"
          />
          <span>{`My shortlist only (${savedCount})`}</span>
        </label>
        <p className="pb-1 text-zinc-600 dark:text-zinc-400" aria-live="polite">
          {countText}
        </p>
      </div>
      {isSearching ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Also finds closely related words, so &quot;synapse&quot; finds &quot;neuron&quot; too. Summaries are one line long: check
          the lab page.
        </p>
      ) : null}
      {saveFailed ? (
        <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
          Couldn&apos;t save your shortlist in this browser (storage is blocked or full).
        </p>
      ) : null}
      {/* Before the list, because stacked on a phone it is so long that nobody would reach these. Laptops show them below. */}
      <div className="flex flex-col gap-1 text-sm text-zinc-600 md:order-1 dark:text-zinc-400">
        <p>Your shortlist and notes are saved in this browser only. They are never sent to LabTrackr and don&apos;t move to other devices.</p>
        <p>&quot;Papers&quot; searches PubMed by name, so it may include people with the same name.</p>
      </div>
      <div
        role="region"
        aria-label="Labs table"
        tabIndex={0}
        className="relative overflow-x-auto rounded border border-zinc-300 dark:border-zinc-700"
      >
        <table role="table" className="block w-full table-fixed border-collapse text-[13px] md:table md:min-w-[60rem]">
          <colgroup className="hidden md:table-column-group">
            <col className="w-[13rem]" />
            <col className="w-[13rem]" />
            <col className="w-[15rem]" />
            <col className="w-[10rem]" />
            <col />
            <col className="w-[6rem]" />
          </colgroup>
          <caption className="sr-only">Imperial research labs</caption>
          <thead role="rowgroup" className="hidden bg-zinc-900 text-white md:table-header-group dark:bg-black">
            <tr role="row">
              <th scope="col" role="columnheader" className={headCell}>
                PI
              </th>
              <th scope="col" role="columnheader" className={headCell}>
                My list
              </th>
              <th scope="col" role="columnheader" className={headCell}>
                Department / section
              </th>
              <th scope="col" role="columnheader" className={headCell}>
                Fields
              </th>
              <th scope="col" role="columnheader" className={headCell}>
                Research
              </th>
              <th scope="col" role="columnheader" className={headCell}>
                Links
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="block md:table-row-group">
            {visible.length === 0 ? (
              <tr role="row" className="block md:table-row">
                <td role="cell" colSpan={COLUMN_COUNT} className="block px-3 py-6 text-center text-zinc-600 md:table-cell dark:text-zinc-400">
                  {emptyText}
                </td>
              </tr>
            ) : (
              visible.map((lab) => (
                <LabRow key={lab.id} lab={lab} entry={entryFor(shortlist, lab.id)} update={update} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
