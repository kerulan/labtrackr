import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { parseLabsCsv, parseListingsCsv } from "./parse";

export type DataSource = "sheet" | "snapshot";

const SNAPSHOT_DIR = path.join(process.cwd(), "data");
const LISTINGS_SNAPSHOT = ["listings.csv"];
const LABS_SNAPSHOT = ["labs-imperial-life-sciences.csv", "labs-imperial-medicine.csv"];

const fetchSheet = async (url: string | undefined): Promise<string | null> => {
  if (!url) return null;
  try {
    const response = await fetch(url);
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
};

const readSnapshots = (files: ReadonlyArray<string>) =>
  Promise.all(files.map((file) => readFile(path.join(SNAPSHOT_DIR, file), "utf8")));

export async function loadListings() {
  "use cache";
  cacheLife("hours");
  const sheet = await fetchSheet(process.env.LISTINGS_CSV_URL);
  const fromSheet = sheet === null ? null : parseListingsCsv(sheet);
  if (fromSheet && fromSheet.listings.length > 0) return { ...fromSheet, source: "sheet" as DataSource };
  const [snapshot] = await readSnapshots(LISTINGS_SNAPSHOT);
  return { ...parseListingsCsv(snapshot ?? ""), source: "snapshot" as DataSource };
}

export async function loadLabs() {
  "use cache";
  cacheLife("hours");
  const sheet = await fetchSheet(process.env.LABS_CSV_URL);
  const fromSheet = sheet === null ? null : parseLabsCsv(sheet);
  if (fromSheet && fromSheet.labs.length > 0) return { ...fromSheet, source: "sheet" as DataSource };
  const parsed = (await readSnapshots(LABS_SNAPSHOT)).map(parseLabsCsv);
  return {
    labs: parsed.flatMap((part) => part.labs),
    rejected: parsed.flatMap((part) => part.rejected),
    source: "snapshot" as DataSource,
  };
}
