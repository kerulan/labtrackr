import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Lab } from "@/lib/data";
import { LabsTable } from "./LabsTable";

const makeLab = (overrides: Partial<Lab>): Lab => ({
  id: "x",
  piName: "Dr X",
  labName: "",
  department: "Life Sciences",
  section: "",
  institution: "Imperial College London",
  fields: [],
  researchSummary: "",
  labLink: "https://profiles.imperial.ac.uk/x",
  takesUndergrads: "",
  lastVerified: "2026-12-04",
  notes: "",
  ...overrides,
});

const labs = [
  makeLab({ id: "a", piName: "Dr Ada Neuron", researchSummary: "How neurons talk" }),
  makeLab({ id: "b", piName: "Dr Ben Junction", researchSummary: "How a synapse forms" }),
  makeLab({ id: "c", piName: "Dr Cat Kidney", researchSummary: "Kidney disease" }),
];

const piOrder = () => screen.getAllByText(/^Dr /).map((element) => element.textContent);

const KEY = "labtrackr:shortlist:v1";
const saveAs = (pi: string, stage: string) =>
  fireEvent.change(screen.getByLabelText(`My list: ${pi}`), { target: { value: stage } });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("LabsTable search", () => {
  it("reorders the labs by best match and says so", () => {
    render(<LabsTable labs={labs} />);
    expect(screen.queryByText(/best matches first/)).toBeNull();
    fireEvent.change(screen.getByLabelText("Search labs"), { target: { value: "synapse" } });
    expect(screen.getByText("Showing 2 of 3, best matches first")).not.toBeNull();
    expect(piOrder()).toEqual(["Dr Ben Junction", "Dr Ada Neuron"]);
  });
});

describe("LabsTable on a phone, where rows are stacked", () => {
  it("spells out every table role, because stacking the rows can make a browser forget it is a table", () => {
    render(<LabsTable labs={labs} />);
    const parts = screen.getByRole("table").querySelectorAll("thead, tbody, tr, th, td");
    expect(Array.from(parts).filter((part) => !part.hasAttribute("role"))).toEqual([]);
    expect(screen.getByRole("table").getAttribute("role")).toBe("table");
  });

  it("gives the notes about privacy and shared names before the long list", () => {
    render(<LabsTable labs={labs} />);
    const note = screen.getByText(/may include people with the same name/);
    expect(note.compareDocumentPosition(screen.getByRole("table")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("LabsTable shortlist", () => {
  it("offers a note once a PI is saved, and remembers both after a reload", () => {
    render(<LabsTable labs={labs} />);
    expect(screen.queryByLabelText("Private note: Dr Ada Neuron")).toBeNull();
    saveAs("Dr Ada Neuron", "reading");
    fireEvent.change(screen.getByLabelText("Private note: Dr Ada Neuron"), { target: { value: "Email in May" } });
    cleanup();
    render(<LabsTable labs={labs} />);
    expect(screen.getByLabelText<HTMLSelectElement>("My list: Dr Ada Neuron").value).toBe("reading");
    expect(screen.getByLabelText<HTMLTextAreaElement>("Private note: Dr Ada Neuron").value).toBe("Email in May");
  });

  it("can show only my shortlist, and counts it", () => {
    render(<LabsTable labs={labs} />);
    saveAs("Dr Cat Kidney", "emailed");
    fireEvent.click(screen.getByLabelText("My shortlist only (1)"));
    expect(piOrder()).toEqual(["Dr Cat Kidney"]);
  });

  it("explains an empty shortlist", () => {
    render(<LabsTable labs={labs} />);
    fireEvent.click(screen.getByLabelText("My shortlist only (0)"));
    expect(screen.getByText(/shortlist is empty/)).not.toBeNull();
  });

  it("asks before removing a PI that has a note, and keeps it if I say no", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ a: { stage: "reading", note: "Email in May" } }));
    const ask = vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<LabsTable labs={labs} />);
    saveAs("Dr Ada Neuron", "");
    expect(ask).toHaveBeenCalledOnce();
    expect(screen.getByLabelText<HTMLTextAreaElement>("Private note: Dr Ada Neuron").value).toBe("Email in May");
    ask.mockReturnValue(true);
    saveAs("Dr Ada Neuron", "");
    expect(screen.queryByLabelText("Private note: Dr Ada Neuron")).toBeNull();
  });

  it("removes a PI without a note straight away", () => {
    const ask = vi.spyOn(window, "confirm");
    render(<LabsTable labs={labs} />);
    saveAs("Dr Ada Neuron", "reading");
    saveAs("Dr Ada Neuron", "");
    expect(ask).not.toHaveBeenCalled();
    expect(screen.getByLabelText("My shortlist only (0)")).not.toBeNull();
  });

  it("says so when the browser won't save", () => {
    render(<LabsTable labs={labs} />);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    saveAs("Dr Ada Neuron", "reading");
    expect(screen.getByRole("alert").textContent).toMatch(/couldn't save/i);
  });

  it("links each PI to a papers search, with a warning about shared names", () => {
    render(<LabsTable labs={labs} />);
    expect(screen.getByLabelText(/Recent papers by Dr Ada Neuron/).getAttribute("href")).toContain("pubmed.ncbi.nlm.nih.gov");
    expect(screen.getByText(/may include people with the same name/)).not.toBeNull();
  });
});
