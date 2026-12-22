"use client";

import { useState } from "react";
import { fieldLabel, shortFieldLabel } from "@/lib/board";
import type { Lab } from "@/lib/data";
import { filterLabs, labFields } from "@/lib/labs";

type Props = {
  readonly labs: ReadonlyArray<Lab>;
};

const headCell = "px-2 py-1.5 text-left text-xs font-semibold uppercase tracking-wide";
const cell = "px-2 py-1 align-middle text-left";
const COLUMN_COUNT = 6;

export function LabsTable({ labs }: Props) {
  const [query, setQuery] = useState("");
  const [field, setField] = useState("");
  const visible = filterLabs(labs, { query, field });
  const isSearching = query.trim() !== "";
  const countText = `Showing ${visible.length} of ${labs.length}${isSearching && visible.length > 1 ? ", best matches first" : ""}`;
  const fields = labFields(labs);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="font-medium">Search labs</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Topic, PI or department"
            className="w-72 rounded border border-zinc-300 bg-white px-2 py-1 text-zinc-900 dark:border-zinc-700"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium">Field</span>
          <select
            value={field}
            onChange={(event) => setField(event.target.value)}
            className="rounded border border-zinc-300 bg-white px-2 py-1 text-zinc-900 dark:border-zinc-700"
          >
            <option value="">All fields</option>
            {fields.map((tag) => (
              <option key={tag} value={tag}>
                {fieldLabel(tag)}
              </option>
            ))}
          </select>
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
      <div
        role="region"
        aria-label="Labs table"
        tabIndex={0}
        className="overflow-x-auto rounded border border-zinc-300 dark:border-zinc-700"
      >
        <table className="w-full min-w-[60rem] table-fixed border-collapse text-[13px]">
          <colgroup>
            <col className="w-[12rem]" />
            <col className="w-[14rem]" />
            <col className="w-[15rem]" />
            <col className="w-[10rem]" />
            <col />
            <col className="w-[6rem]" />
          </colgroup>
          <caption className="sr-only">Imperial research labs</caption>
          <thead className="bg-zinc-900 text-white dark:bg-black">
            <tr>
              <th scope="col" className={headCell}>
                PI
              </th>
              <th scope="col" className={headCell}>
                Lab
              </th>
              <th scope="col" className={headCell}>
                Department / section
              </th>
              <th scope="col" className={headCell}>
                Fields
              </th>
              <th scope="col" className={headCell}>
                Research
              </th>
              <th scope="col" className={headCell}>
                Page
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={COLUMN_COUNT} className="px-3 py-6 text-center text-zinc-600 dark:text-zinc-400">
                  No labs match these filters. Try fewer words, or a broader topic.
                </td>
              </tr>
            ) : (
              visible.map((lab) => {
                const fieldsText = lab.fields.map(shortFieldLabel).join(", ");
                const place = [lab.department, lab.section].filter((part) => part !== "").join(" / ");
                return (
                  <tr
                    key={lab.id}
                    className="border-t border-zinc-200 odd:bg-white even:bg-zinc-50 dark:border-zinc-800 dark:odd:bg-zinc-950 dark:even:bg-zinc-900"
                  >
                    <td className={`${cell} font-medium`}>
                      <div className="line-clamp-2 leading-tight">{lab.piName}</div>
                    </td>
                    <td className={cell}>
                      <div className="line-clamp-2 leading-tight">{lab.labName === "" ? "—" : lab.labName}</div>
                    </td>
                    <td className={cell}>
                      <div className="line-clamp-2 leading-tight" title={place}>
                        {place}
                      </div>
                    </td>
                    <td className={cell}>
                      <span className="block truncate" title={fieldsText}>
                        {fieldsText}
                      </span>
                    </td>
                    <td className={cell}>
                      <div className="line-clamp-2 leading-tight" title={lab.researchSummary}>
                        {lab.researchSummary}
                      </div>
                    </td>
                    <td className={cell}>
                      <a
                        href={lab.labLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded font-medium text-accent underline-offset-2 hover:underline"
                      >
                        Lab page
                      </a>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
