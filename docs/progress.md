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
- 2026-12-21: Miguel approved the issue #30 date changes and listings batch 1 (14 new); Sheet and offline copy now have 48 listings.
- 2026-12-22: Labs topic search: matches every word typed, includes field tags and related words, best matches first (rules in `lib/labs/`). Checked with 10 trial searches read by hand.
- 2026-12-22: PI shortlist on the Labs page (stage and private note, saved in the browser) and a PubMed "Papers" link per PI. The link was tried on 38 PIs and found papers for 37.
- 2026-12-22: Calendar feed at `/calendar.ics` with Apple and Google subscribe buttons on the board. Dates compared with the live Sheet for six filter combinations: all match. Not yet tried inside a real calendar app (Miguel to click Subscribe once).
- 2026-12-22: What's new page (`/new`) for the last 30 days, fed by two optional Sheet columns, `added` and `update_note`. Also fixed the menu links, which were nearly invisible in dark mode.
- 2026-12-22: Listings batch 2 (neuro and widening participation, 14 new) approved by Miguel; 62 listings.
- 2026-12-22: Listings batch 3 (other UK universities, 15 new, 9 open to first-years) approved by Miguel; 77 listings.
- 2026-12-22: Listings batch 4 (companies and research institutes, 12 new) approved by Miguel; 89 listings.
- 2026-12-29: First weekly page review (issue 43). British Pharmacological Society funding updated; Amgen Cambridge confirmed; DAAD still offline.
- 2026-12-29: Listings batches 5 to 9 (59 new: societies, open UK university schemes, environmental placements and placement years, overseas) approved by Miguel; 148 listings. Each row was found by one helper and checked against the official page by another. A further 15 schemes that only take one university's own students are checked but not added.
- 2026-12-29: Site audit (speed, phones, search, reliability), then five fixes: the board no longer slides sideways on phones, search covers field, place, type and related words, yearly schemes show "Closed for this round" after a deadline, the Open filter includes Closing soon, and Expected wording is shown in full. Caltech SURF deadline (22 Feb 2027) added to the Sheet.
- 2026-12-29: Phone layout: board listings and Labs results stack below 768px, so status, dates and research summaries show without swiping. Tested at phone sizes in a browser, not on a real phone.

## In progress
- Version 2 (`docs/PLAN-V2.md`). All features before 14 Jan are built, and the `added` and `update_note` columns are in the Sheet. Fill in `added` for every new row, and `update_note` for every change worth telling people. The listing batches are done (148 listings), so upkeep now matters more than adding: most of the 29 Dec listings have no 2027 dates yet. Next: weekly check of changed pages with Miguel, and in January and February look for adverts from AstraZeneca, Novartis, Lilly, UCB, Moderna, UK neurotech companies, Syngenta, Sanger, Quadram, Roslin, Moredun and UKHSA. Still to try: BSAC (page not found), British Ecological Society summer school (server error), Physiological Society (human check). From 14 Jan: UCL and King's PIs, and Sam reviews PRs again.

## Next
- Miguel: share the link with Sam and a few bio friends; collect one piece of feedback each.
- Upkeep in Jan-Mar: update 2027 dates in the Sheet as schemes announce them (see docs/PROJECT.md "Upkeep").
- v2 ideas (after exams): accounts for the tracker (the transfer link covers most of it), more neuro/neurotech listings.
