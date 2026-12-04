# labtrackr

A Trackr-style board of **science internships, bursaries and research placements** for UK biology undergraduates. The focus is microbiology and neuro/neurotech, starting with Imperial.

Each listing links to its official page and shows its open and close dates, a live status, and the date it was last verified. Unconfirmed dates show as "Dates TBC", never as a guess.

**Status:** planning done; 25 verified launch listings (`data/listings.csv`) and ~600 Imperial biology PIs for the Labs tab (`data/labs-imperial-*.csv`). Building has started (Miguel + Sam); every change goes through a reviewed pull request.

| Folder | What's in it |
|---|---|
| `data/` | Launch listings, the Imperial PI lists, and how each was made (see `data/README.md`) |
| `docs/PLAN.md` | v1 build plan: scope, schema, status logic, timeline |
| `docs/RESEARCH-NOTES.md` | Sources that still need checking by hand, coverage gaps |
| `docs/PREFLIGHT-9-DEC.md` | Setup checklist |
| `docs/reference/trackr/` | Design notes on how Trackr works, written in our own words |

Stack (planned): Next.js + Tailwind on Vercel. Listings live in a Google Sheet published as CSV.

Built by Miguel and Sam.
