import { memo } from "react";
import { shortFieldLabel } from "@/lib/board";
import type { Lab } from "@/lib/data";
import { recentPapersLink } from "@/lib/labs";
import { setNote, setShortlistStage } from "@/lib/shortlist";
import type { Shortlist, ShortlistEntry } from "@/lib/shortlist";
import { ShortlistCell } from "./ShortlistCell";

/**
 * Below `md` (phones) each row is a stacked block: name, the whole summary, department, fields, then the links with the
 * My list menu beside them. It is the same table restyled; the roles are written out because changing a table's
 * `display` can make screen readers forget it is a table.
 */
const cell = "block text-left md:table-cell md:px-2 md:py-1 md:align-middle";
const phoneFull = "col-span-2";
const linksCell = "order-5 flex items-center gap-4 self-start whitespace-nowrap text-left max-md:text-sm md:table-cell md:px-2 md:py-1 md:align-middle";

type Props = {
  readonly lab: Lab;
  readonly entry: ShortlistEntry | null;
  readonly update: (change: (current: Shortlist) => Shortlist) => void;
};

/** `memo` so typing a note redraws the saved rows only, not all of the nearly 600 labs. */
export const LabRow = memo(function LabRow({ lab, entry, update }: Props) {
  const fieldsText = lab.fields.map(shortFieldLabel).join(", ");
  const place = [lab.department, lab.section].filter((part) => part !== "").join(" / ");
  return (
    <tr
      role="row"
      className="grid grid-cols-[max-content_minmax(0,1fr)] max-md:[reading-flow:grid-order] gap-x-3 gap-y-1 border-t border-zinc-200 px-3 py-3 md:table-row md:p-0 odd:bg-white even:bg-zinc-50 dark:border-zinc-800 dark:odd:bg-zinc-950 dark:even:bg-zinc-900"
    >
      <td role="cell" className={`${cell} ${phoneFull} order-1 font-medium`}>
        <div className="leading-snug max-md:text-[15px] md:line-clamp-2 md:leading-tight">{lab.piName}</div>
        {lab.labName === "" ? null : (
          <div className="truncate text-xs font-normal text-zinc-600 dark:text-zinc-400">{lab.labName}</div>
        )}
      </td>
      <td role="cell" className={`${cell} order-6 max-md:w-full max-md:max-w-[9.5rem] max-md:justify-self-end`}>
        <ShortlistCell
          piName={lab.piName}
          entry={entry}
          onStage={(stage) => update((current) => setShortlistStage(current, lab.id, stage))}
          onNote={(note) => update((current) => setNote(current, lab.id, note))}
        />
      </td>
      <td role="cell" className={`${cell} ${phoneFull} order-3`}>
        <div className="max-md:text-xs max-md:text-zinc-600 md:line-clamp-2 md:leading-tight dark:max-md:text-zinc-400" title={place}>
          {place}
        </div>
      </td>
      <td role="cell" className={`${cell} ${phoneFull} order-4`}>
        <span
          className="block max-md:text-xs max-md:text-zinc-600 md:truncate dark:max-md:text-zinc-400"
          title={fieldsText}
        >
          {fieldsText}
        </span>
      </td>
      <td role="cell" className={`${cell} ${phoneFull} order-2`}>
        <div className="leading-snug max-md:text-sm md:line-clamp-2 md:leading-tight" title={lab.researchSummary}>
          {lab.researchSummary}
        </div>
      </td>
      <td role="cell" className={linksCell}>
        <a
          href={lab.labLink}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded py-2.5 font-medium text-accent md:py-0 underline-offset-2 hover:underline"
        >
          Lab page
        </a>
        <a
          href={recentPapersLink(lab.piName)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Recent papers by ${lab.piName} (PubMed search by name)`}
          className="block w-fit rounded py-2.5 font-medium text-accent md:py-0 underline-offset-2 hover:underline"
        >
          Papers
        </a>
      </td>
    </tr>
  );
});
