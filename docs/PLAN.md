# labtrackr: v1 build plan

## Context
Science internships, bursaries and research placements are scattered across university, society, international, industry and PI lab pages, and many have short once-a-year windows. labtrackr puts them in one Trackr-style board with live status. Miguel is user #1 (UROP, Amgen, bursaries). It also adds CV value on both tracks: a shipped product, a public repo and real users. Decisions come from the 4 Dec kick-off quiz. This is a greenfield project with no existing code.

**Locked decisions:** Imperial bio students first. **All fields of biology** (widened 4 Dec when Sam joined; was micro + neuro only). Micro and neuro stay Miguel's personal priority. No non-bio subjects (e.g. physics). All 4 types (uni scheme / society bursary / international / industry), plus PI labs on a separate tab. Data lives in a Google Sheet published as CSV, refreshed hourly. Laptop-first clean table UI. Next.js + Tailwind on Vercel, free `labtrackr.vercel.app`, public GitHub repo. Footer reads "Built by Miguel" and links to LinkedIn and GitHub (no Imperial branding). Vercel Analytics.

---

## Phase A: Pre-flight (one ~30 min session, 9–15 Dec, after the BDC test on 8 Dec)
Miguel does these steps with my guidance, one at a time:
1. **Install Node.js LTS** using the official macOS installer from nodejs.org. This avoids Homebrew, which isn't installed. Check it with `node -v` and `npm -v`.
2. **Install the GitHub CLI** (`gh`) from cli.github.com, then run `gh auth login`. This lets me create and push the repo.
3. **Create a Vercel account** at vercel.com using "Continue with GitHub" (Hobby/free plan).
4. **Create the Google Sheet "labtrackr data"** with two tabs, `Listings` and `Labs`, using the exact columns below. Then use File → Share → Publish to web → each tab as CSV, and give me the two CSV URLs.
5. **Create a Google Form "Suggest a listing"** with fields for title, organisation, link and notes, and give me its link.

**I research the listings (before the 17th), and Miguel spot-checks them:**
- Target 15–25 listings across the 4 types. For each one I check the **official page** and record the source URL, a short quote of the date or eligibility line, and `last_verified`.
- Anything not confirmed for the 2027 cycle stays blank and shows as "Dates TBC". I add last-cycle dates only where the official page shows them.
- Candidates (all to verify):
  - Imperial UROP and UROP bursaries
  - Society schemes: Biochemical, Physiological, Genetics, Microbiology and Royal Microscopical Societies
  - Amgen Scholars, EMBL, DAAD RISE
  - GSK, AstraZeneca and Pfizer UK placements
  - 2–3 summer studentships at other UK universities

## Phase B: PI map → `Labs` tab (starting now; was 16 Dec)
After the PI-mapping task, copy **public info only** into the `Labs` tab: PI name, lab page, research area and department. The fit-ranking and contact plan stay in Miguel's private notes.

## Data schema (Sheet columns = CSV headers)
**Listings (updated 4 Dec after research; see docs/RESEARCH-NOTES.md):** `id, title, organisation, type, fields, location, year_of_study, uk_or_intl, funded, funding_amount, opens, closes, expected, recurring, link, last_verified, source_type, notes`
- `expected` = free text from the official page ("Reopens end of Feb 2027"), which gives the Expected status. `recurring` can be Y, N or rolling (rolling gives the Rolling status). `source_type` shows a third-party badge.
- Extra status cases: opens past with no closes gives "Open (closing date TBC)"; closes in the future with no opens gives Open or Closing soon.
- Dates are in `YYYY-MM-DD` format. `fields` is comma-separated (microbiology, neuro, neurotech, biochem, cell-developmental, computational, ecology, engineering-biology, evolution, genetics, infection-immunity, plant, structural, physiology-pharmacology, cancer, cardio-respiratory, metabolism-endocrine, general).
- `type` is one of: uni_scheme | society_bursary | international | industry. `funded` and `recurring` are Y or N.
- `opens` and `closes` are filled **only when verified for the current cycle**.

**Labs:** `id, pi_name, lab_name, department, section, institution, fields, research_summary, lab_link, takes_undergrads, last_verified, notes`
- Public data only (from official imperial.ac.uk pages). **Contact emails are never committed.** They live in a gitignored `private/` folder on Miguel's Mac, along with his fit-ranking and outreach notes.

