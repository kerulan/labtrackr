import { describe, expect, it } from "vitest";
import type { Lab } from "@/lib/data";
import { filterLabs, labFields } from "./filter";

const makeLab = (overrides: Partial<Lab>): Lab => ({
  id: "imperial-x",
  piName: "Dr Jane Example",
  labName: "Example Lab",
  department: "Life Sciences",
  section: "South Kensington",
  institution: "Imperial College London",
  fields: [],
  researchSummary: "Studies things",
  labLink: "https://profiles.imperial.ac.uk/example",
  takesUndergrads: "",
  lastVerified: "2026-12-04",
  notes: "",
  ...overrides,
});

const ALL_FILTERS = { query: "", field: "" };

const labs = [
  makeLab({
    id: "a",
    piName: "Dr Arkhat Abzhanov",
    labName: "Abzhanov Lab",
    department: "Life Sciences",
    section: "Silwood Park (Ascot)",
    researchSummary: "Evolution and developmental genetics of beaks",
    fields: ["cell-developmental", "evolution"],
  }),
  makeLab({
    id: "b",
    piName: "Prof Sam Bacteria",
    labName: "Microbial Signalling Group",
    department: "Infection Medicine",
    section: "Hammersmith",
    researchSummary: "Quorum sensing in pathogenic Pseudomonas",
    fields: ["microbiology", "infection-immunity"],
  }),
  makeLab({
    id: "c",
    piName: "Dr Ines Neuron",
    labName: "",
    department: "Brain Sciences",
    section: "White City",
    researchSummary: "Circuits for motor control and neurotechnology",
    fields: ["neuro"],
  }),
];

const idsOf = (rows: ReadonlyArray<Lab>) => rows.map((lab) => lab.id);

describe("filterLabs", () => {
  it("returns every lab in source order when the query is empty", () => {
    expect(idsOf(filterLabs(labs, ALL_FILTERS))).toEqual(["a", "b", "c"]);
  });

  it("treats a query made only of spaces as empty", () => {
    expect(idsOf(filterLabs(labs, { query: "   ", field: "" }))).toEqual(["a", "b", "c"]);
  });

  it("matches the PI name, ignoring case", () => {
    expect(idsOf(filterLabs(labs, { query: "SAM BACTERIA", field: "" }))).toEqual(["b"]);
  });

  it("matches the lab name", () => {
    expect(idsOf(filterLabs(labs, { query: "signalling", field: "" }))).toEqual(["b"]);
  });

  it("matches the research summary", () => {
    expect(idsOf(filterLabs(labs, { query: "neurotechnology", field: "" }))).toEqual(["c"]);
  });

  it("matches the department", () => {
    expect(idsOf(filterLabs(labs, { query: "brain", field: "" }))).toEqual(["c"]);
  });

  it("matches the section", () => {
    expect(idsOf(filterLabs(labs, { query: "silwood", field: "" }))).toEqual(["a"]);
  });

  it("keeps only labs tagged with the chosen field", () => {
    expect(idsOf(filterLabs(labs, { query: "", field: "microbiology" }))).toEqual(["b"]);
  });

  it("applies the search and the field together", () => {
    expect(idsOf(filterLabs(labs, { query: "genetics", field: "microbiology" }))).toEqual([]);
    expect(idsOf(filterLabs(labs, { query: "genetics", field: "cell-developmental" }))).toEqual(["a"]);
  });

  it("returns nothing when no lab matches", () => {
    expect(filterLabs(labs, { query: "zebrafish", field: "" })).toEqual([]);
  });

  it("does not change the list it was given", () => {
    const before = idsOf(labs);
    filterLabs(labs, { query: "dr", field: "neuro" });
    expect(idsOf(labs)).toEqual(before);
  });
});

describe("labFields", () => {
  it("lists each field tag once, sorted, with no blanks", () => {
    expect(labFields(labs)).toEqual(["cell-developmental", "evolution", "infection-immunity", "microbiology", "neuro"]);
  });
});
