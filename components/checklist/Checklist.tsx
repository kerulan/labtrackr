"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { MAX_STEPS, MAX_STEP_LENGTH, addStep, progressOf, removeStep, stepsFor, toggleStep } from "@/lib/checklist";
import type { ChecklistListing } from "@/lib/checklist";
import { useChecklists } from "./use-checklists";

export function Checklist({ listing }: { readonly listing: ChecklistListing }) {
  const { checklists, update, saveFailed } = useChecklists();
  const [draft, setDraft] = useState("");
  const addBox = useRef<HTMLInputElement>(null);
  const steps = stepsFor(checklists, listing);
  const progress = progressOf(steps);
  const isFull = steps.length >= MAX_STEPS;
  const onAdd = (event: FormEvent) => {
    event.preventDefault();
    update((current) => addStep(current, listing, draft));
    setDraft("");
  };
  const onRemove = (stepId: string) => {
    update((current) => removeStep(current, listing, stepId));
    addBox.current?.focus();
  };
  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold">Checklist</h3>
        <p role="status" className="text-sm tabular-nums text-zinc-600 dark:text-zinc-400">
          {`${progress.done} of ${progress.total} done`}
        </p>
      </div>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        These are suggested steps. Check the official page for what you actually need.
      </p>
      <ul className="mt-2 divide-y divide-zinc-200 dark:divide-zinc-800">
        {steps.map((step) => (
          <li key={step.id} className="flex items-center gap-2">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
              <input
                type="checkbox"
                checked={step.done}
                onChange={() => update((current) => toggleStep(current, listing, step.id))}
                className="size-4 shrink-0 accent-accent"
              />
              <span className={`min-w-0 break-words ${step.done ? "text-zinc-500 line-through dark:text-zinc-400" : ""}`}>
                {step.label}
              </span>
            </label>
            <button
              type="button"
              aria-label={`Remove step: ${step.label}`}
              onClick={() => onRemove(step.id)}
              className="size-9 shrink-0 rounded text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <span aria-hidden="true">×</span>
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={onAdd} className="mt-3 flex gap-2">
        <input
          ref={addBox}
          aria-label="Add your own step"
          placeholder={isFull ? `That's the limit of ${MAX_STEPS} steps` : "Add your own step"}
          value={draft}
          maxLength={MAX_STEP_LENGTH}
          disabled={isFull}
          onChange={(event) => setDraft(event.target.value)}
          className="min-w-0 flex-1 rounded border border-zinc-300 bg-white px-2 py-1.5 text-base sm:text-sm dark:border-zinc-600 dark:bg-zinc-950"
        />
        <button
          type="submit"
          disabled={isFull}
          className="rounded border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
        >
          Add
        </button>
      </form>
      {saveFailed ? (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700 dark:text-red-400">
          Couldn&apos;t save your checklist in this browser (storage is blocked or full).
        </p>
      ) : null}
    </div>
  );
}
