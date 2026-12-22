# components/

Screen pieces (React components). One folder per area, and each folder's `index.ts` is its only front door: pages import `@/components/board`, never `@/components/board/Board`. Tests sit next to the component they test. The rules they show (filtering, sorting, labels, tracker) live in `lib/`, not here.

| Folder | What it does |
|---|---|
| `board/` | The main table on the home page. `Board` is the one thing pages import: it holds the search/filter/sort state and the fold state of each status band, and is handed `listings` and `today` (a YYYY-MM-DD string) by the server page, so it never reads the clock itself. The other files are its parts (controls, table, status pill, tracker dropdown, and `SubscribeCalendar`, the "Get deadlines in your calendar" box whose links follow the field, type and year filters). `use-tracker.ts` keeps the personal tracker in this browser's `localStorage` under `labtrackr:tracker:v1`; it shows an empty tracker during the server render so the page doesn't mismatch when it loads. Client components: they may import `lib/data` types only, never its functions. |
| `checklist/` | The application checklist (`Checklist`, shown on a listing's page) and the small "2/5 steps" count on the board (`ChecklistProgress`). `use-checklists.ts` keeps them in this browser under `labtrackr:checklist:v1`, separate from the tracker. Must not import from `board/`, because `board/` imports this. |
| `saved/` | `createSavedText`: one piece of text kept in this browser's `localStorage`, shared by the tracker and the checklist. Copes with blocked storage. |
| `listing/` | The parts of a listing's own page (`/listing/[id]`): header with breadcrumb and tags, the status card (status, countdown, opens/closes tiles, official-page button, calendar link), the facts block, the "last verified / source / suggest a correction" footer and the "More from this organisation" list. `ApplicationCard` (tracker status plus checklist) is a client component; the rest are server components. `StatusCard` is handed `today` by the page, so it never reads the clock. |
| `labs/` | The Labs page table (`LabsTable`): a topic search box (best matches first), a field menu, the "Showing N of M" count and the table itself. Client component that filters in the browser using `lib/labs`; it is handed `labs` by the page and never loads data itself. The "My list" column is the PI shortlist, kept in this browser under `labtrackr:shortlist:v1` (`use-shortlist.ts`). |
| `news/` | The list on the What's new page (`/new`). Server component; handed `listings` and `today` by the page. |
| `site/` | The header (wordmark, Board / Labs / What's new / Suggest a listing nav) and footer, shown on every page. `SiteNav` is the only client part, so it can read the current page to mark it with `aria-current`. Both follow the light/dark setting, so give any new link a `dark:` colour too. Links come from `lib/site`. |

No loose files in this folder: make a new folder instead.
