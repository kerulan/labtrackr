import { fieldLabel } from "@/lib/board";
import type { Lab } from "@/lib/data";
import { matchScore, searchWords } from "@/lib/search";
import type { Place } from "@/lib/search";

export type LabFilters = {
  readonly query: string;
  readonly field: string;
};

const matchesField = (lab: Lab, field: string): boolean => field === "" || lab.fields.includes(field);

const placesIn = (lab: Lab): ReadonlyArray<Place> => [
  { text: lab.piName, wholeWord: 20, wordStart: 16 },
  { text: lab.labName, wholeWord: 12, wordStart: 10 },
  { text: lab.researchSummary, wholeWord: 9, wordStart: 7 },
  { text: lab.fields.map(fieldLabel).join(" "), wholeWord: 4, wordStart: 4 },
  { text: `${lab.department} ${lab.section}`, wholeWord: 3, wordStart: 3 },
];

const topicOf = (lab: Lab): string => `${lab.labName} ${lab.researchSummary}`;

/** Labs matching the field and every search word, best matches first. With no search words, keeps the given order. */
export const filterLabs = (labs: ReadonlyArray<Lab>, filters: LabFilters): ReadonlyArray<Lab> => {
  const inField = labs.filter((lab) => matchesField(lab, filters.field));
  const words = searchWords(filters.query);
  if (words.length === 0) return inField;
  const matches = inField
    .map((lab) => ({ lab, score: matchScore({ places: placesIn(lab), topic: topicOf(lab), words }) }))
    .filter(({ score }) => score > 0);
  return [...matches]
    .sort((first, second) => second.score - first.score)
    .map(({ lab }) => lab);
};

export const labFields = (labs: ReadonlyArray<Lab>): ReadonlyArray<string> =>
  [...new Set(labs.flatMap((lab) => lab.fields))].filter((field) => field !== "").sort();
