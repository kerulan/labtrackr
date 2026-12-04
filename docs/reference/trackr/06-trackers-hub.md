# 06 Trackers hub (the list of every board)

## 1. Pages viewed

- `the-trackr.com/trackers/` (4 Dec 2026, laptop width). This is on Trackr's marketing site, not inside the app.

## 2. What the page is for

A front door. It explains in a sentence what a tracker is and lets a visitor choose a sector.

## 3. What is on it, top to bottom

1. Site header bar (the same one as the app).
2. **Opening block, two halves.** Left: a very large headline, one sentence of explanation, two big counters (how many trackers, how many opportunities) and a button for the paid plan. Right: a picture of a laptop showing the board.
3. **Sector cards, grouped by region** under three sub-headings. Each card is a photograph with the sector name and a small arrow beneath it. Four across on a laptop.
4. **Frequently asked questions:** what a tracker is, how it differs from a job board, how it is kept up to date, when it resets for the next year.
5. Site footer.

A cookie banner appeared in the corner on arrival, with accept, deny and preferences buttons.

## 4. How it behaves

- Each sector card links to that sector's first board.
- The counters animate up from zero as the page loads.
- The laptop picture plays a short animation of the board being used.

## 5. What labtrackr takes

- **One sentence that says what the site is**, placed where a first-time visitor will see it. On labtrackr this can sit directly above the board: who it is for (UK biology undergraduates) and what it shows.
- **The questions a visitor will ask, answered in plain words.** For labtrackr:
  - How do you know these dates are right? (every listing links to its official page and shows when it was last checked)
  - What does "Dates TBC" mean? (the official page has not published this year's dates, and labtrackr does not guess)
  - What does "Expected" mean?
  - How do I suggest a listing?
  - Where is my tracker saved? (in this browser only)

  A short section at the foot of the board, or a small "About" page, is enough.

## 6. What labtrackr does differently

- **No hub page.** labtrackr has one board. The board is the front door (note 01).
- **No counters.** "25 listings" is honest but not a selling point yet.
- **No stock photographs, no animated demo.** They cost build time and say nothing about the listings.
- **No cookie banner needed in v1**, provided labtrackr sets no tracking cookies. Vercel Analytics is cookieless, and the tracker uses browser storage only for the visitor's own choices. Worth confirming on build day.

## 7. Gaps

- The questions section was read as text and cut off part-way; the last answers were not read.
- The page was not scrolled to the very bottom on screen.
- The cookie preferences panel was not opened. Non-essential cookies were declined.

## 8. Screenshots

- `06-trackers-hub-laptop.png`
