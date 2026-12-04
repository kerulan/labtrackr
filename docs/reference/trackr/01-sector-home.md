# 01 Sector home

## 1. Pages viewed

- `app.the-trackr.com/uk-finance` (4 Dec 2026). It immediately sent the browser on to `app.the-trackr.com/uk-finance/summer-internships`.

## 2. What the page is for

There is no separate home page for a sector. Picking a sector drops you straight onto its first board. The "home" is just the strip at the top that every board in that sector shares.

## 3. What is on it, top to bottom

1. Site header bar: logo on the left, five menu items in the middle, an employers link and an account button on the right.
2. The sector title, large and centred.
3. A small button offering notifications (it leads to the paid plan), next to a view counter showing total views and views today.
4. A row of pill-shaped tabs, one per kind of opportunity in the sector. The UK finance sector had seven; the UK tech sector had six.
5. The board itself (see note 02).

## 4. How it behaves

- Clicking a tab swaps the board underneath and changes the address, so each tab can be bookmarked or shared.
- The active tab is dark; the others are a lighter colour.
- The view counter changes between visits, so it is live.

## 5. What labtrackr takes

- **Land on the table.** No welcome page between the visitor and the listings. `app/page.tsx` in the plan already does this.
- **Tabs that have their own address.** labtrackr's Board and Labs should each be a real page (the plan has `/` and `/labs`), so a link to Labs can be shared.
- **One clear title above the table** that says what the visitor is looking at.

## 6. What labtrackr does differently

- No view counter. labtrackr uses Vercel Analytics privately, and a small number would look worse than no number.
- No notifications button. Email alerts are on the "after v1" list.
- Two tabs (Board, Labs), not seven. If more are wanted later, the four listing types (university scheme, society bursary, international, industry) are the natural tabs. For v1 they work better as a filter because there are only 25 listings.

## 7. Gaps

- The menus in the header were not opened one by one. Their contents were read from the page structure only.

## 8. Screenshots

- None of its own. The top strip is visible in `02-board-wide.png`.
