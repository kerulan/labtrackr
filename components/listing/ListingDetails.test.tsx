import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { Listing } from "@/lib/data";
import { Facts, ListingHeader, MoreFromOrganisation, Provenance } from "./index";

const makeListing = (overrides: Partial<Listing> = {}): Listing => ({
  id: "microsoc-vacation",
  title: "Vacation Studentship",
  organisation: "Microbiology Society",
  type: "society_bursary",
  fields: ["microbiology", "infection-immunity"],
  location: "London",
  yearOfStudy: "Any year",
  ukOrIntl: "UK",
  funded: "Y",
  fundingAmount: "Up to £4,090.40",
  opens: "",
  closes: "",
  expected: "",
  recurring: "Y",
  link: "https://example.org/apply",
  lastVerified: "2026-12-04",
  sourceType: "official",
  thirdParty: false,
  notes: "Supervisor applies.",
  years: [],
  added: "",
  update: null,
  ...overrides,
});

afterEach(cleanup);

describe("ListingHeader", () => {
  it("shows a breadcrumb back to the board, the title, organisation, type and field tags", () => {
    render(<ListingHeader listing={makeListing()} />);
    expect(screen.getByRole("link", { name: "Board" }).getAttribute("href")).toBe("/");
    expect(screen.getByRole("heading", { level: 1, name: "Vacation Studentship" })).not.toBeNull();
    expect(screen.getAllByText("Microbiology Society")).toHaveLength(2);
    expect(screen.getByText("Society bursary")).not.toBeNull();
    expect(screen.getByText("Microbiology")).not.toBeNull();
    expect(screen.getByText("Infection and immunity")).not.toBeNull();
  });

  it("shows the third-party badge only for third-party listings", () => {
    render(<ListingHeader listing={makeListing({ thirdParty: true })} />);
    expect(screen.getByText("third-party source")).not.toBeNull();
    cleanup();
    render(<ListingHeader listing={makeListing()} />);
    expect(screen.queryByText("third-party source")).toBeNull();
  });
});

describe("Facts", () => {
  it("lists location, year, eligibility, funding amount, recurrence and notes", () => {
    render(<Facts listing={makeListing()} />);
    expect(screen.getByText("London")).not.toBeNull();
    expect(screen.getByText("Any year")).not.toBeNull();
    expect(screen.getByText("UK")).not.toBeNull();
    expect(screen.getByText("Yes · Up to £4,090.40")).not.toBeNull();
    expect(screen.getByText("Runs every year")).not.toBeNull();
    expect(screen.getByText("Supervisor applies.")).not.toBeNull();
  });

  it("words one-off and rolling listings plainly, and drops blank facts", () => {
    render(<Facts listing={makeListing({ recurring: "N", notes: "", location: "" })} />);
    expect(screen.getByText("One-off")).not.toBeNull();
    expect(screen.queryByText("Notes")).toBeNull();
    expect(screen.queryByText("Location")).toBeNull();
    cleanup();
    render(<Facts listing={makeListing({ recurring: "rolling" })} />);
    expect(screen.getByText("Rolling, no fixed deadline")).not.toBeNull();
  });
});

describe("Provenance", () => {
  it("shows the verified date, the official source and a link to suggest a correction", () => {
    render(<Provenance listing={makeListing()} />);
    expect(screen.getByText(/Last verified 4 Dec 2026/)).not.toBeNull();
    expect(screen.getByText(/Source: official page/)).not.toBeNull();
    const link = screen.getByRole("link", { name: "Suggest a correction" });
    expect(link.getAttribute("href")).toContain("docs.google.com/forms/d/e/1FAIpQLSfn7bJqT9NQ9PAkHqOOFAgUXDjRPc47stEAvpowjOprcxcPyg");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("names the third-party source as written", () => {
    render(<Provenance listing={makeListing({ thirdParty: true, sourceType: "third-party (GSK advert on TargetJobs)" })} />);
    expect(screen.getByText(/Source: third-party \(GSK advert on TargetJobs\)/)).not.toBeNull();
  });
});

describe("MoreFromOrganisation", () => {
  it("links to each other listing from the organisation", () => {
    const others = [makeListing({ id: "b", title: "Beta scheme" })];
    render(<MoreFromOrganisation organisation="Microbiology Society" others={others} />);
    expect(screen.getByRole("heading", { name: "More from Microbiology Society" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "Beta scheme" }).getAttribute("href")).toBe("/listing/b");
  });

  it("renders nothing when there are no other listings", () => {
    const { container } = render(<MoreFromOrganisation organisation="Microbiology Society" others={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
