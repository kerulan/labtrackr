# labtrackr

A Trackr-style board of **science internships, bursaries and research placements** for UK biology undergraduates. The focus is microbiology and neuro/neurotech, starting with Imperial.

Each listing links to its official page and shows its open and close dates, a live status, and the date it was last verified. Unconfirmed dates show as "Dates TBC", never as a guess.

**Status:** planning done, with 25 verified launch listings in `data/listings.csv`. v1 build is scheduled for 17 Dec 2026.

| Folder | What's in it |
|---|---|
| `data/` | Launch listings (CSV) and the script that generates them |
| `docs/PLAN.md` | v1 build plan: scope, schema, status logic, timeline |
| `docs/RESEARCH-NOTES.md` | Sources that still need checking by hand, coverage gaps |
| `docs/PREFLIGHT-9-DEC.md` | Setup checklist |
| `docs/reference/trackr/` | Design notes on how Trackr works, written in our own words |

Stack (planned): Next.js + Tailwind on Vercel. Listings live in a Google Sheet published as CSV.

Built by Miguel and Sam.
