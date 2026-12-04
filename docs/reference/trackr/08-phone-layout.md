# 08 Phone layout

## 1. Pages viewed

At phone width (375 wide), 4 Dec 2026:

- `app.the-trackr.com/uk-finance/summer-internships`
- `app.the-trackr.com/programme/ppoepzhhl6/assessed-internship-programme-2027`

## 2. What the page is for

To see what Trackr does when its wide table and two-column pages meet a narrow screen. labtrackr's plan is laptop-first but "must still work on phones".

## 3. What is on it, top to bottom

**The board on a phone**
1. Header shrinks to the logo mark and a three-line menu button.
2. Sector title wraps onto two lines and stays very large.
3. Notifications button, then the view counter, each on its own line.
4. Tabs become a single strip that slides sideways, with an arrow at the right edge to show there are more.
5. The filters stack, each centred on its own line. The last two share a line.
6. **The table is not rearranged.** It is the same wide table. Only the first two columns (my status, organisation) fit on screen; the text is larger than on a laptop.
7. The announcement bar still sits over the bottom of the screen and covers about three rows.

**The programme page on a phone**
1. Breadcrumb, then the header card with the title wrapped.
2. **The status card comes next**, ahead of everything else: status, countdown, the two date tiles, and a full-width apply button.
3. Then the process, requirements, facts and links cards, each full width, one under another.
4. The other-opportunities list comes last.

## 4. How it behaves

- **To see more columns you drag the whole page sideways**, not just the table. The title and filters slide off screen with it.
- **Nothing is pinned.** After dragging sideways, the status and organisation columns are gone, so you can no longer tell which row is which.
- The column headings do not stay in view when scrolling down.
- The programme page needs no sideways movement at all.

## 5. What labtrackr takes

- **The programme-page approach:** one column, most important card first, a full-width button. labtrackr's detail page should do the same.
- **Tabs as a sliding strip** if there are ever more than fit. With Board, Labs and Suggest there is no need yet.
- **Filters stacked one per line.**
- **A menu button in place of the header links** only if the links stop fitting. Three links fit on a phone without one.

## 6. What labtrackr does differently

The board is where Trackr is weakest on a phone, and labtrackr can do better cheaply. In order of effort:

1. **Show fewer columns on a narrow screen** (title, status, closes), hiding the rest. This is a few Tailwind classes and should be the v1 minimum.
2. **Keep the title column pinned** when the table does scroll sideways, so every row stays identifiable.
3. **Let the table scroll inside its own box**, so the page title and filters stay put.
4. **Switch each row to a card on phones** (kind, status pill, title, opens, closes), like the cards on Trackr's organisation page (note 04). Best result, most work; a candidate for after v1.

Also: **nothing pinned over the bottom of the table.**

The plan's check on build day is "a sanity check on a phone". Options 1 to 3 are enough to pass it.

## 7. Gaps

- This was a laptop browser set to a phone-sized window, not a real phone. Touch behaviour was not tested.
- The organisation page, events board and hub were not viewed at phone width.
- Tablet width was not viewed.
- There are no phone screenshots. The tool used for screenshots could not produce a true phone layout, so the misleading images were deleted.

## 8. Screenshots

- None.
