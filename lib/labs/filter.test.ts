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

describe("topic search", () => {
  const search = (rows: ReadonlyArray<Lab>, query: string) => idsOf(filterLabs(rows, { query, field: "" }));
  const about = (id: string, researchSummary: string, overrides: Partial<Lab> = {}) =>
    makeLab({ id, piName: `Dr ${id.toUpperCase()}`, labName: "", section: "", researchSummary, ...overrides });

  it("needs every word, in any order and across different columns", () => {
    expect(search(labs, "pseudomonas bacteria")).toEqual(["b"]);
    expect(search(labs, "sensing hammersmith quorum")).toEqual(["b"]);
    expect(search(labs, "quorum beaks")).toEqual([]);
  });

  it("searches the field tags by the name shown on the page", () => {
    const rows = [about("one", "Heart rhythm"), about("two", "Tiny molecules", { fields: ["neuro"] })];
    expect(search(rows, "neuroscience")).toEqual(["two"]);
  });

  it("finds related words, listed after labs that use the word itself", () => {
    const rows = [
      about("related", "How neurons talk"),
      about("other", "Kidney disease"),
      about("adjective", "Synaptic plasticity"),
      about("literal", "How a synapse forms"),
    ];
    expect(search(rows, "synapse")).toEqual(["literal", "related", "adjective"]);
  });

  it("finds two-word related phrases", () => {
    expect(search([about("edit", "Genome editing in mosquitoes"), about("no", "Editing films")], "CRISPR")).toEqual(["edit"]);
  });

  it("treats a typed phrase as one topic, but not its separate words", () => {
    const rows = [about("crispr", "CRISPR in mosquitoes"), about("gene", "One gene")];
    expect(search(rows, "gene editing")).toEqual(["crispr"]);
    expect(search(rows, "gene")).toEqual(["gene"]);
  });

  it("does not confuse a short topic such as AI with longer words", () => {
    const rows = [about("airway", "Airway disease"), about("learning", "Machine learning for scans")];
    expect(search(rows, "AI")).toEqual(["airway", "learning"]);
    expect(search(rows, "airway")).toEqual(["airway"]);
    expect(search([about("aim", "Aiming to help")], "machine learning")).toEqual([]);
  });

  it("matches British and American spellings", () => {
    expect(search([about("uk", "Tumour growth")], "tumor")).toEqual(["uk"]);
  });

  it("ignores a plural ending, but not in words that only look plural", () => {
    expect(search([about("one", "Biofilm growth")], "biofilms")).toEqual(["one"]);
    expect(search([about("one", "Viru")], "virus")).toEqual([]);
  });

  it("still finds the plural when someone types a word ending in -ies", () => {
    expect(search([about("one", "Cell therapies"), about("two", "Cell therapy")], "therapies").toSorted()).toEqual(["one", "two"]);
  });

  it("treats hyphens, apostrophes and accents as the reader would", () => {
    const rows = [about("one", "Uses cryo-EM", { piName: "Dr Régis O'Regan-Smith" })];
    expect(search(rows, "cryo em")).toEqual(["one"]);
    expect(search(rows, "regis o’regan smith")).toEqual(["one"]);
  });

  it("puts a PI's name first, then whole words, then word beginnings", () => {
    const rows = [
      about("begins", "Heartbeats"),
      about("tag", "Vessels", { department: "Heart Institute" }),
      about("whole", "The heart"),
      about("name", "Vessels", { piName: "Dr Amy Heart" }),
    ];
    expect(search(rows, "heart")).toEqual(["name", "whole", "begins", "tag"]);
  });

  it("finds a long word inside another word, but not a short one", () => {
    const rows = [about("one", "Neuroimmunity after a transplant")];
    expect(search(rows, "immunity")).toEqual(["one"]);
    expect(search(rows, "plant")).toEqual([]);
  });

  it("ignores small joining words", () => {
    expect(search([about("one", "Evolution, beaks")], "evolution of the beaks")).toEqual(["one"]);
  });

  it("keeps the original order when labs match equally well", () => {
    expect(search([about("z", "Malaria"), about("a", "Malaria")], "malaria")).toEqual(["z", "a"]);
  });
});

describe("labFields", () => {
  it("lists each field tag once, sorted, with no blanks", () => {
    expect(labFields(labs)).toEqual(["cell-developmental", "evolution", "infection-immunity", "microbiology", "neuro"]);
  });
});