## Status logic (`lib/status.ts`, pure function, unit-tested)
`getStatus(listing, today)` runs in this order:
1. If `closes` exists and is before today, the status is **Closed**. If `recurring=Y`, it shows **Expected ~{month}** (the opens month, plus one year) instead.
2. If `opens` exists and is after today, the status is **Opening soon** when that date is 30 days away or less. Otherwise it is **Upcoming** ("Opens 3 Feb").
3. If the window is open, the status is **Closing soon** when `closes` is 7 days away or less. Otherwise it is **Open**.
4. If there are no current dates, a listing with `recurring=Y` and last-cycle dates shows **Expected ~{month}** with the tooltip "Based on last year; unverified". Anything else shows **Dates TBC**.

The default sort groups listings in this order, and sorts by closing date within each group: Closing soon → Open → Opening soon → Upcoming → Expected → TBC → Closed.

## Project structure (`~/Projects/labtrackr`)
- `app/layout.tsx`: header nav (Board · Labs · Suggest), footer, `<Analytics />`
- `app/page.tsx`: Board (server component that fetches the CSV and passes rows to the client table)
- `app/labs/page.tsx`: Labs table
- `app/listing/[id]/page.tsx`: detail page (eligibility, funding, notes, official link, last verified)
- `app/listing/[id]/ics/route.ts`: `.ics` download (opens and closes as all-day events)
- `lib/data.ts`: `fetch(csvUrl, { next: { revalidate: 3600 } })` and parsing with `papaparse`. If the Sheet fetch fails, it falls back to the committed `data/snapshot-*.csv`.
- `lib/status.ts`, `lib/types.ts`
- `components/Board.tsx` (client component): search, filters (field, type, year, funded, status), sortable columns
- `components/StatusPill.tsx`, `components/TrackButton.tsx` (localStorage statuses: Interested / Applied / Interview / Offer / Rejected, plus a "My tracker" filter)
- `lib/status.test.ts` (Vitest), `CLAUDE.md`, `README.md`
- Sheet CSV URLs live in `.env.local` and in Vercel env vars as `LISTINGS_CSV_URL` and `LABS_CSV_URL`.

## Schedule change (4 Dec 2026)
Sam (Claude Max) joined as collaborator, so the dates below are **no longer binding**. Work starts now.
- **Sam:** scaffold → TDD `getStatus` → data layer → board UI (one branch + PR per slice), plus help with the public PI/Labs research.
- **Miguel:** his own accounts (Vercel, Google Sheet, Google Form), checking blocked sources by hand, reviewing/merging PRs, product decisions. His UROP fit-ranking and cold emails stay private.

## Phase C: build session (originally 17 Dec, 14:00–18:00; time blocks kept as a guide)
| Time | Step |
|---|---|
| 14:00 | `create-next-app` (TS + Tailwind + App Router), git init, `gh repo create labtrackr --public`, connect to Vercel, **deploy the empty site early** |
| 14:30 | `lib/types`, `lib/data` (CSV fetch + fallback), `lib/status` + Vitest tests |
| 15:15 | Board: table, status pills, search, filters, sort |
| 16:15 | Detail page, `.ics` route, TrackButton (localStorage) |
| 17:00 | Labs tab, footer, Suggest link, Vercel Analytics, write repo `CLAUDE.md`/README |
| 17:30 | Production deploy, then the full verification pass below |

**Cut list if behind (in order):** drop the "My tracker" filter first, then Labs page polish, then detail-page extras. The board, status and deploy are non-negotiable.

## Verification
- `npm test`: status tests cover each branch (closed, recurring rollover to expected, opening soon at 30 and 31 days, closing soon at 7 and 8 days, TBC, year boundary Dec→Jan).
- `npm run build` passes with no type errors.
- On the live URL: each filter and the search narrow the rows correctly, sort order matches the rules, a detail page opens, the `.ics` imports into Google and Apple Calendar, and a tracker status survives a reload.
- Data honesty check: every row has an official `link` and a `last_verified` date. Spot-check 5 rows against their official pages on the day.
- Edit a cell in the Sheet and confirm the change appears within an hour (or after a redeploy).
- Layout check on a laptop, plus a sanity check on a phone.

## After v1 (not on the 17th)
Accounts and synced tracker (Supabase), email alerts, a change-detection checker for key source pages (flag pages for manual review, never auto-publish), custom domain, and sharing with coursemates. Budget about 1 hour a month for upkeep.
