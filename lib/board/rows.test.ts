import { describe, expect, it } from "vitest";
import type { Listing } from "@/lib/data";
import { NO_FILTERS, arrangeRows, buildRows, fieldsIn, filterRows, isBandOpen, isLastCycle, moreFromOrganisation, nextSort } from "./rows";

const TODAY = "2026-12-11";

const makeListing = (overrides: Partial<Listing> = {}): Listing => ({
  id: "x",
  title: "Summer studentship",
  organisation: "Some Society",
  type: "society_bursary",
  fields: ["general"],
  location: "London",
  yearOfStudy: "Any year",
  ukOrIntl: "UK",
  funded: "Y",
  fundingAmount: "",
  opens: "",
  closes: "",
  expected: "",
  recurring: "N",
  link: "https://example.org/",
  lastVerified: "2026-12-04",
  sourceType: "official",
  thirdParty: false,
  notes: "",
  years: [],
  added: "",
  update: null,
  ...overrides,
});

const closingSoon = makeListing({ id: "closing", title: "Zeta bursary", opens: "2026-11-01", closes: "2026-12-14" });
const openLate = makeListing({ id: "open-late", title: "Alpha scheme", organisation: "Zed Trust", opens: "2026-11-01", closes: "2027-03-01" });
const openEarly = makeListing({ id: "open-early", title: "Mid scheme", organisation: "Acme Lab", opens: "2026-11-01", closes: "2027-02-01" });
const openNoClose = makeListing({ id: "open-noclose", title: "Beta placement", opens: "2026-12-01" });
const upcoming = makeListing({ id: "upcoming", title: "Gamma award", opens: "2027-03-19" });
const expected = makeListing({ id: "expected", title: "Delta award", expected: "Reopens Spring 2027", recurring: "Y" });
const tbc = makeListing({ id: "tbc", title: "Epsilon award" });
const closed = makeListing({ id: "closed", title: "Eta award", opens: "2026-09-01", closes: "2026-11-30" });

const all = [tbc, closed, upcoming, openLate, expected, closingSoon, openNoClose, openEarly];
const rows = buildRows(all, TODAY);
const ids = (list: ReadonlyArray<{ readonly listing: Listing }>) => list.map((row) => row.listing.id);

describe("buildRows", () => {
  it("attaches each listing's status for the given day", () => {
    expect(rows.find((row) => row.listing.id === "closing")?.status.kind).toBe("closing-soon");
    expect(rows.find((row) => row.listing.id === "closed")?.status.kind).toBe("closed");
  });
});

describe("arrangeRows by default", () => {
  const bands = arrangeRows(rows, null);

  it("groups rows into status bands in board order", () => {
    expect(bands.map((band) => band.kind)).toEqual(["closing-soon", "open", "upcoming", "expected", "tbc", "closed"]);
  });

  it("orders rows inside a band by closing date, with no closing date last", () => {
    const open = bands.find((band) => band.kind === "open");
    expect(ids(open?.rows ?? [])).toEqual(["open-early", "open-late", "open-noclose"]);
  });

  it("leaves out bands with no rows", () => {
    expect(arrangeRows([], null)).toEqual([]);
  });
});

describe("arrangeRows with a column sort", () => {
  it("gives one flat list with no status bands", () => {
    const bands = arrangeRows(rows, { key: "title", direction: "asc" });
    expect(bands).toHaveLength(1);
    expect(bands[0]?.kind).toBeNull();
  });

  it("sorts titles A to Z and Z to A, ignoring case", () => {
    const lower = makeListing({ id: "lower", title: "alpha lowercase" });
    const withLower = buildRows([...all, lower], TODAY);
    const asc = arrangeRows(withLower, { key: "title", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc).slice(0, 3)).toEqual(["lower", "open-late", "open-noclose"]);
    const desc = arrangeRows(rows, { key: "title", direction: "desc" })[0]?.rows ?? [];
    expect(ids(desc)[0]).toBe("closing");
  });

  it("sorts by organisation", () => {
    const asc = arrangeRows(rows, { key: "organisation", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc)[0]).toBe("open-early");
    expect(ids(asc).at(-1)).toBe("open-late");
  });

  it("sorts by closing date and puts blank dates last either way round", () => {
    const asc = arrangeRows(rows, { key: "closes", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc).slice(0, 4)).toEqual(["closed", "closing", "open-early", "open-late"]);
    const desc = arrangeRows(rows, { key: "closes", direction: "desc" })[0]?.rows ?? [];
    expect(ids(desc).slice(0, 4)).toEqual(["open-late", "open-early", "closing", "closed"]);
    expect(ids(desc).slice(4).sort()).toEqual(["expected", "open-noclose", "tbc", "upcoming"]);
  });

  it("sorts by opening date", () => {
    const asc = arrangeRows(rows, { key: "opens", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc).slice(0, 6)).toEqual(["closed", "closing", "open-early", "open-late", "open-noclose", "upcoming"]);
  });

  it("keeps equal rows in board order", () => {
    const asc = arrangeRows(rows, { key: "closes", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc).slice(4)).toEqual(["open-noclose", "upcoming", "expected", "tbc"]);
  });
});

