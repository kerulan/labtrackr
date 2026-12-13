# Progress

## Done
- 2026-12-04: Plan, schema, 25 verified launch listings, ~600 Imperial PIs for Labs.
- 2026-12-11: v1 built and merged (PRs #5-#9): board, filters, status logic, tracker, listing pages + .ics, Labs, phone layout.
- 2026-12-11: "Your year" filter + `years` column (PR #10).
- 2026-12-12: Labs research summaries for 525 of 594 PIs from public profile bios (PR #11); 4 inactive PIs removed (PR #12).
- 2026-12-12: Deployed to https://labtrackr.vercel.app (Vercel, Sheet links set, Analytics on); link-preview cards (PR #13).
- 2026-12-13: 7 new verified listings, now 32 (PR #14); launch README (PR #15); sitemap + robots, re-check of all 25 launch listings, docs (PR #16).
- 2026-12-13 (evening): calendar reminders + export of all tracked deadlines (PR #19); tracker transfer link, analytics drops the URL fragment (PR #20); page check script for changed official pages (PR #21).

## In progress
- Weekly page-check workflow: on local branch `feat/page-check-workflow`, waiting for Miguel to run `gh auth refresh -s workflow` and add the `LISTINGS_CSV_URL` Actions secret.
- 5 neuro/physiology listings verified in the browser on 13 Dec, waiting for Miguel's OK (`~/Projects/labtrackr-research-12dec/neuro_staged_13dec.csv`).
- Otherwise paused for Miguel's exams (11 and 13 Jan 2027).

## Next
- Miguel: share the link with Sam and a few bio friends; collect one piece of feedback each.
- Upkeep in Jan-Mar: update 2027 dates in the Sheet as schemes announce them (see docs/PROJECT.md "Upkeep").
- v2 ideas (after exams): accounts for the tracker (the transfer link covers most of it), more neuro/neurotech listings.
