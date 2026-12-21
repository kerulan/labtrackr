# Progress

## Done
- 2026-12-04: Plan, schema, 25 verified launch listings, ~600 Imperial PIs for Labs.
- 2026-12-11: v1 built and merged (PRs #5-#9): board, filters, status logic, tracker, listing pages + .ics, Labs, phone layout.
- 2026-12-11: "Your year" filter + `years` column (PR #10).
- 2026-12-12: Labs research summaries for 525 of 594 PIs from public profile bios (PR #11); 4 inactive PIs removed (PR #12).
- 2026-12-12: Deployed to https://labtrackr.vercel.app (Vercel, Sheet links set, Analytics on); link-preview cards (PR #13).
- 2026-12-13: 7 new verified listings, now 32 (PR #14); launch README (PR #15); sitemap + robots, re-check of all 25 launch listings, docs (PR #16).
- 2026-12-16: weekly page check live on GitHub Actions (PR #25), `LISTINGS_CSV_URL` secret added; first manual run passed (32 baselined, Crick + ICR blocked with 403, EMBL has no readable dates). 15 Dec: added Medical Research Scotland + MRC CBU (PR #23), removed 3 duplicates (PR #24); 34 listings.
- 2026-12-13 (evening): calendar reminders + export of all tracked deadlines (PR #19); tracker transfer link, analytics drops the URL fragment (PR #20); page check script for changed official pages (PR #21).

- 2026-12-21: v2 plan saved (PR #31). Application checklist (PR #32): suggested steps by listing type on each listing's page, progress on the board, saved in the browser.

## In progress
- Version 2 (`docs/PLAN-V2.md`), started 21 Dec 2026. Waiting for Miguel's yes on two lists, both kept outside the repo until approved (nothing is in the Sheet yet):
  - Five Sheet changes from issue #30. Most urgent: Oxford Nanopore closes 8 Jan 2027; the Imperial UROP bursary is open and closes 8 Feb 2027 (Natural Sciences).
  - Listings batch 1: 14 new rows, 5 of them open to first-years.
- After his yes: update the Sheet and `data/listings.csv` (CRLF), then close issue #30. Next build: PI finder (plan step 4).

## Next
- Miguel: share the link with Sam and a few bio friends; collect one piece of feedback each.
- Upkeep in Jan-Mar: update 2027 dates in the Sheet as schemes announce them (see docs/PROJECT.md "Upkeep").
- v2 ideas (after exams): accounts for the tracker (the transfer link covers most of it), more neuro/neurotech listings.
