"use client";

import { useEffect, useRef, useState } from "react";
import { encodeTracker } from "@/lib/board";
import type { Tracker } from "@/lib/board";

const COPIED_FOR_MS = 5000;

const linkFor = (tracker: Tracker): string => `${window.location.origin}/#t=${encodeTracker(tracker)}`;

/** True when the clipboard took the link; otherwise shows the link in a prompt and returns false. */
const copy = async (link: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch {
    window.prompt("Copy this link, then open it on your other device:", link);
    return false;
  }
};

type Props = {
  readonly tracker: Tracker;
};

export function CopyTrackerLink({ tracker }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, []);
  if (Object.keys(tracker).length === 0) return null;
  const onClick = () => {
    void copy(linkFor(tracker)).then((ok) => {
      if (!ok || !mounted.current) return;
      setCopied(true);
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), COPIED_FOR_MS);
    });
  };
  return (
    <div className="flex flex-col items-start gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
      <button type="button" onClick={onClick} className="rounded font-medium text-accent underline underline-offset-2">
        Copy link to move your tracker to another device
      </button>
      <span>The link carries your statuses only; checklists stay in this browser.</span>
      <span role="status">{copied ? "Link copied — open it on your other device." : ""}</span>
    </div>
  );
}
