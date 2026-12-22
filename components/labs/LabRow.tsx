import { memo } from "react";
import { shortFieldLabel } from "@/lib/board";
import type { Lab } from "@/lib/data";
import { recentPapersLink } from "@/lib/labs";
import { setNote, setShortlistStage } from "@/lib/shortlist";
import type { Shortlist, ShortlistEntry } from "@/lib/shortlist";
import { ShortlistCell } from "./ShortlistCell";

const cell = "px-2 py-1 align-middle text-left";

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
      className="border-t border-zinc-200 odd:bg-white even:bg-zinc-50 dark:border-zinc-800 dark:odd:bg-zinc-950 dark:even:bg-zinc-900"
    >
      <td className={`${cell} font-medium`}>
        <div className="line-clamp-2 leading-tight">{lab.piName}</div>
        {lab.labName === "" ? null : (
          <div className="truncate text-xs font-normal text-zinc-600 dark:text-zinc-400">{lab.labName}</div>
        )}
      </td>
      <td className={cell}>
        <ShortlistCell
          piName={lab.piName}
          entry={entry}
          onStage={(stage) => update((current) => setShortlistStage(current, lab.id, stage))}
          onNote={(note) => update((current) => setNote(current, lab.id, note))}
        />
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
        <a
          href={recentPapersLink(lab.piName)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Recent papers by ${lab.piName} (PubMed search by name)`}
          className="block w-fit rounded font-medium text-accent underline-offset-2 hover:underline"
        >
          Papers
        </a>
      </td>
    </tr>
  );
});
