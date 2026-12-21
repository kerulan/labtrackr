import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApplicationCard } from "./ApplicationCard";

const TRACKER_KEY = "labtrackr:tracker:v1";
const card = <ApplicationCard id="soc" title="Alpha studentship" type="society_bursary" />;
const track = () => window.localStorage.setItem(TRACKER_KEY, JSON.stringify({ soc: "interested" }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("ApplicationCard", () => {
  it("shows no steps until the listing is tracked, then shows them", () => {
    render(card);
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);

    fireEvent.change(screen.getByLabelText("My status for Alpha studentship"), { target: { value: "interested" } });

    expect(screen.getAllByRole("checkbox")).toHaveLength(5);
    expect(screen.getByText(/check the official page/i)).not.toBeNull();
  });

  it("works with a tracker saved before checklists existed, and leaves that tracker alone", () => {
    track();
    const before = window.localStorage.getItem(TRACKER_KEY);
    render(card);
    fireEvent.click(screen.getByLabelText("Find a supervisor"));
    expect(screen.getByText("1 of 5 done")).not.toBeNull();
    expect(window.localStorage.getItem(TRACKER_KEY)).toBe(before);
  });

  it("remembers ticks after a reload", () => {
    track();
    render(card);
    fireEvent.click(screen.getByLabelText("Find a supervisor"));
    cleanup();
    render(card);
    expect(screen.getByLabelText<HTMLInputElement>("Find a supervisor").checked).toBe(true);
  });

  it("adds my own step, clears the box and removes the step again", () => {
    track();
    render(card);
    const box = screen.getByLabelText<HTMLInputElement>("Add your own step");
    fireEvent.change(box, { target: { value: "Ask my tutor" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByLabelText("Ask my tutor")).not.toBeNull();
    expect(box.value).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "Remove step: Ask my tutor" }));
    expect(screen.queryByLabelText("Ask my tutor")).toBeNull();
  });

  it("keeps my steps if I stop tracking and start again", () => {
    track();
    render(card);
    fireEvent.click(screen.getByLabelText("Find a supervisor"));
    const select = screen.getByLabelText("My status for Alpha studentship");
    fireEvent.change(select, { target: { value: "" } });
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    fireEvent.change(select, { target: { value: "applied" } });
    expect(screen.getByText("1 of 5 done")).not.toBeNull();
  });

  it("says so when the browser won't save", () => {
    track();
    render(card);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    fireEvent.click(screen.getByLabelText("Find a supervisor"));
    expect(screen.getByText(/couldn't save/i)).not.toBeNull();
  });
});
