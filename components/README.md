# components/

Screen pieces (React components). One folder per area, and each folder's `index.ts` is its only front door: pages import `@/components/board`, never `@/components/board/Board`. Tests sit next to the component they test. The rules they show (filtering, sorting, labels, tracker) live in `lib/`, not here.

| Folder | What it does |
|---|---|
| `board/` | The main table on the home page. `Board` is the one thing pages import: it holds the search/filter/sort state and the fold state of each status band, and is handed `listings` and `today` (a YYYY-MM-DD string) by the server page, so it never reads the clock itself. The other files are its parts (controls, table, status pill, tracker dropdown). `use-tracker.ts` keeps the personal tracker in this browser's `localStorage` under `labtrackr:tracker:v1`; it shows an empty tracker during the server render so the page doesn't mismatch when it loads. Client components: they may import `lib/data` types only, never its functions. |

No loose files in this folder: make a new folder instead.
