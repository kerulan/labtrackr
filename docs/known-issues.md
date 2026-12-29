# Known issues and gotchas

Format: date, issue, workaround.

- 2026-12-11: `gh` run outside the repo fails silently (a merge did nothing). Always pass `--repo kerulan/labtrackr`.
- 2026-12-11: Next 16 + Cache Components: read `node_modules/next/dist/docs/` first; caching is `'use cache'` + `cacheLife`; today's date only after `await connection()` inside `<Suspense>`.
- 2026-12-12: Google's published CSV lags Sheet edits by a few minutes; the site adds up to ~1 hour on top.
- 2026-12-12: Google Sheets connector can't take big pastes (598 rows took 8 writes). For bulk edits use File > Import with a CSV.
- 2026-12-12: WebFetch returns summaries, not exact page text, and some sites block it (physoc.org, rsb.org.uk, icr.ac.uk, crick.ac.uk). Verify dates and eligibility in the browser before publishing.
- 2026-12-12: When text is truncated before sending to workers, count how many items hit the limit (293 of 546 bios were cut at 1,800 characters and had to be redone).
- 2026-12-12: Preview server: use the `labtrackr` entry in ~/Desktop/.claude/launch.json (it sets Node's PATH via zsh).
- 2026-12-13: Imperial UROP bursary rates (£441/week, £500/week max) sit in collapsed sections; not re-confirmed on 13 Dec.
- 2026-12-13: Pushing a `.github/workflows/` file fails ("refusing to allow an OAuth App to create or update workflow ... without `workflow` scope"). Miguel must run `gh auth refresh -s workflow` once (browser sign-in), then push. Fixed 2026-12-16: token now has the `workflow` scope.
- 2026-12-15: `data/listings.csv` uses CRLF line endings; rows appended with LF make papaparse merge lines. Match CRLF when appending.
- 2026-12-21: pasteur.fr refuses Claude's in-app browser and icr.ac.uk shows a human check. We don't get around these; Miguel opens them by hand. Crick, LMB and the Genetics Society load fine in the in-app browser.
- 2026-12-21: daad.de redirects to daad-interim.de because DAAD took its sites offline after a cyber attack on 17 Dec. Re-check the `daad-rise` link in January.
- 2026-12-22: The Labs sheet lists one PI as "UNKNOWN Candice Roufosse" (title missing when collected). Check the title on the official profile, then fix the Sheet and `data/labs-imperial-medicine.csv`.
- 2026-12-29: In an unattended run the in-app browser can't ask Miguel to approve a new site, so some sites (such as amgenscholars.com) are refused. With his OK, Claude in Chrome opened Amgen. biozentrum.unibas.ch and n8cir.org.uk loaded in neither.
- 2026-12-29: The site's listing pages show new Sheet rows before the main board does; the board keeps its saved copy for up to about an hour.
- 2026-12-29: Screen-reader-only text (`sr-only`) is absolutely positioned, so inside a sideways-scrolling box it stretches the whole page unless that box is `relative`. This made the board 697px wide on a 375px phone.
- 2026-12-29: A listing with a future closing date and no opening date always shows Open. `bps-vacation` therefore says Open although its notes say applications open in January; fill in `opens` once the page gives a day.
- 2026-12-29: On phones the tracker menu is drawn below the title but comes first in the HTML, because it is the first column on laptops. Chrome follows the visible order (`reading-flow`); in other browsers a keyboard or screen reader reaches the menu first. Each menu names its listing, so the meaning is kept.
