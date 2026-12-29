# labtrackr: project context (read with CLAUDE.md)

## What this is
A Trackr-style board of science internships, bursaries and research placements for UK biology undergraduates (Imperial first). Covers **all fields of biology** (no non-bio subjects); microbiology and neuro/neurotech are Miguel's own priority. Each listing shows open and close dates and a computed status.
Built by Miguel (owner; first-year BSc Biological Sciences, Imperial) with Sam (collaborator, GitHub `s-stevenson2025`). Miguel is not an experienced programmer, so explain setup steps and don't assume web-dev knowledge.

## Repo state (13 Dec 2026): v1 LIVE
**Live at https://labtrackr.vercel.app** (Vercel Hobby, team `kerualn`, project `labtrackr`; every merge to `main` auto-deploys). Env vars `LISTINGS_CSV_URL` and `LABS_CSV_URL` are set for Production only, so preview deployments use the offline CSVs.
Shipped: board with filters (field, type, status, your year, funded, my tracker), search and sort; listing pages with `.ics`; Labs (594 Imperial PIs with research summaries); link-preview cards; sitemap + robots; Vercel Analytics. 32 listings (25 launch + 7 added 13 Dec), all checked against official pages.
Paused for Miguel's exams (11 and 13 Jan 2027). Pick up after that: see "Upkeep" and "v2 ideas" below.
- `app/`: pages (Next.js 16 App Router). `components/`: UI by area. `lib/`: logic by area (see `lib/README.md`).
- `data/`: launch listings and the Imperial PI lists. The Google Sheet "labtrackr data" is the source of truth; these CSVs are the offline fallback the site uses if the Sheet can't be fetched.
- `docs/`: plan, research notes, setup and deploy guides.
- Next 16 differs from older Next.js: read `node_modules/next/dist/docs/` before writing app code (see `AGENTS.md`). Data caching uses `'use cache'` + `cacheLife`, not `fetch(..., { next: { revalidate } })`. Today's date is read only on the server, after `await connection()` inside `<Suspense>`.
- Commands: `npm run dev` (local site), `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Known issues (v1)
- An unknown `/listing/<id>` shows the not-found page with `noindex` but HTTP 200. Accepted for v1: with Cache Components the shell streams before `notFound()` runs, and the only fix (a `proxy.ts` id check) would wrongly 404 listings added to the Sheet after a deploy. `noindex` keeps these out of search results.
- Labs `research_summary`: 525 of 594 are one-line summaries written on 12 Dec 2026 from each PI's public Imperial profile bio (own wording, checked against the bio). The other 69 profiles have no usable bio, so they still show the job title and research fields. `lab_name` is still empty.
- Footer LinkedIn link is deliberately off (`SITE.linkedinUrl` is null); Miguel decided it isn't needed.

## Upkeep (about 1 hour a month)
- Jan-Mar is when most schemes announce dates. Open each listing's official link, and when a page states a 2027 date, put it in the Sheet's `opens`/`closes` and update `last_verified`. The site picks it up within about an hour; no deploy needed.
- After big edits, refresh `data/listings.csv` from the Sheet (File > Download > CSV) and commit it, so the offline copy stays close.
- Watch for new schemes via the Suggest-a-listing form responses.

### Page check (weekly, automatic)
- **What it does:** every Monday at 07:00 UTC the GitHub Action "Check official pages" (`.github/workflows/check-pages.yml`, script `scripts/check-pages.ts`, logic in `lib/pagecheck/`) opens every listing's official link, pulls out the date mentions and status wording ("applications open", "now closed", "deadline"...) and compares them with last week's. If anything changed it opens one GitHub issue called "Official pages changed — re-check these listings" (or adds a comment to it if it is still open) listing the listings and what was added or removed. The same issue text also lists pages that block bots (401/403/429) or that `robots.txt` disallows ("check by hand"), pages that wouldn't load, and pages with no dates or status text at all ("Nothing to track": they may be built by JavaScript, so the check can't see them). The script respects `robots.txt` (an unreachable one counts as "don't crawl") and waits 1 second between requests.
- **It never edits data.** It only tells you which Sheet rows to re-check by hand; you read the official page and update `opens`/`closes`/`last_verified` yourself.
- **Run it by hand:** GitHub > Actions tab > Check official pages > Run workflow. Or locally, from the repo root: `node scripts/check-pages.ts` (Node 24 or newer). It writes `.pagecheck/report.md` and remembers pages in `.pagecheck/fingerprints.json` (gitignored). The first run only records a baseline, so it reports no changes.
- **Which listings it reads:** the Sheet's published CSV if the Actions **secret** `LISTINGS_CSV_URL` is set (Settings > Secrets and variables > Actions > Secrets; a secret so the link is masked in logs), otherwise `data/listings.csv`. If the Sheet can't be fetched or has no usable rows it falls back to `data/listings.csv`.
- **Where last week's state lives:** each successful run uploads `.pagecheck/` as the artifact `pagecheck-state` (kept 90 days) and the next run downloads it from the latest successful run. The artifact is uploaded only after the issue was posted, so a failed issue post means the same changes are reported again next time. If the state can't be found, the report starts with "Baseline missing — all pages re-baselined this week" and nothing is compared until the following week.

## v2 ideas (after exams, if wanted)
- Deadline reminders (email or calendar alerts) for tracked listings.
- Accounts so the tracker syncs across devices (e.g. Supabase).
- More neuro/neurotech listings; MRC CBU (Cambridge) if its summer scheme reopens.
- Change detection beyond the weekly page check: e.g. email alerts, or checking Labs pages too.

## Collaboration
Work on a branch and open a pull request into `main`; don't push straight to `main`. Pull before you start a session.
- **Review rule until v1 ships (Miguel, 11 Dec 2026):** Claude reviews its own PRs (diff, tests, typecheck, lint, build) and merges them; Sam is not asked to review.
- **Temporary rule, 21 Dec 2026 to 13 Jan 2027 inclusive:** Claude reviews and merges its own PRs while Miguel revises for exams (see `decisions.md`).
- **Otherwise (from 14 Jan 2027):** every PR needs the *other* person's approval before merging. Claude's/Miguel's PRs are reviewed by Sam (`s-stevenson2025`); Sam's PRs are reviewed by Miguel (`kerulan`).
- Keep PRs small, one change each, so reviews are quick.

## Stack
Next.js (App Router, TypeScript) + Tailwind, deployed on Vercel (free Hobby plan, `labtrackr.vercel.app`), public GitHub repo, Vercel Analytics.
Data comes from a Google Sheet ("labtrackr data") published as CSV. There are two tabs, read through the `LISTINGS_CSV_URL` and `LABS_CSV_URL` env vars. The app caches them for about an hour (`'use cache'` + `cacheLife('hours')`), and falls back to `data/listings.csv` and the two `data/labs-*.csv` files if the env var is missing or a fetch fails.

## Data rules (non-negotiable)
- Every listing links to its **official** page and has a `last_verified` date. Third-party sources are marked in `source_type` and get a badge in the UI.
- `opens` and `closes` are filled only when verified for the current cycle. Otherwise use the `expected` text (quoted from the official page) or leave it blank, which shows **Dates TBC**.
- Never invent dates, eligibility or URLs. Never auto-publish scraped dates.
- The Labs tab holds public information only (PI, lab page, research area). No private rankings or contact plans.

## Listings columns
`id, title, organisation, type, fields, location, year_of_study, uk_or_intl, funded, funding_amount, opens, closes, expected, recurring, link, last_verified, source_type, notes, years, added, update_note`
- `type`: uni_scheme | society_bursary | international | industry
- `fields`: comma-separated, from microbiology, neuro, neurotech, biochem, cell-developmental, computational, ecology, engineering-biology, evolution, genetics, infection-immunity, plant, structural, physiology-pharmacology, cancer, cardio-respiratory, metabolism-endocrine, general
  - The Labs tags match Imperial Life Sciences' 10 research themes. A filter for "microbiology" should also show `infection-immunity` labs (decide this in the UI).
- `recurring`: Y | N | rolling
- `years`: comma-separated current year of study (3-year BSc) in which a student can apply, e.g. `1,2,3` or `2`. Fill only from the official eligibility text; leave blank when the page doesn't say (blank listings are never hidden by the year filter).
- `added` (optional): the day the listing went on the site. `update_note` (optional): the latest change worth telling people, as `YYYY-MM-DD: what changed`, for example `2027-01-06: Deadline confirmed`. Overwrite the old note each time. Both only feed the What's new page; a typo there is ignored and never hides the listing.
- Dates use the format YYYY-MM-DD.

## Labs columns
`id, pi_name, lab_name, department, section, institution, fields, research_summary, lab_link, takes_undergrads, last_verified, notes`
- Public info only. Contact emails, fit-rankings and outreach notes live in the gitignored `private/` folder and are **never committed**.

## Status logic (`lib/status/status.ts`, pure function, unit-tested with Vitest)
Statuses: Closing soon (closes in 7 days or less), Open, Opening soon (opens in 30 days or less), Upcoming, Expected (from `expected` text), Rolling, Dates TBC, Closed.
Rules:
- Closed + recurring: shows Expected if there's `expected` text. Otherwise it shows "Closed for this round" for 180 days after the deadline, then Dates TBC.
- The board's Open filter also keeps Closing soon listings, because you can still apply to them.
- Opens past and no closes: shows "Open (closing date TBC)".
- Closes future and no opens: shows Open or Closing soon.
Default sort: Closing soon → Open → Opening soon → Upcoming → Expected → Rolling → TBC → Closed, then by closing date within each group. When someone sorts by a date column, a yearly scheme whose round is over counts as having no date, so it comes last.

## v1 features
Board with search, filters (field, type, year, funded, status) and sortable columns. Labs tab. A detail page per listing. `.ics` download. A tracker saved in the browser (localStorage: Interested, Applied, Interview, Offer, Rejected). An application checklist per tracked listing (suggested steps, also browser-only, under `labtrackr:checklist:v1`; the move-device link does not carry it). On Labs: topic search with related words, a PI shortlist with private notes (browser-only, `labtrackr:shortlist:v1`) and a PubMed search link. A calendar feed people can subscribe to (`/calendar.ics`, filtered by field, type and year). A What's new page (`/new`) covering the last 30 days. A "Suggest a listing" link to a Google Form. "Built by Miguel" footer linking to LinkedIn and GitHub, with no Imperial branding.
Laptop-first table layout. Below 768px wide the same tables turn into stacked blocks (nothing scrolls sideways), and the board gets a "Sort by" menu.

## Working style
Be direct, give one recommendation, and check official sources before stating facts. Run `npm test` and `npm run build` before every deploy.
