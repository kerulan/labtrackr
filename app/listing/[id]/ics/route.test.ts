import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Listing } from "@/lib/data";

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
  opens: "2026-01-01",
  closes: "2999-02-10",
  expected: "",
  recurring: "Y",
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

const state = vi.hoisted((): { listings: ReadonlyArray<Listing> } => ({ listings: [] }));

vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("@/lib/data", () => ({
  loadListings: async () => ({ listings: state.listings, rejected: [], source: "snapshot" }),
}));

const call = async (id: string) => {
  const { GET } = await import("./route");
  return GET(new Request(`http://localhost/listing/${id}/ics`), { params: Promise.resolve({ id }) });
};

beforeEach(() => {
  state.listings = [];
});

describe("GET /listing/[id]/ics", () => {
  it("downloads a calendar file for a listing with a date ahead", async () => {
    state.listings = [makeListing()];
    const response = await call("microsoc-vacation");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/calendar; charset=utf-8");
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="microsoc-vacation.ics"');
    const body = await response.text();
    expect(body).toContain("BEGIN:VCALENDAR\r\n");
    expect(body).toContain("DTSTART;VALUE=DATE:29990210");
  });

  it("is a 404 for an unknown listing", async () => {
    state.listings = [makeListing()];
    expect((await call("nope")).status).toBe(404);
  });

  it("is a 404 when every date has passed", async () => {
    state.listings = [makeListing({ opens: "2020-01-01", closes: "2020-02-01" })];
    expect((await call("microsoc-vacation")).status).toBe(404);
  });
});