describe("nextSort", () => {
  it("goes ascending, then descending, then back to the default order", () => {
    const first = nextSort(null, "closes");
    expect(first).toEqual({ key: "closes", direction: "asc" });
    const second = nextSort(first, "closes");
    expect(second).toEqual({ key: "closes", direction: "desc" });
    expect(nextSort(second, "closes")).toBeNull();
  });

  it("starts a different column ascending", () => {
    expect(nextSort({ key: "closes", direction: "desc" }, "title")).toEqual({ key: "title", direction: "asc" });
  });
});

describe("filterRows", () => {
  const keep = (filters: Partial<typeof NO_FILTERS>, tracker = {}) =>
    ids(filterRows(rows, { ...NO_FILTERS, ...filters }, tracker)).sort();

  it("keeps everything when no filter is set", () => {
    expect(keep({})).toHaveLength(all.length);
  });

  it("searches title and organisation, ignoring case and surrounding spaces", () => {
    expect(keep({ search: "  ALPHA " })).toEqual(["open-late"]);
    expect(keep({ search: "acme" })).toEqual(["open-early"]);
  });

  describe("searching", () => {
    const find = (search: string, ...listings: ReadonlyArray<Listing>) =>
      ids(filterRows(buildRows(listings, TODAY), { ...NO_FILTERS, search }, {}));
    const pond = makeListing({ id: "pond", title: "Pond award", organisation: "Water Trust", fields: ["ecology"], location: "Leeds" });
    const germs = makeListing({ id: "germs", title: "Germ award", organisation: "Germ Trust", fields: ["infection-immunity"], location: "London", type: "industry" });

    it("finds a listing by its field, using the name shown on the page", () => {
      expect(find("ecology", pond, germs)).toEqual(["pond"]);
      expect(find("infection and immunity", pond, germs)).toEqual(["germs"]);
    });

    it("finds a listing by its place and by its type", () => {
      expect(find("london", pond, germs)).toEqual(["germs"]);
      expect(find("bursary", pond, germs)).toEqual(["pond"]);
    });

    it("needs every word, in any order and across different columns", () => {
      expect(find("leeds water pond", pond, germs)).toEqual(["pond"]);
      expect(find("leeds germ", pond, germs)).toEqual([]);
    });

    it("finds related words, so immunology finds Infection and immunity", () => {
      expect(find("immunology", pond, germs)).toEqual(["germs"]);
    });

    it("finds related words in the title", () => {
      expect(find("tumour", makeListing({ id: "cancer", title: "Cancer award" }), pond)).toEqual(["cancer"]);
    });

    it("does not treat a related word in the place or organisation as the topic", () => {
      expect(find("ecosystem", makeListing({ id: "place", location: "Conservation House", organisation: "Plant Conservation Ltd" }))).toEqual([]);
    });

    it("does not find General listings when someone types the start of that word", () => {
      expect(find("gene", makeListing({ id: "any", fields: ["general"] }), makeListing({ id: "genes", fields: ["genetics"] }))).toEqual(["genes"]);
    });

    it("finds Bursary when someone types bursaries", () => {
      expect(find("society bursaries", pond, germs)).toEqual(["pond"]);
    });

    it("treats R&D as one word, however it is spaced", () => {
      const lab = makeListing({ id: "rd", title: "R&D placement" });
      const other = makeListing({ id: "other", title: "Research day" });
      expect(find("r&d", lab, other)).toEqual(["rd"]);
      expect(find("R & D", lab, other)).toEqual(["rd"]);
    });

    it("keeps the board's order instead of ranking matches", () => {
      expect(find("ecology", pond, makeListing({ id: "named", title: "Ecology award" }))).toEqual(["pond", "named"]);
    });
  });

  it("does not search the notes", () => {
    const withNotes = buildRows([makeListing({ id: "n", notes: "secret phrase" })], TODAY);
    expect(filterRows(withNotes, { ...NO_FILTERS, search: "secret" }, {})).toEqual([]);
  });

  it("filters by field, and a general listing matches every field", () => {
    const micro = makeListing({ id: "micro", fields: ["microbiology"] });
    const neuro = makeListing({ id: "neuro", fields: ["neuro", "neurotech"] });
    const general = makeListing({ id: "general", fields: ["general"] });
    const fieldRows = buildRows([micro, neuro, general], TODAY);
    const result = filterRows(fieldRows, { ...NO_FILTERS, field: "microbiology" }, {});
    expect(ids(result)).toEqual(["micro", "general"]);
  });

  it("filters by type", () => {
    const industry = makeListing({ id: "ind", type: "industry" });
    const typed = buildRows([industry, closingSoon], TODAY);
    expect(ids(filterRows(typed, { ...NO_FILTERS, type: "industry" }, {}))).toEqual(["ind"]);
  });

  it("filters funded-only to listings marked Y", () => {
    const varies = makeListing({ id: "varies", funded: "Varies" });
    const funded = buildRows([varies, closingSoon], TODAY);
    expect(ids(filterRows(funded, { ...NO_FILTERS, fundedOnly: true }, {}))).toEqual(["closing"]);
  });

  it("filters by status kind", () => {
    expect(keep({ statusKind: "closed" })).toEqual(["closed"]);
    expect(keep({ statusKind: "closing-soon" })).toEqual(["closing"]);
  });

  it("counts listings that close soon as open, because you can still apply", () => {
    expect(keep({ statusKind: "open" })).toEqual(["closing", "open-early", "open-late", "open-noclose"]);
  });

  it("filters to tracked listings only", () => {
    expect(keep({ trackedOnly: true }, { tbc: "applied", "not-a-listing": "offer" })).toEqual(["tbc"]);
  });

  it("combines filters", () => {
    expect(keep({ statusKind: "open", search: "scheme" })).toEqual(["open-early", "open-late"]);
  });
});

