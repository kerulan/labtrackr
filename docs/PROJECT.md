# labtrackr: project context (read with CLAUDE.md)

## What this is
A Trackr-style board of science internships, bursaries and research placements for UK biology undergraduates (Imperial first). Covers **all fields of biology** (no non-bio subjects); microbiology and neuro/neurotech are Miguel's own priority. Each listing shows open and close dates and a computed status.
Built by Miguel (owner; first-year BSc Biological Sciences, Imperial) with Sam (collaborator, GitHub `s-stevenson2025`). Miguel is not an experienced programmer, so explain setup steps and don't assume web-dev knowledge.

## Repo state (11 Dec 2026)
v1 is built and merged to `main` (PRs #5–#8): board, listing detail pages, `.ics` download, Labs tab, header/footer, Vercel Analytics. Not deployed yet: see `docs/DEPLOY.md`.
- `app/`: pages (Next.js 16 App Router). `components/`: UI by area. `lib/`: logic by area (see `lib/README.md`).
- `data/`: launch listings and the Imperial PI lists. The Google Sheet "labtrackr data" is the source of truth; these CSVs are the offline fallback the site uses if the Sheet can't be fetched.
- `docs/`: plan, research notes, setup and deploy guides.
- Next 16 differs from older Next.js: read `node_modules/next/dist/docs/` before writing app code (see `AGENTS.md`). Data caching uses `'use cache'` + `cacheLife`, not `fetch(..., { next: { revalidate } })`. Today's date is read only on the server, after `await connection()` inside `<Suspense>`.
- Commands: `npm run dev` (local site), `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Known issues (v1)
- An unknown `/listing/<id>` shows the not-found page with `noindex` but HTTP 200. Accepted for v1: with Cache Components the shell streams before `notFound()` runs, and the only fix (a `proxy.ts` id check) would wrongly 404 listings added to the Sheet after a deploy. `noindex` keeps these out of search results.
- Labs `research_summary`: 528 of 598 are one-line summaries written on 12 Dec 2026 from each PI's public Imperial profile bio (own wording, checked against the bio). The other 70 profiles have no usable bio, so they still show the job title and research fields. `lab_name` is still empty.
- Footer LinkedIn link is hidden until `SITE.linkedinUrl` in `lib/site/index.ts` is set.

## Collaboration
Work on a branch and open a pull request into `main`; don't push straight to `main`. Pull before you start a session.
- **Review rule until v1 ships (Miguel, 11 Dec 2026):** Claude reviews its own PRs (diff, tests, typecheck, lint, build) and merges them; Sam is not asked to review.
- **After v1:** every PR needs the *other* person's approval before merging. Claude's/Miguel's PRs are reviewed by Sam (`s-stevenson2025`); Sam's PRs are reviewed by Miguel (`kerulan`).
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
`id, title, organisation, type, fields, location, year_of_study, uk_or_intl, funded, funding_amount, opens, closes, expected, recurring, link, last_verified, source_type, notes, years`
- `type`: uni_scheme | society_bursary | international | industry
- `fields`: comma-separated, from microbiology, neuro, neurotech, biochem, cell-developmental, computational, ecology, engineering-biology, evolution, genetics, infection-immunity, plant, structural, physiology-pharmacology, cancer, cardio-respiratory, metabolism-endocrine, general
  - The Labs tags match Imperial Life Sciences' 10 research themes. A filter for "microbiology" should also show `infection-immunity` labs (decide this in the UI).
- `recurring`: Y | N | rolling
- `years`: comma-separated current year of study (3-year BSc) in which a student can apply, e.g. `1,2,3` or `2`. Fill only from the official eligibility text; leave blank when the page doesn't say (blank listings are never hidden by the year filter).
- Dates use the format YYYY-MM-DD.

## Labs columns
`id, pi_name, lab_name, department, section, institution, fields, research_summary, lab_link, takes_undergrads, last_verified, notes`
- Public info only. Contact emails, fit-rankings and outreach notes live in the gitignored `private/` folder and are **never committed**.

## Status logic (`lib/status/status.ts`, pure function, unit-tested with Vitest)
Statuses: Closing soon (closes in 7 days or less), Open, Opening soon (opens in 30 days or less), Upcoming, Expected (from `expected` text), Rolling, Dates TBC, Closed.
Rules:
- Closed + recurring: shows Expected if there's `expected` text, otherwise Dates TBC.
- Opens past and no closes: shows "Open (closing date TBC)".
- Closes future and no opens: shows Open or Closing soon.
Default sort: Closing soon → Open → Opening soon → Upcoming → Expected → Rolling → TBC → Closed, then by closing date within each group.

## v1 features
Board with search, filters (field, type, year, funded, status) and sortable columns. Labs tab. A detail page per listing. `.ics` download. A tracker saved in the browser (localStorage: Interested, Applied, Interview, Offer, Rejected). A "Suggest a listing" link to a Google Form. "Built by Miguel" footer linking to LinkedIn and GitHub, with no Imperial branding.
Laptop-first table layout, which must still work on phones.

## Working style
Be direct, give one recommendation, and check official sources before stating facts. Run `npm test` and `npm run build` before every deploy.
