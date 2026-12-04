# Trackr in one page

Viewed 4 Dec 2026, logged out. Details and evidence are in the numbered notes. Rules for using this folder are in [README.md](README.md).

## How Trackr works

1. **You pick a sector and land straight on a table.** There is no home page in between. Tabs along the top switch between kinds of opportunity. ([01](01-sector-home.md))
2. **The table is the product.** It looks like a spreadsheet: tiny text, tight rows, about 35 rows on a laptop screen, no paging. Rows sit under black bands that fold away. ([02](02-board.md))
3. **Dates do the talking.** There is no status column. The opening and closing date cells are coloured: green for open, red for closed, blue for newly opened. ([02](02-board.md))
4. **Filters sit in one row above the table and apply instantly.** Search works as you type. Columns cannot be sorted. ([02](02-board.md))
5. **The first column is yours.** Every row starts with a dropdown for your own application status. Using it needs an account. ([07](07-signup-prompts-and-tracker.md))
6. **Each opportunity has its own page** with a status card (countdown, dates, apply button), the process, and what you need. ([03](03-programme-page.md))
7. **Each organisation has its own page** listing everything it offers as small cards. ([04](04-company-page.md))
8. **On a phone the table is not rearranged.** You drag the whole page sideways. The single-opportunity page stacks neatly. ([08](08-phone-layout.md))
9. **It makes money** from promoted rows, a paid alerts plan, CV reviews and referral links, and pushes sign-up with a popup. None of this applies to labtrackr.

## The five things most worth borrowing

1. The dense, everything-on-one-screen table.
2. Group bands that fold, with the finished group folded by default.
3. The tracker as the first column of every row.
4. A status card at the top of the detail page: status, countdown, dates, one button.
5. One table template reused for different tabs with different columns.

## The five things to do differently

1. **Status as a pill with a word**, not as a cell colour.
2. **No account needed** for the tracker.
3. **Never show a guessed date.** Official "expected" wording or "Dates TBC".
4. **Show "last verified" and the source** on every listing.
5. **Make the board usable on a phone** by hiding columns and pinning the title.

## labtrackr v1 features against Trackr

The feature list is from `docs/PLAN.md` and `docs/PROJECT.md`.

| labtrackr v1 feature | Trackr does | labtrackr takes | labtrackr does differently | Note |
|---|---|---|---|---|
| Board (table of listings) | Dense spreadsheet-style table, no paging, grouped under folding bands | Density, one page, folding bands | About eight columns so it fits a laptop; long text moves to the detail page | [02](02-board.md) |
| Search | One box, filters as you type, matches organisation and opportunity names | The same | Nothing | [02](02-board.md) |
| Filters: field, type, year, funded, status | Four filters in a row above the table, instant | Placement and instant behaviour | Different filters. Year of study matters most for labtrackr's users | [02](02-board.md), [05](05-events-board.md) |
| Sortable columns | None. Fixed order | A sensible default order | Columns can be sorted. Default stays the status order in `docs/PROJECT.md` | [02](02-board.md) |
| Status logic and pills | Coloured date cells; "open" or "upcoming" chips on cards | Dot-plus-word chips; green for open | Eight named statuses as pills with words; outlined pills for unconfirmed states | [02](02-board.md), [09](09-visual-style.md) |
| Default sort by status group | Open first, then closed, then undated, inside each band | The idea of ordering by what can be acted on | Bands are the statuses themselves; Closed starts folded | [02](02-board.md), [05](05-events-board.md) |
| Labs tab | Events tab reuses the board template with other columns | One table component, a different column list | Content is public lab facts, not events | [05](05-events-board.md) |
| Detail page per listing | Breadcrumb, header, status card, process, requirements tiles, facts, related list | Breadcrumb, status card first, requirement tiles, facts block, related listings | Adds last verified, source type, full notes; no process-stage strip | [03](03-programme-page.md) |
| `.ics` calendar download | Not seen | Nothing to take | Lives on the status card of the detail page | [03](03-programme-page.md) |
| Tracker (Interested, Applied, Interview, Offer, Rejected) | First column on every row, 13 stages, needs an account | First-column placement, neutral default, stages in order | Five stages, saved in the browser, no account; says where it is saved | [07](07-signup-prompts-and-tracker.md) |
| "My tracker" filter | A "my status" filter beside the others; sends logged-out visitors to log in | Placement beside the other filters | Works without logging in | [07](07-signup-prompts-and-tracker.md) |
| "Suggest a listing" link | A short "missing or wrong?" form directly under the table | Putting the prompt under the table as well as in the header | A link to a Google Form, not a built-in form | [02](02-board.md) |
| Header nav (Board · Labs · Suggest) | Dark bar with five menus, employer link, account button | A simple bar with a clear name on the left | Three plain links, no menus, no account button | [01](01-sector-home.md), [09](09-visual-style.md) |
| Footer ("Built by Miguel", LinkedIn, GitHub) | Dark four-column footer of links | Nothing | One light line | [09](09-visual-style.md) |
| Laptop-first, works on phones | Table unchanged on phones; whole page drags sideways; nothing pinned | Stacked detail page with the status card first | Fewer columns on narrow screens, pinned title column, table scrolls in its own box | [08](08-phone-layout.md) |
| Third-party source badge | Not seen | Nothing to take | Small badge on the row and the detail page | [02](02-board.md), [03](03-programme-page.md) |
| Data from a Google Sheet, refreshed hourly | Not visible from outside | Nothing to take | As planned | — |
| Vercel Analytics | A public view counter on each board | Nothing | Private analytics, no counter | [01](01-sector-home.md) |

## Ideas that are not in the plan

These came out of the review. They are suggestions for Miguel and Sam, not decisions. None should displace anything on the plan's cut list.

- **Parent rows:** one "Amgen Scholars Europe" row that unfolds into its five host sites. ([02](02-board.md))
- **Requirement tags:** "supervisor applies", "membership needed", pulled out of `notes` into something filterable. ([02](02-board.md), [03](03-programme-page.md))
- **A "Not for me" tracker state** to hide listings a student is not eligible for. ([07](07-signup-prompts-and-tracker.md))
- **A short questions section** explaining "Dates TBC", "Expected", last verified and where the tracker is saved. ([06](06-trackers-hub.md))
- **Cards in place of table rows on phones.** ([08](08-phone-layout.md))

## One naming trap

Trackr's "rolling" means applications are reviewed as they arrive. labtrackr's `recurring = rolling` means there is no fixed deadline. They are not the same thing.
