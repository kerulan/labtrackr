const TITLES: ReadonlySet<string> = new Set(["Professor", "Prof", "Dr", "Mr", "Mrs", "Ms", "Miss", "Lord", "Sir", "Dame", "UNKNOWN"]);
const LETTERS_AFTER_NAME = /^(?:[A-Z]{2,}[a-z]*|FMedSci|PhD|DPhil|BSc|MSc)$/;
const MIDDLE_INITIAL = /^[A-Z]\.?$/;

/** Papers are usually signed with the formal first name, so its initial is tried as well. */
const FORMAL_INITIALS: Readonly<Record<string, string>> = { Bill: "W", Bob: "R", Tony: "A", Liz: "E", Ted: "E", Dick: "R" };

const nameParts = (piName: string): ReadonlyArray<string> =>
  piName
    .split(/[,(]/)[0]
    .split(/\s+/)
    .filter((part) => part !== "" && !TITLES.has(part) && !LETTERS_AFTER_NAME.test(part) && !MIDDLE_INITIAL.test(part));

/** "Simone Di Giovanni" could be filed under "Di Giovanni" or "Giovanni", so both are searched. */
const authorTerms = (piName: string): ReadonlyArray<string> => {
  const [first = "", ...rest] = nameParts(piName);
  if (rest.length === 0) return [`${first}[Author]`];
  const formalInitial = FORMAL_INITIALS[first];
  const initials = [first.charAt(0), ...(formalInitial === undefined ? [] : [formalInitial])];
  return rest.flatMap((_, index) => initials.map((initial) => `${rest.slice(index).join(" ")} ${initial}[Author]`));
};

/** A PubMed search, not a verified list: people who share a name at Imperial are mixed together. */
export const recentPapersLink = (piName: string): string => {
  const link = new URL("https://pubmed.ncbi.nlm.nih.gov/");
  link.searchParams.set("term", `(${authorTerms(piName).join(" OR ")}) AND Imperial College[Affiliation]`);
  link.searchParams.set("sort", "date");
  return link.href;
};
