# lib/

App logic that isn't a page or a component. One folder per area, and each folder's `index.ts` is its only front door: the rest of the app imports `@/lib/status`, never `@/lib/status/status`. Tests sit next to the code they test.

| Folder | What it does |
|---|---|
| `board/` | The board's rules, with no screen code: search and filters (a `general` listing matches every field; choosing a year keeps listings open to that year and any whose `years` is blank, since not stated is not the same as ineligible), grouping into status bands, column sorting (blank dates last), the plain-English labels for statuses, types and dates, and the tracker (reading the saved text safely, setting and clearing a stage). Safe to import from client components; it only imports types from `data/`. |
| `calendar/` | Builds the `.ics` calendar file for a listing (RFC 5545): one all-day event for each of its dates that is today or later ("Opens: ..." and "Deadline: ..."), with a stable ID so re-downloads update instead of duplicating, the official link and a reminder to check the official page. `currentDates` says which dates still count; `buildCalendar` returns nothing when none do. Pure: today's date and the timestamp are passed in, never read here. |
| `data/` | Loads listings and labs from the Google Sheet (published CSV links in `LISTINGS_CSV_URL` / `LABS_CSV_URL`), checks every row, and falls back to the CSV copies in the repo's `data/` folder if Google is down. Rows that fail a check (no official link, bad date, unknown type...) are left off the site, never shown half-broken. Cached for about an hour. Server-only: client components may import its types, never its functions. |
| `labs/` | The Labs page's rules, with no screen code: the search (matches PI name, lab name, research summary, department and section, ignoring case and spaces at the ends) combined with the field filter, and the list of field tags to offer in the field menu. Safe to import from client components. |
| `status/` | Works out a listing's status (Open, Closing soon, Opening soon, Upcoming, Expected, Rolling, Dates TBC, Closed) from its dates and today's date, and the board's default sort order. Rules are in `docs/PROJECT.md`. |
| `site/` | The site's own details in one place (name, GitHub links, the LinkedIn link once it is set, and the suggest-a-listing form link). Plain constants, no logic. |

No loose files in this folder: make a new folder instead.