describe("fieldsIn", () => {
  it("lists each field once, in A to Z order, without the catch-all general tag", () => {
    const listings = [
      makeListing({ id: "a", fields: ["neuro", "general"] }),
      makeListing({ id: "b", fields: ["microbiology", "neuro"] }),
      makeListing({ id: "c", fields: ["biochem"] }),
    ];
    expect(fieldsIn(listings)).toEqual(["biochem", "microbiology", "neuro"]);
  });
});

describe("isLastCycle", () => {
  const statusOf = (overrides: Partial<Listing>) => {
    const listing = makeListing(overrides);
    return { status: buildRows([listing], TODAY)[0]?.status, closes: listing.closes };
  };
  const check = (overrides: Partial<Listing>) => {
    const { status, closes } = statusOf(overrides);
    return status ? isLastCycle(status, closes, TODAY) : null;
  };

  it("is true when the closing date has long passed and the row shows Dates TBC", () => {
    expect(check({ recurring: "Y", opens: "2026-01-15", closes: "2026-02-28" })).toBe(true);
  });

  it("is false for a yearly listing that closed recently, because its dates were this round's", () => {
    expect(check({ recurring: "Y", opens: "2026-10-15", closes: "2026-11-30" })).toBe(false);
  });

  it("is true when the closing date has passed and the row shows Expected", () => {
    expect(check({ recurring: "Y", opens: "2026-10-15", closes: "2026-11-30", expected: "Reopens Spring 2027" })).toBe(true);
  });

  it("is false for a row that is simply Closed, because its dates were this cycle's", () => {
    expect(check({ recurring: "N", opens: "2026-10-15", closes: "2026-11-30" })).toBe(false);
  });

  it("is false for open and closing-soon rows", () => {
    expect(check({ opens: "2026-11-01", closes: "2027-02-10" })).toBe(false);
    expect(check({ opens: "2026-11-01", closes: "2026-12-14" })).toBe(false);
  });

  it("is false when there is no closing date or it is still ahead", () => {
    expect(check({ recurring: "Y", expected: "Reopens Spring 2027" })).toBe(false);
    expect(check({ recurring: "Y", closes: "2026-12-11" })).toBe(false);
  });
});

describe("moreFromOrganisation", () => {
  const imperialA = makeListing({ id: "imp-a", organisation: "Imperial College London", title: "Beta scheme" });
  const imperialB = makeListing({ id: "imp-b", organisation: "Imperial College London", title: "Alpha scheme" });
  const imperialC = makeListing({ id: "imp-c", organisation: "imperial college london ", title: "Gamma scheme" });
  const other = makeListing({ id: "gsk", organisation: "GSK" });
  const everything = [imperialA, other, imperialB, imperialC];

  it("lists the other listings from the same organisation, by title, without the listing itself", () => {
    expect(moreFromOrganisation(everything, imperialA).map((listing) => listing.id)).toEqual(["imp-b", "imp-c"]);
  });

  it("is empty when the organisation has no other listing", () => {
    expect(moreFromOrganisation(everything, other)).toEqual([]);
  });
});

