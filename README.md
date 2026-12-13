# labtrackr

**Live: [labtrackr.vercel.app](https://labtrackr.vercel.app)**

A Trackr-style board of **science internships, bursaries and research placements** for UK biology undergraduates, focused on microbiology and neuroscience.

Finance students have one place that lists every spring week with its dates. Science students don't: summer studentships are spread across university pages, learned-society bursaries, research institutes and pharma careers sites, and many open once a year for a few weeks. labtrackr puts them in one table with a live status.

![The labtrackr board](docs/screenshot.jpg)

## What it does
- **Board:** 32 opportunities with a status computed from today's date (Open, Closing soon, Opening soon, Expected, Dates TBC, Closed), filters for field, type, status, year of study and funding, plus search and sorting.
- **Personal tracker:** mark listings Interested / Applied / Interview / Offer / Rejected. Saved in your browser; no account needed.
- **Listing pages** with an "Add to calendar" (.ics) download for opening and closing dates.
- **Labs:** 594 Imperial College London PIs with a one-line summary of what their lab studies, for finding a UROP or summer project.
- **Suggest a listing** form for other students.

## Data honesty
Every listing links to its **official** page and shows the date it was last checked. Dates are only shown when the official page states them for the current cycle; otherwise the listing uses the page's own wording ("expected to open in March") or shows **Dates TBC**. Nothing is guessed.

## How it's built
- **Next.js 16** (App Router, TypeScript) + **Tailwind CSS**, deployed on **Vercel**.
- Listings and labs live in a **Google Sheet** published as CSV, so they can be edited without touching code; the site re-reads it about hourly and falls back to the snapshots in `data/` if the Sheet is unreachable.
- Status logic is a pure, unit-tested function (`lib/status`). ~220 tests with **Vitest** and Testing Library.
- Every change goes through a pull request; `main` deploys automatically.

| Folder | What's in it |
|---|---|
| `app/` | Pages: board, listing detail + `.ics`, Labs, link-preview image |
| `components/` | UI for the board, listing pages, Labs and site chrome |
| `lib/` | Status logic, CSV parsing, filtering, tracker, calendar export |
| `data/` | Offline snapshots of the Sheet and how they were made |
| `docs/` | Project notes, deploy guide, plan |

## Run it locally
```bash
npm install
npm run dev      # http://localhost:3000
npm test
```
Without `LISTINGS_CSV_URL` / `LABS_CSV_URL` in `.env.local`, it uses the snapshots in `data/`.

Built by Miguel Munoz (Imperial College London, BSc Biological Sciences) with Sam.
