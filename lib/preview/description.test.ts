import { describe, expect, it } from "vitest";
import type { Listing } from "@/lib/data";
import { listingDescription } from "./description";

const listing = (overrides: Partial<Listing> = {}): Listing => ({
  id: "imperial-urop",
  title: "Imperial UROP",
  organisation: "Imperial College London",
  type: "uni_scheme",
  fields: ["general"],
  location: "London",
  yearOfStudy: "",
  ukOrIntl: "",
  funded: "Y",
  fundingAmount: "£441/week (2027 rate)",
  opens: "2027-01-05",
  closes: "2027-02-01",
  expected: "",
  recurring: "Y",
  link: "https://www.imperial.ac.uk/urop",
  lastVerified: "2026-12-01",
  sourceType: "official page",
  thirdParty: false,
  notes: "",
  years: [],
  added: "",
  update: null,
  ...overrides,
});

describe("listingDescription", () => {
  it("names the organisation, whether it is funded and where it is", () => {
    expect(listingDescription(listing())).toBe("Imperial College London. Funded. London. Open and close dates on LabTrackr.");
  });

  it("says funding varies when the sheet says Varies", () => {
    expect(listingDescription(listing({ funded: "Varies" }))).toContain("Funding varies.");
  });

  it("says unfunded when the sheet says N", () => {
    expect(listingDescription(listing({ funded: "N" }))).toContain("Unfunded.");
  });

  it("leaves out funding and location when they are blank or unrecognised", () => {
    expect(listingDescription(listing({ funded: "", location: "" }))).toBe(
      "Imperial College London. Open and close dates on LabTrackr.",
    );
    expect(listingDescription(listing({ funded: "maybe" }))).not.toContain("maybe");
  });

  it("drops bracketed detail from the location so the line stays short", () => {
    expect(listingDescription(listing({ location: "Host lab (host and student in same country)" }))).toContain(
      "Host lab.",
    );
  });

  it("never includes dates or amounts, which go stale in cached previews", () => {
    const description = listingDescription(listing());
    expect(description).not.toMatch(/\d{4}/);
    expect(description).not.toContain("£");
  });
});
