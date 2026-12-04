# data/

The listings that labtrackr shows.

## Files
| File | What it is |
|---|---|
| `build_listings.py` | **Source of truth (until 9 Dec 2026).** Every listing is written here by hand, with the official link and the date it was checked. |
| `listings.csv` | **Generated. Don't edit it by hand.** Run `cd data && python3 build_listings.py` to rebuild it from the script. |

## Where the data flows
1. **Now:** edit `build_listings.py`, regenerate `listings.csv`, then commit both together.
2. **From 9 Dec 2026:** `listings.csv` is imported into the Google Sheet "labtrackr data", and from then on **the Sheet is the source of truth**. The website reads the Sheet's published CSV. This file then becomes a backup snapshot the site falls back to if Google is down. Refresh it from the Sheet (File → Download → CSV) rather than from the script, so the two don't drift apart.

## Where it came from
Researched on 4 Dec 2026 in a Claude Code session, originally saved in `~/Projects/labtrackr-research/` (now retired; see the `MOVED.md` file there). The copies here were checksum-verified as identical when they were moved.

## Rules that protect this folder
- Every row links to its **official** page and has a `last_verified` date.
- Only put dates in `opens`/`closes` when the official page states them for the current cycle. Otherwise, use `expected` (wording from the official page) or leave it blank, which shows "Dates TBC".
- No other files go here. Notes about sources belong in `docs/RESEARCH-NOTES.md`.
