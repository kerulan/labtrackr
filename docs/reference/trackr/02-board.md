# 02 Board (the main table)

This is the heart of Trackr and the page labtrackr is modelled on.

## 1. Pages viewed

- `app.the-trackr.com/uk-finance/summer-internships` (4 Dec 2026, laptop width 1440)
- `app.the-trackr.com/uk-tech/summer-internships` (4 Dec 2026), to confirm other sectors use the same template. They do; only a few columns differ.

## 2. What the page is for

One long table of every opportunity of one kind in one sector, so a student can see at a glance what is open, what has closed and what has not opened yet, and record where they have applied.

## 3. What is on it, top to bottom

1. Shared sector strip (note 01).
2. A row of controls: a search box, a "my status" filter, an "open status" filter, a "cover letter" filter and a "sponsors visas" tick box. Each has a bold label above it.
3. The table. It looks like a spreadsheet: very small text, very tight rows, thin grid lines, alternate rows lightly shaded. About 35 rows fit on a laptop screen.
4. Below the table, a short "tell us what is missing or wrong" form with three boxes (organisation, opportunity, message; the first two optional).
5. Site footer.

**Columns, left to right (finance board):**

| # | Column | What it holds |
|---|---|---|
| 1 | My status | A dropdown on every row. Shows "not applied" in red italics until changed (note 07). |
| 2 | Organisation | Name, linked to that organisation's page (note 04). |
| 3 | Opportunity | Name, linked to the official application page. Plain unlinked text when it has not opened this cycle. |
| 4 | Opening date | Short date. The cell is coloured to show status (see below). |
| 5 | Closing date | Short date, also coloured. Often blank. |
| 6 | Latest stage | How far this year's process has got, in a word or two. |
| 7 | Last year's opening date | Shown for every row, so you can guess timing when this year's date is blank. |
| 8 | Process | The stages as a chain of short codes. |
| 9 | Test prep | A link to practice material (these are paid referral links). |
| 10 | Rolling | Yes or no: are applications reviewed as they arrive. |
| 11 | Materials | Tiny coloured tags for what you must submit. |
| 12 | Visa | Yes or no. |
| 13 | Notes | Free text, one short line. |
| 14 | (icon) | A small link icon to the opportunity's own page (note 03). |

The tech board drops columns 6, 8, 9 and 10. The template is the same.

**Row groups.** Rows sit under full-width black bands, one per category of organisation. The first band is paid "promoted" listings, marked in yellow. A band has a minus sign; clicking it folds the group away and the sign becomes a plus.

**Parent rows.** When one organisation has several versions of the same opportunity, they collapse into one row with a small triangle and a count. Clicking it unfolds the versions directly underneath.

**Status is shown by cell colour, not by a status column:**

| What was seen | What it appears to mean |
|---|---|
| Opening date on green | Open now |
| Opening date on blue, bold | Opened in roughly the last week |
| Opening and closing dates both on red | Closed |
| Closing date on green | Deadline still ahead |
| Closing date on orange (seen once, on a deadline that fell on the viewing day) | Closing now |
| No dates, plain text name | Not opened yet this cycle |

## 4. How it behaves

- **Everything is on one page.** No "next page" button. You scroll.
- **Search filters as you type.** A word matched both organisation names and opportunity names. Groups with no matches disappear.
- **Filters apply instantly.** No "apply" button. The open-status filter has three choices: everything, open only, recently opened only.
- **Columns cannot be sorted.** Clicking a heading did nothing. The order is fixed: within each group, open rows first (newest opening date at the top), then closed rows, then rows with no dates yet.
- **The table is wider than a laptop screen.** At 1440 wide, the last five or six columns are off to the right and you scroll sideways to reach them.
- **Changing "my status" needs an account.** The dropdown opens and shows its choices, but using the my-status filter while logged out sends you to the log-in page.
- **A sign-up popup covers the page on a first visit**, with a "maybe later" link. It did not reappear on the next visits in the same browser.
- **An announcement bar is pinned to the bottom of the screen** until dismissed.

## 5. What labtrackr takes

- **The spreadsheet feel.** Dense rows, everything visible at once, no paging. With 25 listings labtrackr can show the whole board on one screen.
- **Controls in one row above the table, applying instantly.** The plan's filters (field, type, year, funded, status) and search fit this exactly.
- **Search that covers title and organisation as you type.**
- **Opening and closing dates as their own columns**, in a short readable form (for example "10 Feb 27"), even though the data stores `2027-02-10`.
- **Collapsible groups, folded by default when stale.** labtrackr's default order is already by status (closing soon, open, opening soon, …, closed). Showing each status as a band, with **Closed folded by default**, gives the same effect.
- **A link icon on each row to the detail page**, separate from the link to the official page.
- **Small tags for requirements.** labtrackr's equivalents are things like "supervisor applies" and "membership needed", which are currently buried in `notes`.
- **The "missing or wrong?" prompt right under the table.** labtrackr's "Suggest a listing" Google Form link belongs there as well as in the header.
- **Parent rows for repeated schemes (if time allows).** The five Amgen Scholars rows are the obvious case: one "Amgen Scholars Europe" row that unfolds into five host sites. This is not in the plan and should not displace anything on the cut list.

## 6. What labtrackr does differently

- **A status pill with a word in it**, not colour alone. Colour-only status cannot be read by colour-blind users, and labtrackr has states Trackr does not: Expected, Rolling, Dates TBC. The plan's `StatusPill` already covers this.
- **Sortable columns.** The plan has them; Trackr does not.
- **"Expected" text instead of last year's date.** Trackr shows last year's opening date in its own column. labtrackr's rule is stricter: show the official page's own wording from `expected`, or "Dates TBC". Never a guessed date.
- **A "last verified" date on every row** and a badge for third-party sources. Trackr shows neither.
- **Fit the laptop screen without sideways scrolling.** Put the long text (eligibility, funding detail, notes) on the detail page and keep the board to about eight columns: tracker, title, organisation, type, status, opens, closes, funded.
- **The tracker works without an account** (saved in the browser), so there is no log-in wall.
- **No popup, no promoted rows, no pinned announcement bar, no view counter, no referral links.**
- **Naming trap:** Trackr's "rolling" means applications are reviewed as they arrive. labtrackr's `recurring = rolling` means there is no fixed deadline. Do not copy Trackr's meaning across.

## 7. Gaps

- What happens when a logged-out visitor actually picks a status on a row was not tested (the dropdown was opened and closed without choosing).
- The colour meanings are inferred from the dates on screen. Trackr shows no key.
- The exact "recently opened" window was not confirmed. Dates up to seven days old were blue; an eight-day-old date was green.
- Only two of the 40 boards were opened.

## 8. Screenshots

- `02-board-wide.png` (all columns at once; the sign-up popup covers the middle)
- `07-signup-popup-laptop.png` (the same board at laptop width, with the popup)
