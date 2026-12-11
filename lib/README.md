# lib/

App logic that isn't a page or a component. One folder per area, and each folder's `index.ts` is its only front door: the rest of the app imports `@/lib/status`, never `@/lib/status/status`. Tests sit next to the code they test.

| Folder | What it does |
|---|---|
| `status/` | Works out a listing's status (Open, Closing soon, Opening soon, Upcoming, Expected, Rolling, Dates TBC, Closed) from its dates and today's date, and the board's default sort order. Rules are in `docs/PROJECT.md`. |

No loose files in this folder: make a new folder instead.
