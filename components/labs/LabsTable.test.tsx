import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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

afterEach(cleanup);

describe("LabsTable search", () => {
  it("reorders the labs by best match and says so", () => {
    render(<LabsTable labs={labs} />);
    expect(screen.queryByText(/best matches first/)).toBeNull();
    fireEvent.change(screen.getByLabelText("Search labs"), { target: { value: "synapse" } });
    expect(screen.getByText("Showing 2 of 3, best matches first")).not.toBeNull();
    expect(piOrder()).toEqual(["Dr Ben Junction", "Dr Ada Neuron"]);
  });
});
