import { afterEach, describe, expect, it, vi, onTestFinished } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { decodeTracker, encodeTracker } from "@/lib/board";
import type { Tracker } from "@/lib/board";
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
  years: [],
  added: "",
  update: null,
  ...overrides,
});

const listings: ReadonlyArray<Listing> = [
  makeListing({ id: "open", title: "Alpha summer scheme", organisation: "Acme Trust", opens: "2026-11-01", closes: "2027-02-10" }),
  makeListing({ id: "other", title: "Beta placement", organisation: "Zed Institute", opens: "2026-11-01", closes: "2027-03-01" }),
  makeListing({ id: "old", title: "Gamma studentship", opens: "2026-09-01", closes: "2026-11-30" }),
];

const yearListings: ReadonlyArray<Listing> = [
  makeListing({ id: "first-only", title: "First-year taster", opens: "2026-11-01", closes: "2027-02-10", years: [1] }),
  makeListing({ id: "second-up", title: "Middle-years studentship", opens: "2026-11-01", closes: "2027-02-10", years: [2, 3] }),
  makeListing({ id: "unstated", title: "Unstated-year scheme", opens: "2026-11-01", closes: "2027-02-10", years: [] }),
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

  it("hides a year-1-only listing when 2nd year is chosen, but keeps listings that do not state a year", () => {
    render(<Board listings={yearListings} today={TODAY} />);
    expect(screen.queryByText(/Based on a 3-year BSc/)).toBeNull();
    expect(screen.getByText("First-year taster")).not.toBeNull();

    fireEvent.change(screen.getByLabelText("Your year"), { target: { value: "2" } });

    expect(screen.queryByText("First-year taster")).toBeNull();
    expect(screen.getByText("Middle-years studentship")).not.toBeNull();
    expect(screen.getByText("Unstated-year scheme")).not.toBeNull();
    expect(screen.getByText("Showing 2 of 3")).not.toBeNull();
    expect(
      screen.getByText("Based on a 3-year BSc. Listings whose page doesn't state a year are still shown."),
    ).not.toBeNull();

    fireEvent.change(screen.getByLabelText("Your year"), { target: { value: "" } });

    expect(screen.getByText("First-year taster")).not.toBeNull();
    expect(screen.queryByText(/Based on a 3-year BSc/)).toBeNull();
  });

  it("offers Any year and the three years in the Your year menu", () => {
    render(<Board listings={yearListings} today={TODAY} />);
    const options = Array.from(screen.getByLabelText<HTMLSelectElement>("Your year").options).map((option) => option.text);
    expect(options).toEqual(["Any year", "1st year", "2nd year", "3rd year"]);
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
    const titles = within(screen.getByRole("table")).getAllByRole("link").map((link) => link.textContent);
    expect(titles.slice(0, 3)).toEqual(["Alpha summer scheme", "Beta placement", "Gamma studentship"]);
  });

  describe("on a phone, where rows are stacked and the column headings are hidden", () => {
    const titles = () => within(screen.getByRole("table")).getAllByRole("link").map((link) => link.textContent);

    it("sorts from the Sort by menu, and goes back to grouping by status", () => {
      render(<Board listings={listings} today={TODAY} />);
      const menu = screen.getByLabelText<HTMLSelectElement>("Sort by");
      expect(Array.from(menu.options).map((option) => option.text)).toEqual([
        "Status",
        "Closing date, soonest first",
        "Opening date, earliest first",
        "Title, A to Z",
        "Organisation, A to Z",
        "Closing date, latest first",
        "Opening date, latest first",
        "Title, Z to A",
        "Organisation, Z to A",
      ]);
      expect(screen.getByRole("button", { name: "Open · 2" })).not.toBeNull();

      fireEvent.change(menu, { target: { value: "organisation:asc" } });
      expect(titles()).toEqual(["Alpha summer scheme", "Gamma studentship", "Beta placement"]);
      expect(screen.queryByRole("button", { name: "Open · 2" })).toBeNull();

      fireEvent.change(menu, { target: { value: "" } });
      expect(screen.getByRole("button", { name: "Open · 2" })).not.toBeNull();
    });

    it("keeps the Sort by menu and the column headings in step", () => {
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "closes:asc" } });
      expect(screen.getByRole("columnheader", { name: /Closes/ }).getAttribute("aria-sort")).toBe("ascending");

      fireEvent.click(screen.getByRole("button", { name: /Opportunity/ }));
      const chosen = () => screen.getByLabelText<HTMLSelectElement>("Sort by").selectedOptions[0]?.text;
      expect(chosen()).toBe("Title, A to Z");
      fireEvent.click(screen.getByRole("button", { name: /Opportunity/ }));
      expect(chosen()).toBe("Title, Z to A");

      fireEvent.change(screen.getByLabelText("Sort by"), { target: { value: "title:asc" } });
      expect(titles()).toEqual(["Alpha summer scheme", "Beta placement", "Gamma studentship"]);
    });

    it("spells out every table role, because stacking the rows can make a browser forget it is a table", () => {
      render(<Board listings={listings} today={TODAY} />);
      const parts = screen.getByRole("table").querySelectorAll("thead, tbody, tr, th, td");
      expect(Array.from(parts).filter((part) => !part.hasAttribute("role"))).toEqual([]);
      expect(screen.getByRole("table").getAttribute("role")).toBe("table");
    });

    it("says what each date and the funding are, because there is no heading above them", () => {
      render(<Board listings={listings.slice(0, 1)} today={TODAY} />);
      const cells = screen.getAllByRole("cell").map((cell) => cell.textContent);
      expect(cells).toContain("Opens 1 Nov 2026");
      expect(cells).toContain("Closes 10 Feb 2027");
      expect(cells).toContain("Funded: Yes");
    });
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
      opens: "2026-01-15",
      closes: "2026-02-28",
      recurring: "Y",
    });
    render(<Board listings={[recurring, ...listings.slice(0, 1)]} today={TODAY} />);

    const markers = screen.getAllByText("last cycle");
    expect(markers).toHaveLength(2);
    const cell = markers[1]?.closest("td");
    expect(cell?.getAttribute("title")).toBe("Last cycle's date, not confirmed for this year");
    expect(cell?.textContent).toContain("28 Feb 2026");
  });

  it("puts a yearly scheme that has just closed under Closed, with its real dates", () => {
    const justClosed = makeListing({ id: "just", title: "Epsilon yearly award", closes: "2026-12-10", recurring: "Y" });
    render(<Board listings={[justClosed]} today={TODAY} />);
    fireEvent.click(screen.getByRole("button", { name: "Closed · 1" }));

    expect(screen.getByText("Closed for this round")).not.toBeNull();
    expect(screen.getByText("10 Dec 2026")).not.toBeNull();
    expect(screen.queryByText("last cycle")).toBeNull();
  });

  it("says that the Open filter includes listings closing soon, and shows them", () => {
    const soon = makeListing({ id: "soon", title: "Zeta deadline", opens: "2026-11-01", closes: "2026-12-14" });
    render(<Board listings={[soon, ...listings]} today={TODAY} />);
    const status = screen.getByLabelText<HTMLSelectElement>("Status");
    const wordingFor = (value: string) => Array.from(status.options).find((option) => option.value === value)?.text;
    expect(wordingFor("open")).toBe("Open (including closing soon)");
    expect(wordingFor("closed")).toBe("Closed");

    fireEvent.change(status, { target: { value: "open" } });

    expect(screen.getByText("Showing 3 of 4")).not.toBeNull();
    expect(screen.getByText("Zeta deadline")).not.toBeNull();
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

  describe("tracked calendar", () => {
    const BUTTON = "Add tracked deadlines to your calendar (.ics)";

    it("shows nothing about calendars when nothing is tracked", () => {
      render(<Board listings={listings} today={TODAY} />);
      expect(screen.queryByRole("button", { name: BUTTON })).toBeNull();
      expect(screen.queryByText(/tracked listing/)).toBeNull();
      expect(screen.queryByText(/None of your tracked listings/)).toBeNull();
    });

    it("offers one calendar download once a listing with dates ahead is tracked", () => {
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });

      expect(screen.getByRole("button", { name: BUTTON })).not.toBeNull();
      expect(
        screen.getByText("1 tracked listing with dates ahead · reminders 7 days and 1 day before each deadline"),
      ).not.toBeNull();

      fireEvent.change(screen.getByLabelText("My status for Alpha summer scheme"), { target: { value: "interested" } });
      expect(
        screen.getByText("2 tracked listings with dates ahead · reminders 7 days and 1 day before each deadline"),
      ).not.toBeNull();
    });

    it("leaves out rejected listings", () => {
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "rejected" } });
      expect(screen.queryByRole("button", { name: BUTTON })).toBeNull();
      expect(screen.queryByText(/None of your tracked listings/)).toBeNull();
    });

    it("says so when tracked listings have no date ahead", () => {
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.click(screen.getByRole("button", { name: "Closed · 1" }));
      fireEvent.change(screen.getByLabelText("My status for Gamma studentship"), { target: { value: "interested" } });

      expect(screen.getByText("None of your tracked listings has a confirmed date ahead yet.")).not.toBeNull();
      expect(screen.queryByRole("button", { name: BUTTON })).toBeNull();
    });

    it("downloads labtrackr-tracked.ics holding only the tracked listings, then releases the object URL", async () => {
      const blobs: Blob[] = [];
      const createObjectURL = vi.fn((blob: Blob) => {
        blobs.push(blob);
        return "blob:labtrackr";
      });
      const revokeObjectURL = vi.fn();
      const original = { createObjectURL: URL.createObjectURL, revokeObjectURL: URL.revokeObjectURL };
      Object.assign(URL, { createObjectURL, revokeObjectURL });
      onTestFinished(() => {
        Object.assign(URL, original);
      });
      vi.useFakeTimers({ toFake: ["setTimeout"] });
      onTestFinished(() => {
        vi.useRealTimers();
      });
      const names: string[] = [];
      vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
        names.push(this.download);
      });

      render(<Board listings={listings} today={TODAY} />);
      fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });
      fireEvent.click(screen.getByRole("button", { name: BUTTON }));

      expect(names).toEqual(["labtrackr-tracked.ics"]);
      expect(blobs[0]?.type).toBe("text/calendar;charset=utf-8");
      const text = await blobs[0]?.text();
      expect(text).toContain("UID:other-closes@labtrackr");
      expect(text).not.toContain("UID:open-closes@labtrackr");
      expect(revokeObjectURL).not.toHaveBeenCalled();
      vi.runAllTimers();
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:labtrackr");
    });
  });

  describe("moving the tracker between devices", () => {
    const COPY = "Copy link to move your tracker to another device";

    afterEach(() => {
      window.history.replaceState(null, "", "/");
    });

    it("offers the copy button only once something is tracked", () => {
      render(<Board listings={listings} today={TODAY} />);
      expect(screen.queryByRole("button", { name: COPY })).toBeNull();
      fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });
      expect(screen.getByRole("button", { name: COPY })).not.toBeNull();
    });

    it("copies a link with the tracker in the hash and says so", async () => {
      const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
      Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });
      fireEvent.click(screen.getByRole("button", { name: COPY }));

      expect(await screen.findByText("Link copied — open it on your other device.")).not.toBeNull();
      expect(writeText).toHaveBeenCalledTimes(1);
      const link = String(writeText.mock.calls[0]?.[0]);
      expect(link.startsWith(`${window.location.origin}/#t=`)).toBe(true);
      expect(decodeTracker(link.slice(link.indexOf("#t=") + 3))).toEqual({ other: "applied" });
    });

    it("falls back to a prompt holding the link, and does not claim it was copied, when the clipboard fails", async () => {
      const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.reject(new Error("denied")));
      Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
      const prompt = vi.spyOn(window, "prompt").mockImplementation(() => null);
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.change(screen.getByLabelText("My status for Beta placement"), { target: { value: "applied" } });
      fireEvent.click(screen.getByRole("button", { name: COPY }));

      await waitFor(() => expect(prompt).toHaveBeenCalledWith(expect.any(String), expect.stringContaining("/#t=")));
      expect(screen.queryByText("Link copied — open it on your other device.")).toBeNull();
    });

    const openLink = (tracker: Tracker): void => {
      window.location.hash = `t=${encodeTracker(tracker)}`;
    };

    it("offers to import a link's listings, counting only those on the board", () => {
      openLink({ open: "offer", other: "applied", gone: "interested" });
      render(<Board listings={listings} today={TODAY} />);
      expect(screen.getByText("Import 2 tracked listings from this link?")).not.toBeNull();
    });

    it("merges only the link's known listings into the saved tracker on Import, removes the hash and confirms", () => {
      window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify({ open: "interested", old: "applied" }));
      openLink({ open: "offer", gone: "interested" });
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.click(screen.getByRole("button", { name: "Import" }));

      expect(JSON.parse(window.localStorage.getItem(TRACKER_STORAGE_KEY) ?? "{}")).toEqual({
        open: "offer",
        old: "applied",
      });
      expect(window.location.hash).toBe("");
      expect(screen.getByText("Imported 1 listing.")).not.toBeNull();
      expect(screen.queryByRole("button", { name: "Import" })).toBeNull();
      expect((screen.getByLabelText("My status for Alpha summer scheme") as HTMLSelectElement).value).toBe("offer");
    });

    it("leaves the saved tracker alone on Dismiss and removes the hash", () => {
      window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify({ open: "interested" }));
      openLink({ open: "offer" });
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));

      expect(window.localStorage.getItem(TRACKER_STORAGE_KEY)).toBe(JSON.stringify({ open: "interested" }));
      expect(window.location.hash).toBe("");
      expect(screen.queryByText(/Import \d+ tracked/)).toBeNull();
    });

    it("silently removes a valid link whose listings are all unknown", () => {
      openLink({ gone: "interested", missing: "offer" });
      render(<Board listings={listings} today={TODAY} />);
      expect(screen.queryByRole("button", { name: "Import" })).toBeNull();
      expect(window.location.hash).toBe("");
    });

    it("does not say it imported when the save failed", () => {
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("blocked");
      });
      openLink({ open: "offer" });
      render(<Board listings={listings} today={TODAY} />);
      fireEvent.click(screen.getByRole("button", { name: "Import" }));

      expect(screen.queryByText(/^Imported/)).toBeNull();
      expect(screen.getByText(/Couldn't save your tracker/)).not.toBeNull();
    });

    it("silently removes a hash that is not a valid tracker", () => {
      window.location.hash = "t=%%%garbage";
      render(<Board listings={listings} today={TODAY} />);
      expect(screen.queryByRole("button", { name: "Import" })).toBeNull();
      expect(window.location.hash).toBe("");
    });

    it("ignores other hashes", () => {
      window.location.hash = "section";
      render(<Board listings={listings} today={TODAY} />);
      expect(screen.queryByRole("button", { name: "Import" })).toBeNull();
      expect(window.location.hash).toBe("#section");
    });
  });

  it("shows checklist progress for tracked listings only", () => {
    window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify({ open: "interested" }));
    window.localStorage.setItem(
      "labtrackr:checklist:v1",
      JSON.stringify({ open: [{ id: "cv", label: "Update your CV", done: true }, { id: "own-1", label: "Ask", done: false }] }),
    );
    render(<Board listings={listings} today={TODAY} />);
    expect(screen.getByText("1 of 2 steps done")).not.toBeNull();
    expect(screen.getAllByText(/steps done$/)).toHaveLength(1);
  });

  it("says the move link carries stages, not checklists", () => {
    window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify({ open: "interested" }));
    render(<Board listings={listings} today={TODAY} />);
    expect(screen.getByText(/checklists stay in this browser/i)).not.toBeNull();
  });

  it("offers calendar links that follow the field, type and year filters, and says what they leave out", () => {
    render(<Board listings={yearListings} today={TODAY} />);
    const apple = () => screen.getByRole("link", { name: /Apple Calendar/ }).getAttribute("href");
    expect(apple()).toBe("webcal://labtrackr.vercel.app/calendar.ics");
    fireEvent.change(screen.getByLabelText("Your year"), { target: { value: "1" } });
    expect(apple()).toBe("webcal://labtrackr.vercel.app/calendar.ics?year=1");
    expect(screen.getByRole("link", { name: /Google Calendar/ }).getAttribute("href")).toContain("year%3D1");
    expect(screen.getByText(/not your search, status, funded or tracker choices/)).not.toBeNull();
  });
});
