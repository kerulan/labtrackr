import { describe, expect, it } from "vitest";
import { recentPapersLink } from "./papers";

const searchFor = (name: string) => new URL(recentPapersLink(name)).searchParams.get("term");

describe("recentPapersLink", () => {
  it("searches PubMed for the surname and initial at Imperial, newest first", () => {
    const link = new URL(recentPapersLink("Dr Rachel Edgar"));
    expect(link.origin).toBe("https://pubmed.ncbi.nlm.nih.gov");
    expect(link.searchParams.get("sort")).toBe("date");
    expect(searchFor("Dr Rachel Edgar")).toBe("(Edgar R[Author]) AND Imperial College[Affiliation]");
  });

  it.each([
    ["Professor Nick Franks FMedSci FRS", "Franks N[Author]"],
    ["Professor Iain McNeish, FMedSci", "McNeish I[Author]"],
    ["Mr Taimur Shah, MBBS, BSc, FRCS (Urol), PhD", "Shah T[Author]"],
    ["Dr Julie A K McDonald PhD", "McDonald J[Author]"],
    ["Professor Lord Ara Darzi, PC KBE FRS", "Darzi A[Author]"],
    ["UNKNOWN Candice Roufosse", "Roufosse C[Author]"],
    ["Professor Cristina Banks-Leite", "Banks-Leite C[Author]"],
    ["Professor Declan O'Regan", "O'Regan D[Author]"],
  ])("leaves out titles, middle initials and letters after the name: %s", (name, author) => {
    expect(searchFor(name)).toBe(`(${author}) AND Imperial College[Affiliation]`);
  });

  it("tries each way of splitting a longer surname", () => {
    expect(searchFor("Professor Simone Di Giovanni")).toBe(
      "(Di Giovanni S[Author] OR Giovanni S[Author]) AND Imperial College[Affiliation]",
    );
  });

  it("also tries the formal first name behind a common short one", () => {
    expect(searchFor("Professor Bill Wisden FMedSci FRS")).toBe(
      "(Wisden B[Author] OR Wisden W[Author]) AND Imperial College[Affiliation]",
    );
  });
});
