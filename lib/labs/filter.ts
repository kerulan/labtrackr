import type { Lab } from "@/lib/data";
import { matchScore, searchWords } from "./search";

export type LabFilters = {
  readonly query: string;
  readonly field: string;
};

const matchesField = (lab: Lab, field: string): boolean => field === "" || lab.fields.includes(field);

/** Labs matching the field and every search word, best matches first. With no search words, keeps the given order. */
export const filterLabs = (labs: ReadonlyArray<Lab>, filters: LabFilters): ReadonlyArray<Lab> => {
  const inField = labs.filter((lab) => matchesField(lab, filters.field));
  const words = searchWords(filters.query);
  if (words.length === 0) return inField;
  const matches = inField.map((lab) => ({ lab, score: matchScore(lab, words) })).filter(({ score }) => score > 0);
  return [...matches]
    .sort((first, second) => second.score - first.score)
    .map(({ lab }) => lab);
};

export const labFields = (labs: ReadonlyArray<Lab>): ReadonlyArray<string> =>
  [...new Set(labs.flatMap((lab) => lab.fields))].filter((field) => field !== "").sort();
