import { describe, expect, it, vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("@/lib/data", async () => {
  const { parseListingsCsv } = await vi.importActual<typeof import("@/lib/data/parse")>("@/lib/data/parse");
  const header =
    "id,title,organisation,type,fields,location,year_of_study,uk_or_intl,funded,funding_amount,opens,closes,expected,recurring,link,last_verified,source_type,notes,years";
  const row = 'brain,Brain scheme,Soc,industry,neuro,UK,,,Y,,,2999-02-10,,Y,https://example.org/,2026-12-21,official,,"1,2"';
  return { loadListings: async () => ({ ...parseListingsCsv(`${header}\n${row}`), source: "snapshot" }) };
});

const call = async (query: string) => {
  const { GET } = await import("./route");
  return GET(new Request(`http://localhost/calendar.ics${query}`));
};

describe("GET /calendar.ics", () => {
  it("serves the feed as a calendar, not a download, and lets the CDN keep it for an hour", async () => {
    const response = await call("?field=neuro&year=1");
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("text/calendar; charset=utf-8");
    expect(response.headers.get("Content-Disposition")).toBeNull();
    expect(response.headers.get("Cache-Control")).toBe("public, max-age=0, s-maxage=3600");
    expect(await response.text()).toContain("UID:brain-closes@labtrackr");
  });

  it("serves an empty calendar when nothing matches", async () => {
    const response = await call("?year=3");
    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain("VEVENT");
  });

  it("explains a filter it doesn't know", async () => {
    const response = await call("?year=9");
    expect(response.status).toBe(400);
    expect(await response.text()).toMatch(/filter/i);
  });
});
