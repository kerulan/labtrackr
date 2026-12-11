import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { Listing } from "@/lib/data";
import { Board } from "./Board";
import { TRACKER_STORAGE_KEY } from "./use-tracker";

const TODAY = "2026-12-11";

const makeListing = (overrides: Partial<Listing>): Listing => ({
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
  ...overrides,
});

const listings: ReadonlyArray<Listing> = [
  makeListing({ id: "open", title: "Alpha summer scheme", organisation: "Acme Trust", opens: "2026-11-01", closes: "2027-02-10" }),
  makeListing({ id: "other", title: "Beta placement", organisation: "Zed Institute", opens: "2026-11-01", closes: "2027-03-01" }),
  makeListing({ id: "old", title: "Gamma studentship", opens: "2026-09-01", closes: "2026-11-30" }),
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("Board", () => {
  it("shows every listing count and narrows the rows as you type in the search box", () => {
    render(<Board listings={listings} today={TODAY} />);
    expect(screen.getByText("Showing 3 of 3")).not.toBeNull();
    expect(screen.getByText("Beta placement")).not.toBeNull();

    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "acme" } });

    expect(screen.getByText("Showing 1 of 3")).not.toBeNull();
    expect(screen.getByText("Alpha summer scheme")).not.toBeNull();
    expect(screen.queryByText("Beta placement")).toBeNull();
  });

  it("starts with the Closed band folded and unfolds it on click", () => {
    render(<Board listings={listings} today={TODAY} />);
    const band = screen.getByRole("button", { name: "Closed · 1" });
    expect(band.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("Gamma studentship")).toBeNull();
    expect(screen.getByText("Alpha summer scheme")).not.toBeNull();

    fireEvent.click(band);

    expect(band.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Gamma studentship")).not.toBeNull();
  });

  it("sorts by a column when its header is clicked and marks the header with aria-sort", () => {
    render(<Board listings={listings} today={TODAY} />);
    fireEvent.click(screen.getByRole("button", { name: /Opportunity/ }));
    const header = screen.getByRole("columnheader", { name: /Opportunity/ });
    expect(header.getAttribute("aria-sort")).toBe("ascending");
    const titles = screen.getAllByRole("link").map((link) => link.textContent);
    expect(titles.slice(0, 3)).toEqual(["Alpha summer scheme", "Beta placement", "Gamma studentship"]);
  });

  it("saves a tracker choice in this browser and can show only tracked listings", () => {
    render(<Board listings={listings} today={TODAY} />);
    fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });

    expect(window.localStorage.getItem(TRACKER_STORAGE_KEY)).toBe('{"other":"applied"}');

    fireEvent.click(screen.getByLabelText("My tracker only"));

    expect(screen.getByText("Showing 1 of 3")).not.toBeNull();
    expect(screen.queryByText("Alpha summer scheme")).toBeNull();
    expect(screen.getByText("Beta placement")).not.toBeNull();
  });

  it("marks last cycle's dates on a recurring row that has no new dates yet", () => {
    const recurring = makeListing({
      id: "daad",
      title: "Delta recurring award",
      opens: "2026-10-15",
      closes: "2026-11-30",
      recurring: "Y",
    });
    render(<Board listings={[recurring, ...listings.slice(0, 1)]} today={TODAY} />);

    const markers = screen.getAllByText("last cycle");
    expect(markers).toHaveLength(2);
    const cell = markers[1]?.closest("td");
    expect(cell?.getAttribute("title")).toBe("Last cycle's date, not confirmed for this year");
    expect(cell?.textContent).toContain("30 Nov 2026");
  });

  it("shows the Closed band unfolded when the status filter is Closed", () => {
    render(<Board listings={listings} today={TODAY} />);
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "closed" } });

    expect(screen.getByText("Gamma studentship")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Closed · 1" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("shows a tracked closed listing when My tracker only is on, and lets a click fold it again", () => {
    render(<Board listings={listings} today={TODAY} />);
    fireEvent.click(screen.getByRole("button", { name: "Closed · 1" }));
    fireEvent.change(screen.getByLabelText("My status for Gamma studentship"), { target: { value: "interested" } });
    fireEvent.click(screen.getByRole("button", { name: "Closed · 1" }));
    expect(screen.queryByText("Gamma studentship")).toBeNull();

    fireEvent.click(screen.getByLabelText("My tracker only"));
    expect(screen.queryByText("Gamma studentship")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Closed · 1" }));
    expect(screen.getByText("Gamma studentship")).not.toBeNull();
  });

  it("unfolds Closed while searching for a closed listing", () => {
    render(<Board listings={listings} today={TODAY} />);
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "gamma" } });
    expect(screen.getByText("Gamma studentship")).not.toBeNull();
  });

  it("tells the user when the tracker can't be saved, and clears the message once a save works", () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    render(<Board listings={listings} today={TODAY} />);
    expect(screen.queryByText(/Couldn't save your tracker/)).toBeNull();

    fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });
    const message = screen.getByText("Couldn't save your tracker in this browser (storage is blocked or full).");
    expect(message.getAttribute("role")).toBe("status");

    setItem.mockRestore();
    fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });
    expect(screen.queryByText(/Couldn't save your tracker/)).toBeNull();
  });
});
