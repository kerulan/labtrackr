# Decisions

Format: date, decision, why, alternatives rejected.

- 2026-12-04: Google Sheet published as CSV is the source of truth; `data/` CSVs are offline snapshots. Why: Miguel edits Sheets daily, no code needed. Rejected: JSON in the repo, a database.
- 2026-12-11: Until v1 is released, Claude reviews its own PRs (diff, tests, typecheck, lint, build) and merges with the admin bypass; Sam reviews again after v1. Why: Miguel's call, to keep momentum before exams.
- 2026-12-11: `years` column = current year of study (3-year BSc) in which a student can apply, filled only from official eligibility text. Blank = not stated and never hidden by the year filter. Why: honesty over completeness.
- 2026-12-11: Unknown `/listing/<id>` returns 200 with noindex (accepted). Why: a proxy.ts id check would wrongly 404 listings added to the Sheet after a deploy.
- 2026-12-12: Labs research summaries written in our own words from public profile bios, checked against the bio (no 6+ word copied runs). 69 PIs with no research bio keep job title + fields. Rejected: inventing summaries.
- 2026-12-12: Remove PIs whose profile says research stopped, or emeritus with no current research described (Hohenester, Rutschmann, Bain, Simpson). Emeritus with current research stay (Glen, Johnston).
- 2026-12-12: Vercel env vars set for Production only; previews use the offline CSVs.
- 2026-12-13: No LinkedIn link in the site footer. Why: traffic goes CV/LinkedIn -> site, not the reverse; GitHub link and README credit are enough.
- 2026-12-13: MRC CBU (neuro) first held back because the official page only shows the 2025 round. 2026-12-15: listed as Dates TBC on Miguel's approval; the notes say no new round is announced.
- 2026-12-15: Duplicate check before adding listings: BPS, EPS and Anatomical Society were re-added under new ids by mistake (PR #23) and removed; the original ids were kept because links and trackers use them. Check the Sheet for the organisation name before adding a row.
- 2026-12-13: Tracker moves between devices with a copy-link (tracker in the URL fragment, never sent to the server; analytics strips it) instead of accounts. No sign-up, no personal data stored.
- 2026-12-13: Page check only reports changes (a GitHub issue); it never edits listings. Dates still go in the Sheet by hand after checking the official page.
- 2026-12-21: Version 2 plan approved after a quiz (`docs/PLAN-V2.md`). Main goal is the best data: about 100 verified listings by 31 Jan 2027, a target and not a quota. Batch order: Year 1 eligible, neuro/neurotech, other UK universities, biotech. Why: most schemes announce dates in January to March. Rejected: filling the number with listings that fail the checks.
- 2026-12-21: New listings are checked by Claude, skimmed by Miguel in batches of 10 to 15, and only then added to the Sheet. Why: the Sheet publishes straight to the public site.
- 2026-12-21: **Temporary review rule, ends 13 Jan 2027 (inclusive):** Claude reviews its own PRs (diff, tests, typecheck, lint, build) and merges with the admin bypass, then turns `enforce_admins` back on. From 14 Jan 2027 Sam (`s-stevenson2025`) reviews. Why: Miguel is revising for exams on 11 and 13 January.
- 2026-12-21: First new feature is an application checklist with suggested steps by listing type, saved in the browser. Then the PI finder (topic search, shortlist with notes, recent-papers link), a calendar feed and a What's new page. UCL and King's PIs wait until 14 Jan 2027.
- 2026-12-21: Deadline alerts come from a calendar feed people subscribe to. Rejected: emails, accounts and any stored personal data. The feed follows filters, not the tracker, because tracker choices would have to be sent to the server.
- 2026-12-21: Claude checks changed official pages each week and Miguel confirms the edits. Drop this if it becomes too much; remove weak listings instead of leaving old dates up.
- 2026-12-22: Typos in the `added` and `update_note` columns are ignored instead of rejecting the row. Why: they only feed the What's new page, and a typo there must never hide a real listing.
- 2026-12-29: A yearly scheme shows "Closed for this round" for 180 days after its deadline, then goes back to Dates TBC. Expected text still wins if the Sheet has it. Why: "Dates TBC" the day after a deadline looked as if the dates were still to come. Replaces the 11 Dec rule (straight to Dates TBC).
- 2026-12-29: Board search uses the same rules as the Labs search (`lib/search/`): every word must match the title, organisation, field, place or type, and related words count for the title and field only. Notes are still not searched, and neither is the General tag (typing "gene" would match it). Why: "immunology" found nothing and "ecology" found 1 of 30.
- 2026-12-29: On phones the board and Labs restyle the same table with CSS instead of drawing separate cards. Why: a second copy would send every listing twice and could drift from the table. The table roles are written out because changing `display` can make screen readers forget it is a table.
