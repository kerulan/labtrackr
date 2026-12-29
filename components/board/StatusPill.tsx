import { statusLabel } from "@/lib/board";
import type { Status, StatusKind } from "@/lib/status";

const PILL_STYLES: Readonly<Record<StatusKind, { readonly pill: string; readonly dot: string }>> = {
  "closing-soon": {
    pill: "border-amber-300 bg-amber-100 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100",
    dot: "bg-amber-600 dark:bg-amber-400",
  },
  open: {
    pill: "border-green-300 bg-green-100 text-green-950 dark:border-green-700 dark:bg-green-950 dark:text-green-100",
    dot: "bg-green-600 dark:bg-green-400",
  },
  "opening-soon": {
    pill: "border-blue-300 bg-blue-100 text-blue-950 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-100",
    dot: "bg-blue-600 dark:bg-blue-400",
  },
  upcoming: {
    pill: "border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100",
    dot: "bg-slate-500 dark:bg-slate-400",
  },
  expected: {
    pill: "border-purple-500 bg-transparent text-purple-900 dark:border-purple-400 dark:text-purple-200",
    dot: "bg-purple-600 dark:bg-purple-300",
  },
  rolling: {
    pill: "border-teal-300 bg-teal-100 text-teal-950 dark:border-teal-700 dark:bg-teal-950 dark:text-teal-100",
    dot: "bg-teal-600 dark:bg-teal-400",
  },
  tbc: {
    pill: "border-zinc-400 bg-transparent text-zinc-700 dark:border-zinc-500 dark:text-zinc-300",
    dot: "bg-zinc-500 dark:bg-zinc-400",
  },
  closed: {
    pill: "border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400",
    dot: "bg-zinc-400 dark:bg-zinc-500",
  },
};

const fullText = (status: Status): string =>
  status.kind === "rolling" && status.text ? status.text : statusLabel(status);

export function StatusPill({ status }: { readonly status: Status }) {
  const styles = PILL_STYLES[status.kind];
  const isQuote = status.kind === "expected";
  return (
    <span
      title={fullText(status)}
      className={`inline-flex max-w-full items-center gap-1.5 border px-2 py-0.5 text-xs font-medium ${isQuote ? "rounded-xl text-left leading-tight" : "rounded-full"} ${styles.pill}`}
    >
      <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${styles.dot}`} />
      <span className={isQuote ? "min-w-0 break-words" : "truncate"}>{statusLabel(status)}</span>
    </span>
  );
}
