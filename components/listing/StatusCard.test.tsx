import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { Listing } from "@/lib/data";
import { getStatus } from "@/lib/status";
import { StatusCard } from "./StatusCard";

const TODAY = "2026-12-11";

const makeListing = (overrides: Partial<Listing> = {}): Listing => ({
  id: "microsoc-vacation",
  title: "Vacation Studentship",
  organisation: "Microbiology Society",
  type: "society_bursary",
  fields: ["microbiology"],
  location: "UK",
  yearOfStudy: "Any year",
  ukOrIntl: "UK",
  funded: "Y",
  fundingAmount: "",
  opens: "",
  closes: "",
  expected: "",
  recurring: "N",
  link: "https://example.org/apply",
  lastVerified: "2026-12-04",
  sourceType: "official",
  thirdParty: false,
  notes: "",
  years: [],
  added: "",
  update: null,
  ...overrides,
});

const show = (overrides: Partial<Listing> = {}) => {
  const listing = makeListing(overrides);
  render(<StatusCard listing={listing} status={getStatus(listing, TODAY)} today={TODAY} />);
};

afterEach(cleanup);

describe("StatusCard", () => {
  it("answers whether you can apply and by when for an open listing", () => {
    show({ opens: "2026-12-10", closes: "2027-02-10" });
    expect(screen.getByText("Open · closes 10 Feb")).not.toBeNull();
    expect(screen.getByText("61 days left")).not.toBeNull();
    expect(screen.getByText("10 Dec 2026")).not.toBeNull();
    expect(screen.getByText("10 Feb 2027")).not.toBeNull();
    expect(screen.queryByText("last cycle")).toBeNull();
  });

  it("counts down to the opening for a listing that has not opened", () => {
    show({ opens: "2026-12-23", closes: "2027-02-10" });
    expect(screen.getByText("Opens in 12 days")).not.toBeNull();
  });

  it("opens the official page in a new tab, safely", () => {
    show({ opens: "2026-12-10", closes: "2027-02-10" });
    const button = screen.getByRole("link", { name: /Go to official page/ });
    expect(button.getAttribute("href")).toBe("https://example.org/apply");
    expect(button.getAttribute("target")).toBe("_blank");
    expect(button.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("offers the calendar download when a date is still ahead", () => {
    show({ opens: "2026-12-10", closes: "2027-02-10" });
    const link = screen.getByRole("link", { name: "Add to calendar (.ics)" });
    expect(link.getAttribute("href")).toBe("/listing/microsoc-vacation/ics");
  });

  it("offers no calendar download when every date has passed", () => {
    show({ opens: "2026-09-01", closes: "2026-11-30" });
    expect(screen.queryByRole("link", { name: "Add to calendar (.ics)" })).toBeNull();
    expect(screen.getByText("Closed on 30 Nov 2026")).not.toBeNull();
  });

  it("offers no calendar download when there are no dates", () => {
    show({ recurring: "rolling", expected: "Rolling: no deadline" });
    expect(screen.queryByRole("link", { name: "Add to calendar (.ics)" })).toBeNull();
  });

  it("marks last cycle's dates on a recurring listing that has not reopened, and shows the expected text", () => {
    show({ recurring: "Y", opens: "2026-10-15", closes: "2026-11-30", expected: "Reopens Spring 2027" });
    expect(screen.getAllByText("last cycle")).toHaveLength(2);
    expect(screen.getByText("15 Oct 2026")).not.toBeNull();
    expect(screen.getByText("Reopens Spring 2027")).not.toBeNull();
    expect(screen.queryByRole("link", { name: "Add to calendar (.ics)" })).toBeNull();
  });

  it("says plainly that dates are missing, with no countdown", () => {
    show({});
    expect(screen.getAllByText("Dates TBC").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Not confirmed")).toHaveLength(2);
    expect(screen.queryByText(/days? left|Opens in/)).toBeNull();
  });

  it("shows the expected text for a rolling listing", () => {
    show({ recurring: "rolling", expected: "Rolling: no deadline, contact staff directly" });
    expect(screen.getByText("Rolling: no deadline, contact staff directly")).not.toBeNull();
  });
});
