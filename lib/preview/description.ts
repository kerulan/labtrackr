import type { Listing } from "@/lib/data";

const FUNDING_PHRASES: Readonly<Record<string, string>> = {
  Y: "Funded",
  N: "Unfunded",
  Varies: "Funding varies",
};

const fundingPhrase = (funded: string): string => FUNDING_PHRASES[funded] ?? "";

const shortLocation = (location: string): string => location.replace(/\s*\([^)]*\)/g, "").trim();

export const listingDescription = ({ organisation, funded, location }: Pick<Listing, "organisation" | "funded" | "location">): string =>
  [organisation, fundingPhrase(funded), shortLocation(location), "Open and close dates on labtrackr"]
    .filter((part) => part !== "")
    .map((part) => `${part}.`)
    .join(" ");
