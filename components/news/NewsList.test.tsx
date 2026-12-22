import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { parseListingsCsv } from "@/lib/data/parse";
import { NewsList } from "./NewsList";

const HEADER =
  "id,title,organisation,type,fields,location,year_of_study,uk_or_intl,funded,funding_amount,opens,closes,expected,recurring,link,last_verified,source_type,notes,years,added,update_note";
const listingsFrom = (...rows: ReadonlyArray<string>) => parseListingsCsv([HEADER, ...rows].join("\n")).listings;

afterEach(cleanup);

describe("NewsList", () => {
  it("shows the day, what happened, the note, the current status and a link to the listing", () => {
    const listings = listingsFrom(
      "nano,Nanopore interns,Oxford Nanopore,industry,general,Oxford,,,Y,,,2027-02-08,,Y,https://example.org/,2027-01-10,official,,,,2027-01-10: Deadline confirmed",
    );
    render(<NewsList listings={listings} today="2027-01-20" />);
    expect(screen.getByRole("heading", { name: "10 Jan 2027" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Nanopore interns" }).getAttribute("href")).toBe("/listing/nano");
    expect(screen.getByText("Updated")).not.toBeNull();
    expect(screen.getByText("Deadline confirmed")).not.toBeNull();
    expect(screen.getByText("Open · closes 8 Feb")).not.toBeNull();
  });

  it("says so when there is nothing new", () => {
    render(<NewsList listings={[]} today="2027-01-20" />);
    expect(screen.getByText(/Nothing new in the last 30 days/)).not.toBeNull();
  });
});
