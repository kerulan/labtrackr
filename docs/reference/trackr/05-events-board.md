# 05 Events board

## 1. Pages viewed

- `app.the-trackr.com/uk-finance/events` (4 Dec 2026, laptop width)

## 2. What the page is for

The same board as note 02, used for one-off events (insight days, competitions, conferences) instead of application schemes.

## 3. What is on it, top to bottom

Identical to the main board except:

- **Columns.** My status, organisation, event name, eligibility, opening date, closing date, format (in person, remote, mixed), event date, materials, notes, and the link icon. The stage, process, test prep, rolling and visa columns are gone.
- **Groups.** Only two bands: upcoming events, and expired events. **The expired band is folded shut when the page loads.**
- **Filters.** Search, my status, open status and cover letter. No visa tick box.
- It has its own, smaller view counter.

## 4. How it behaves

- Same as the main board: instant filters, search as you type, bands fold and unfold, no column sorting.
- The event-date column holds loose text (a day range, a month, a season), not a strict date.
- With fewer columns, the whole table fits a laptop screen without scrolling sideways.

## 5. What labtrackr takes

- **One table template, different columns per tab.** labtrackr's Board and Labs tabs can share one table component and differ only in their column list. That is less to build on 17 Dec.
- **Fold the finished group by default.** labtrackr's "Closed" group should start folded, so the first thing a visitor sees is what they can still act on.
- **An eligibility column near the front.** For labtrackr this is year of study, which decides whether a listing is relevant at all (most schemes exclude first-years).
- **Loose text is acceptable where the source is loose**, as long as it sits in its own column. labtrackr already does this with `expected`.
- **A narrower table fits the screen.** Evidence that about ten columns is the limit at laptop width.

## 6. What labtrackr does differently

- **No events tab in v1.** Nothing in `data/listings.csv` is an event.
- **Status groups, not just two.** labtrackr's bands follow its status order: closing soon, open, opening soon, upcoming, expected, rolling, dates TBC, closed.

## 7. Gaps

- The expired band was not unfolded.
- Only the finance events board was opened.

## 8. Screenshots

- `05-events-laptop.png` (the sign-up popup covers the middle)
