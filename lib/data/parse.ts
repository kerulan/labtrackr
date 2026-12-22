import Papa from "papaparse";
import { z } from "zod";

const trimmed = z.string().trim();
const required = trimmed.min(1);

const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const isWebAddress = (value: string) => {
  if (!/^https?:\/\//.test(value)) return false;
  return URL.canParse(value);
};

const date = trimmed.refine(isRealDate);
const optionalDate = trimmed.refine((value) => value === "" || isRealDate(value));
const webAddress = trimmed.refine(isWebAddress);
const tagList = trimmed.transform((value) =>
  value
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag !== ""),
);

export const STUDY_YEARS = [1, 2, 3] as const;
export type StudyYear = (typeof STUDY_YEARS)[number];

const isStudyYear = (value: number): value is StudyYear => STUDY_YEARS.some((year) => year === value);

const yearTokens = (value: string): ReadonlyArray<string> =>
  value
    .split(",")
    .map((token) => token.trim())
    .filter((token) => token !== "");

const yearList = z
  .string()
  .default("")
  .pipe(trimmed)
  .refine((value) => yearTokens(value).every((token) => /^\d$/.test(token) && isStudyYear(Number(token))))
  .transform((value) =>
    STUDY_YEARS.filter((year) => yearTokens(value).includes(String(year))),
  );

/** These two columns only feed the What's new page, so a typo in them is ignored instead of hiding the listing. */
const forgivingDate = z
  .string()
  .default("")
  .pipe(trimmed)
  .transform((value) => (isRealDate(value) ? value : ""));

const datedNote = z
  .string()
  .default("")
  .pipe(trimmed)
  .transform((value) => {
    const [, noteDate = "", text = ""] = /^(\d{4}-\d{2}-\d{2}):\s*([\s\S]+)$/.exec(value) ?? [];
    return isRealDate(noteDate) ? { date: noteDate, text } : null;
  });

export const LISTING_TYPES = ["uni_scheme", "society_bursary", "international", "industry"] as const;

const listingRowSchema = z
  .object({
    id: required,
    title: required,
    organisation: required,
    type: trimmed.pipe(z.enum(LISTING_TYPES)),
    fields: tagList,
    location: trimmed,
    year_of_study: trimmed,
    uk_or_intl: trimmed,
    funded: trimmed,
    funding_amount: trimmed,
    opens: optionalDate,
    closes: optionalDate,
    expected: trimmed,
    recurring: trimmed.pipe(z.enum(["Y", "N", "rolling"])),
    link: webAddress,
    last_verified: date,
    source_type: trimmed,
    notes: trimmed,
    years: yearList,
    added: forgivingDate,
    update_note: datedNote,
  })
  .transform((row) => ({
    id: row.id,
    title: row.title,
    organisation: row.organisation,
    type: row.type,
    fields: row.fields,
    location: row.location,
    yearOfStudy: row.year_of_study,
    ukOrIntl: row.uk_or_intl,
    funded: row.funded,
    fundingAmount: row.funding_amount,
    opens: row.opens,
    closes: row.closes,
    expected: row.expected,
    recurring: row.recurring,
    link: row.link,
    lastVerified: row.last_verified,
    sourceType: row.source_type,
    thirdParty: row.source_type.toLowerCase().startsWith("third-party"),
    notes: row.notes,
    years: row.years,
    added: row.added,
    update: row.update_note,
  }));

const labRowSchema = z
  .object({
    id: required,
    pi_name: required,
    lab_name: trimmed,
    department: trimmed,
    section: trimmed,
    institution: trimmed,
    fields: tagList,
    research_summary: trimmed,
    lab_link: webAddress,
    takes_undergrads: trimmed,
    last_verified: date,
    notes: trimmed,
  })
  .transform((row) => ({
    id: row.id,
    piName: row.pi_name,
    labName: row.lab_name,
    department: row.department,
    section: row.section,
    institution: row.institution,
    fields: row.fields,
    researchSummary: row.research_summary,
    labLink: row.lab_link,
    takesUndergrads: row.takes_undergrads,
    lastVerified: row.last_verified,
    notes: row.notes,
  }));

export type Listing = z.infer<typeof listingRowSchema>;
export type ListingType = Listing["type"];
export type Lab = z.infer<typeof labRowSchema>;
export type RejectedRow = { readonly id: string; readonly columns: ReadonlyArray<string> };

const readRows = (csvText: string): ReadonlyArray<Record<string, string>> =>
  Papa.parse<Record<string, string>>(csvText, { header: true, skipEmptyLines: "greedy" }).data.filter((row) =>
    Object.values(row).some((value) => value.trim() !== ""),
  );

const parseWith = <Row>(schema: z.ZodType<Row>, csvText: string) =>
  readRows(csvText).reduce<{ readonly rows: ReadonlyArray<Row>; readonly rejected: ReadonlyArray<RejectedRow> }>(
    (result, raw) => {
      const parsed = schema.safeParse(raw);
      if (parsed.success) return { ...result, rows: [...result.rows, parsed.data] };
      const columns = [...new Set(parsed.error.issues.map((issue) => String(issue.path[0])))];
      return { ...result, rejected: [...result.rejected, { id: (raw.id ?? "").trim(), columns }] };
    },
    { rows: [], rejected: [] },
  );

export const parseListingsCsv = (csvText: string) => {
  const { rows, rejected } = parseWith(listingRowSchema, csvText);
  return { listings: rows, rejected };
};

export const parseLabsCsv = (csvText: string) => {
  const { rows, rejected } = parseWith(labRowSchema, csvText);
  return { labs: rows, rejected };
};