describe("sorting by dates ignores last cycle's dates", () => {
  const stale = makeListing({ id: "stale", title: "Stale", recurring: "Y", opens: "2026-01-05", closes: "2026-02-01" });
  const current = makeListing({ id: "current", title: "Current", opens: "2026-11-20", closes: "2027-05-01" });
  const staleRows = buildRows([stale, current], TODAY);

  it("sorts a last-cycle closing date as blank, so it comes last ascending", () => {
    const asc = arrangeRows(staleRows, { key: "closes", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc)).toEqual(["current", "stale"]);
  });

  it("still puts it last when sorting descending", () => {
    const desc = arrangeRows(staleRows, { key: "closes", direction: "desc" })[0]?.rows ?? [];
    expect(ids(desc)).toEqual(["current", "stale"]);
  });

  it("does the same when sorting by opening date", () => {
    const asc = arrangeRows(staleRows, { key: "opens", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc)).toEqual(["current", "stale"]);
  });

  it("puts a yearly scheme that has just closed after live deadlines, whichever way it sorts", () => {
    const justClosed = makeListing({ id: "just-closed", recurring: "Y", opens: "2026-10-01", closes: "2026-12-10" });
    const both = buildRows([justClosed, current], TODAY);
    expect(ids(arrangeRows(both, { key: "closes", direction: "asc" })[0]?.rows ?? [])).toEqual(["current", "just-closed"]);
    expect(ids(arrangeRows(both, { key: "closes", direction: "desc" })[0]?.rows ?? [])).toEqual(["current", "just-closed"]);
  });

  it("still sorts the dates of a plain Closed row", () => {
    const old = makeListing({ id: "old", opens: "2026-01-05", closes: "2026-02-01" });
    const asc = arrangeRows(buildRows([current, old], TODAY), { key: "closes", direction: "asc" })[0]?.rows ?? [];
    expect(ids(asc)).toEqual(["old", "current"]);
  });
});

describe("filterRows by year", () => {
  const yearOne = makeListing({ id: "y1", years: [1] });
  const yearsTwoThree = makeListing({ id: "y23", years: [2, 3] });
  const allYears = makeListing({ id: "y123", years: [1, 2, 3] });
  const notStated = makeListing({ id: "unstated", years: [] });
  const yearRows = buildRows([yearOne, yearsTwoThree, allYears, notStated], TODAY);
  const idsFor = (year: 1 | 2 | 3 | null) => ids(filterRows(yearRows, { ...NO_FILTERS, year }, {}));

  it("shows everything when no year is chosen", () => {
    expect(NO_FILTERS.year).toBeNull();
    expect(idsFor(null)).toEqual(["y1", "y23", "y123", "unstated"]);
  });

  it("keeps listings open to the chosen year", () => {
    expect(idsFor(2)).toContain("y23");
    expect(idsFor(2)).toContain("y123");
  });

  it("hides listings that are not open to the chosen year", () => {
    expect(idsFor(2)).not.toContain("y1");
    expect(idsFor(1)).not.toContain("y23");
  });

  it("never hides a listing whose page does not state a year", () => {
    expect(idsFor(1)).toContain("unstated");
    expect(idsFor(2)).toContain("unstated");
    expect(idsFor(3)).toContain("unstated");
  });
});

describe("isBandOpen", () => {
  const base = { filters: NO_FILTERS, choice: undefined };

  it("starts every band unfolded except Closed", () => {
    expect(isBandOpen({ ...base, kind: "open" })).toBe(true);
    expect(isBandOpen({ ...base, kind: "closed" })).toBe(false);
  });

  it("unfolds Closed when the status filter is Closed", () => {
    expect(isBandOpen({ ...base, kind: "closed", filters: { ...NO_FILTERS, statusKind: "closed" } })).toBe(true);
  });

  it("keeps Closed folded when the status filter is another status", () => {
    expect(isBandOpen({ ...base, kind: "closed", filters: { ...NO_FILTERS, statusKind: "open" } })).toBe(false);
  });

  it("unfolds Closed when My tracker only is on", () => {
    expect(isBandOpen({ ...base, kind: "closed", filters: { ...NO_FILTERS, trackedOnly: true } })).toBe(true);
  });

  it("unfolds Closed when a search is active, but not for blank spaces", () => {
    expect(isBandOpen({ ...base, kind: "closed", filters: { ...NO_FILTERS, search: "gamma" } })).toBe(true);
    expect(isBandOpen({ ...base, kind: "closed", filters: { ...NO_FILTERS, search: "  " } })).toBe(false);
  });

  it("unfolds Closed when a year is chosen", () => {
    expect(isBandOpen({ ...base, kind: "closed", filters: { ...NO_FILTERS, year: 2 } })).toBe(true);
  });

  it("lets the user's own click win over the filters", () => {
    const searching = { ...NO_FILTERS, search: "gamma" };
    expect(isBandOpen({ kind: "closed", filters: searching, choice: "folded" })).toBe(false);
    expect(isBandOpen({ kind: "closed", filters: NO_FILTERS, choice: "open" })).toBe(true);
    expect(isBandOpen({ kind: "open", filters: NO_FILTERS, choice: "folded" })).toBe(false);
  });
});
