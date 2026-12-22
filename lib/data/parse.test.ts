import { describe, expect, it } from "vitest";
import { parseLabsCsv, parseListingsCsv } from "./index";

const LISTING_HEADER =
  "id,title,organisation,type,fields,location,year_of_study,uk_or_intl,funded,funding_amount,opens,closes,expected,recurring,link,last_verified,source_type,notes";

const LISTING_HEADER_WITH_YEARS = `${LISTING_HEADER},years`;

type ListingRow = Record<string, string>;

const listingRow = (overrides: ListingRow = {}): ListingRow => ({
  id: "microsoc-vacation",
  title: "Summer Vacation Studentship",
  organisation: "Microbiology Society",
  type: "society_bursary",
  fields: "microbiology, general",
  location: "UK host lab",
  year_of_study: "Completed 2 years",
  uk_or_intl: "UK + international members",
  funded: "Y",
  funding_amount: "£2,500",
  opens: "2026-12-10",
  closes: "2027-02-10",
  expected: "",
  recurring: "Y",
  link: "https://microbiologysociety.org/grants",
  last_verified: "2026-12-04",
  source_type: "official",
  notes: "Members only",
  ...overrides,
});

const quote = (value: string) => (/[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);

const csvWith = (header: string, rows: ReadonlyArray<ListingRow>) =>
  [header, ...rows.map((row) => header.split(",").map((key) => quote(row[key] ?? "")).join(","))].join("\n");

const listingsCsv = (...rows: ReadonlyArray<ListingRow>) => csvWith(LISTING_HEADER, rows);

const listingsCsvWithYears = (...rows: ReadonlyArray<ListingRow>) => csvWith(LISTING_HEADER_WITH_YEARS, rows);

describe("parseListingsCsv", () => {
  it("turns a valid row into a listing", () => {
    const { listings, rejected } = parseListingsCsv(listingsCsv(listingRow()));
    expect(rejected).toEqual([]);
    expect(listings).toEqual([
      {
        id: "microsoc-vacation",
        title: "Summer Vacation Studentship",
        organisation: "Microbiology Society",
        type: "society_bursary",
        fields: ["microbiology", "general"],
        location: "UK host lab",
        yearOfStudy: "Completed 2 years",
        ukOrIntl: "UK + international members",
        funded: "Y",
        fundingAmount: "£2,500",
        opens: "2026-12-10",
        closes: "2027-02-10",
        expected: "",
        recurring: "Y",
        link: "https://microbiologysociety.org/grants",
        lastVerified: "2026-12-04",
        sourceType: "official",
        thirdParty: false,
        notes: "Members only",
        years: [],
        added: "",
        update: null,
      },
    ]);
  });

  describe("added and update_note", () => {
    const newsRow = (overrides: ListingRow) =>
      parseListingsCsv(csvWith(`${LISTING_HEADER_WITH_YEARS},added,update_note`, [listingRow(overrides)]));

    it("reads the day a listing was added, and a dated note about its latest change", () => {
      const { listings } = newsRow({ added: "2026-12-21", update_note: "2027-01-06: Deadline confirmed: 10 February" });
      expect(listings[0]?.added).toBe("2026-12-21");
      expect(listings[0]?.update).toEqual({ date: "2027-01-06", text: "Deadline confirmed: 10 February" });
    });

    it.each([
      { added: "", update_note: "" },
      { added: "21 December", update_note: "Deadline confirmed" },
      { added: "2026-02-30", update_note: "2026-02-30: Deadline confirmed" },
      { added: "soon", update_note: "2027-01-06:   " },
    ])("ignores $added / $update_note but keeps the listing on the site", (overrides) => {
      const { listings, rejected } = newsRow(overrides);
      expect(rejected).toEqual([]);
      expect(listings[0]).toMatchObject({ added: "", update: null });
    });
  });

  describe("years", () => {
    it("reads a comma-separated list of years of study", () => {
      const { listings, rejected } = parseListingsCsv(listingsCsvWithYears(listingRow({ years: "2,3" })));
      expect(rejected).toEqual([]);
      expect(listings[0]?.years).toEqual([2, 3]);
    });

    it("tolerates spaces, repeats and order, and keeps the years sorted and unique", () => {
      const { listings } = parseListingsCsv(listingsCsvWithYears(listingRow({ years: " 3, 1 ,3" })));
      expect(listings[0]?.years).toEqual([1, 3]);
    });

    it("treats a blank cell as not stated", () => {
      const { listings, rejected } = parseListingsCsv(listingsCsvWithYears(listingRow({ years: "" })));
      expect(rejected).toEqual([]);
      expect(listings[0]?.years).toEqual([]);
    });

    it("treats a missing column as not stated instead of rejecting the row", () => {
      const { listings, rejected } = parseListingsCsv(listingsCsv(listingRow()));
      expect(rejected).toEqual([]);
      expect(listings[0]?.years).toEqual([]);
    });

    it.each([["4"], ["0"], ["first"], ["1,x"], ["1;2"], ["1.5"]])("rejects %j, saying the years column is wrong", (years) => {
      const { listings, rejected } = parseListingsCsv(listingsCsvWithYears(listingRow({ id: "bad-years", years })));
      expect(listings).toEqual([]);
      expect(rejected).toEqual([{ id: "bad-years", columns: ["years"] }]);
    });
  });

  it("flags listings that come from a third-party source", () => {
    const { listings } = parseListingsCsv(listingsCsv(listingRow({ source_type: "third-party (advert on TargetJobs)" })));
    expect(listings[0]?.thirdParty).toBe(true);
  });

  it("keeps funding that is neither yes nor no as written", () => {
    const { listings } = parseListingsCsv(listingsCsv(listingRow({ funded: "Varies" })));
    expect(listings[0]?.funded).toBe("Varies");
  });

  it("allows blank dates, which mean the dates are not verified yet", () => {
    const { listings } = parseListingsCsv(listingsCsv(listingRow({ opens: "", closes: "" })));
    expect(listings[0]).toMatchObject({ opens: "", closes: "" });
  });

  it("trims stray spaces that creep in when editing the Sheet", () => {
    const { listings } = parseListingsCsv(listingsCsv(listingRow({ closes: " 2027-02-10 ", type: "industry " })));
    expect(listings[0]).toMatchObject({ closes: "2027-02-10", type: "industry" });
  });

  it("skips completely empty rows at the end of the Sheet", () => {
    const { listings, rejected } = parseListingsCsv(`${listingsCsv(listingRow())}\n,,,,,,,,,,,,,,,,,\n`);
    expect(listings).toHaveLength(1);
    expect(rejected).toEqual([]);
  });

  it.each([
    ["no official link", { link: "" }, "link"],
    ["a link that is not a web address", { link: "microbiologysociety.org" }, "link"],
    ["no last verified date", { last_verified: "" }, "last_verified"],
    ["a closing date in the wrong format", { closes: "10/02/2027" }, "closes"],
    ["an impossible opening date", { opens: "2027-02-30" }, "opens"],
    ["an unknown type", { type: "charity" }, "type"],
    ["an unknown recurring value", { recurring: "maybe" }, "recurring"],
    ["no title", { title: "" }, "title"],
  ])("rejects a row with %s, saying which column is wrong", (_label, overrides, column) => {
    const { listings, rejected } = parseListingsCsv(listingsCsv(listingRow({ id: "bad-row", ...overrides })));
    expect(listings).toEqual([]);
    expect(rejected).toEqual([{ id: "bad-row", columns: [column] }]);
  });

  it("keeps the good rows when one row is bad", () => {
    const { listings, rejected } = parseListingsCsv(
      listingsCsv(listingRow({ id: "good" }), listingRow({ id: "bad", link: "" })),
    );
    expect(listings.map((listing) => listing.id)).toEqual(["good"]);
    expect(rejected.map((row) => row.id)).toEqual(["bad"]);
  });
});

const LAB_HEADER =
  "id,pi_name,lab_name,department,section,institution,fields,research_summary,lab_link,takes_undergrads,last_verified,notes";

const labsCsv = (row: Record<string, string>) =>
  [LAB_HEADER, LAB_HEADER.split(",").map((key) => quote(row[key] ?? "")).join(",")].join("\n");

const labRow = (overrides: Record<string, string> = {}) => ({
  id: "imperial-a.smith",
  pi_name: "Dr Alex Smith",
  lab_name: "Smith Lab",
  department: "Life Sciences",
  section: "Infectious Disease",
  institution: "Imperial College London",
  fields: "microbiology,infection-immunity",
  research_summary: "Bacterial persistence, antibiotic tolerance",
  lab_link: "https://www.imperial.ac.uk/people/a.smith",
  takes_undergrads: "",
  last_verified: "2026-12-04",
  notes: "",
  ...overrides,
});

describe("parseLabsCsv", () => {
  it("turns a valid row into a lab", () => {
    const { labs, rejected } = parseLabsCsv(labsCsv(labRow()));
    expect(rejected).toEqual([]);
    expect(labs).toEqual([
      {
        id: "imperial-a.smith",
        piName: "Dr Alex Smith",
        labName: "Smith Lab",
        department: "Life Sciences",
        section: "Infectious Disease",
        institution: "Imperial College London",
        fields: ["microbiology", "infection-immunity"],
        researchSummary: "Bacterial persistence, antibiotic tolerance",
        labLink: "https://www.imperial.ac.uk/people/a.smith",
        takesUndergrads: "",
        lastVerified: "2026-12-04",
        notes: "",
      },
    ]);
  });

  it("gives a lab with no field tags an empty list", () => {
    const { labs } = parseLabsCsv(labsCsv(labRow({ fields: "" })));
    expect(labs[0]?.fields).toEqual([]);
  });

  it("rejects a lab with no public page link", () => {
    const { labs, rejected } = parseLabsCsv(labsCsv(labRow({ lab_link: "" })));
    expect(labs).toEqual([]);
    expect(rejected).toEqual([{ id: "imperial-a.smith", columns: ["lab_link"] }]);
  });
});
