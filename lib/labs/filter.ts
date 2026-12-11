import type { Lab } from "@/lib/data";

export type LabFilters = {
  readonly query: string;
  readonly field: string;
};

const SEARCHABLE = (lab: Lab): ReadonlyArray<string> => [
  lab.piName,
  lab.labName,
  lab.researchSummary,
  lab.department,
  lab.section,
];

const matchesQuery = (lab: Lab, query: string): boolean =>
  query === "" || SEARCHABLE(lab).some((text) => text.toLowerCase().includes(query));

const matchesField = (lab: Lab, field: string): boolean => field === "" || lab.fields.includes(field);

export const filterLabs = (labs: ReadonlyArray<Lab>, filters: LabFilters): ReadonlyArray<Lab> => {
  const query = filters.query.trim().toLowerCase();
  return labs.filter((lab) => matchesQuery(lab, query) && matchesField(lab, filters.field));
};

export const labFields = (labs: ReadonlyArray<Lab>): ReadonlyArray<string> =>
  [...new Set(labs.flatMap((lab) => lab.fields))].filter((field) => field !== "").sort();
