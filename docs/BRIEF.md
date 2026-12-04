# labtrackr: project brief

> Snapshot of the Claude Docs page "labtrackr: project brief" (https://claude.ai/artifact/4LCYDJwtXMufk917rknt1w), taken 4 Dec 2026. The doc is the original: edit it there, then refresh this copy.

## What it is
A Trackr-style website listing **science internships, bursaries and research placements** for UK biology undergraduates, starting with Imperial students. The focus is microbiology and neuro/neurotech. Each listing shows its open and close dates and a live status (Open, Closing soon, Opening soon, Expected, Dates TBC, Closed), and the board can be filtered by field, type, year of study and funding.

**Why:** science opportunities are scattered across university, society, industry and lab pages, and many have short once-a-year windows. Finance students have Trackr; science students don't have an equivalent.

## What v1 includes
- A filterable, searchable board sorted by deadline, plus a separate **Labs** tab for PIs who take undergraduates
- A detail page per listing, an add-to-calendar (.ics) button, and a personal tracker saved in the browser (Interested / Applied / Offer…), with no login needed
- A "Suggest a listing" form for other students
- **Data honesty:** every listing links to its official page and shows a "last verified" date. Unconfirmed dates show as "Dates TBC", never as a guess.

## How it's built
Next.js + Tailwind, hosted free on Vercel (labtrackr.vercel.app), with a public GitHub repo. Listings live in a Google Sheet, so they can be edited without code, and the site refreshes from it hourly.

## Progress so far
- Planning is done: scope, design and stack are agreed
- **25 launch listings researched and verified** against official pages. They include Imperial UROP, the Microbiology, Genetics, Biochemical, Anatomical and Pharmacological Societies, the Royal Microscopical Society, Amgen Scholars Europe, DAAD RISE, EMBL, GSK, AstraZeneca and Pfizer.
- Finding: most schemes exclude first-years. UROP and a few industry programmes are the main options for summer 2027.

## Timeline
| Date | Step |
|---|---|
| Wed 9 Dec | Setup: install tools, create the Sheet and the suggestion form |
| Wed 16 Dec | Map Imperial microbiology and neuro PIs, which feeds the Labs tab |
| Thu 17 Dec | Build and deploy v1 (4-hour session) |
| Later | Accounts and synced tracker, deadline alerts, contributions from other students |

## How you can help
Try it once it's live, tell me about any scheme that's missing (or use the suggest form), and flag anything that looks out of date.
