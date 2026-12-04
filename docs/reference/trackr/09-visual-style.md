# 09 Visual style

Described by eye from the pages in notes 01 to 08. No style files were read and no exact colours, sizes or font names were measured, on purpose: labtrackr is choosing its own look.

## 1. Pages viewed

All of the pages in notes 01 to 08 (4 Dec 2026), at laptop width 1440 and phone width 375. Chiefly `app.the-trackr.com/uk-finance/summer-internships` for the board style and `app.the-trackr.com/programme/ppoepzhhl6/assessed-internship-programme-2027` for the card style.

## 2. What the page is for

To record what makes Trackr feel the way it does, so labtrackr can get the same usefulness with a look of its own.

## 3. What is on it, top to bottom

Trackr has **two visual styles** that sit side by side.

**Style A: the board (spreadsheet style)**
- White page. A dark blue header bar with a pale green logo.
- A big, bold, centred page title in black.
- Pill-shaped buttons for tabs: dark for the selected one, a mid blue-green for the rest, white text.
- The table: dark heading row with bold white text; black full-width bands between groups; thin grey grid lines; every other row very lightly shaded.
- **Very small text and very tight rows.** Roughly 35 rows on a laptop screen. No padding to speak of.
- Text is centred in almost every column.
- Links are a soft purple-blue. Bold weight marks parent rows.
- Colour is used as information: green, red, blue and orange cell backgrounds on dates; small pastel tags for required documents; red italics for "not applied".
- Almost no decoration. No shadows, no rounded corners on the table, no icons except tiny arrows and a link symbol.

**Style B: programme, organisation and account pages (card style)**
- A very pale tinted background. Content in white cards with rounded corners, thin borders and soft shadows.
- Plenty of empty space. Normal reading-size text.
- A dark gradient header card with white text and translucent chips.
- One strong accent colour for the main button, which is large, fully rounded and has a glow.
- Small icons in tinted squares beside facts.
- Status as a small coloured dot plus a word.

**Shared by both**
- The dark header bar and a dark footer with four columns of links.
- A clean, rounded, modern sans-serif typeface throughout.

## 4. How it behaves

- Style A is built for scanning: the eye runs down the date columns and the colours do the work.
- Style B is built for reading one thing and pressing one button.
- The change between the two is abrupt. They look like two different products.
- Hover and focus effects were not examined.

## 5. What labtrackr takes

- **Density on the board.** Small text, tight rows, thin lines, light shading on alternate rows. This is what makes it feel like a tracker and not a job site. Aim for all 25 listings visible without scrolling on a laptop.
- **Colour that carries meaning, used sparingly.** One colour per status and nowhere else.
- **A calmer, roomier detail page** with cards and a single obvious button.
- **A clear dark heading row on the table** so the columns read at a glance.
- **Dot plus word for status** in lists and cards.
- **Group bands across the full table width.**

## 6. What labtrackr does differently

- **Its own colours.** Not dark blue with pale green, and not purple-blue links. Trackr's whole palette is cool. A simple way to be clearly different: neutral greys for the page and table, plus **one warm accent** (for example an amber or a coral) for links and the main button. Miguel and Sam should pick; this is a suggestion.
- **Its own name mark.** No mountain, no similar logo shape. Plain text "labtrackr" is enough for v1.
- **Status pills with words** on the board, not coloured date cells. Suggested set, to be checked for contrast on build day:

  | Status | Colour family |
  |---|---|
  | Closing soon | amber |
  | Open | green |
  | Opening soon | blue |
  | Upcoming | grey-blue |
  | Expected | purple, outlined |
  | Rolling | teal |
  | Dates TBC | grey, outlined |
  | Closed | light grey, muted text |

  Outlined pills mark the two states that are not confirmed dates, which supports the data-honesty rule.
- **One style, not two.** Same typeface, same accent, same corner radius on the board and the detail page, so the site feels like one thing.
- **Left-align text columns**, centre only dates and pills. Left-aligned titles are easier to scan than centred ones.
- **Slightly more breathing room than Trackr.** With 25 rows there is space to make rows a little taller and still fit the screen. Easier to read and to tap.
- **Default Tailwind sizes and a system or freely licensed typeface.** No need to match Trackr's.
- **Readable by everyone:** never colour alone, text contrast checked, visible keyboard focus.
- **A light footer** with "Built by Miguel", LinkedIn, GitHub and the suggest link, as the plan says. No four-column footer.

## 7. Gaps

- No measurements were taken. "Small", "tight" and the colour names are judgements by eye.
- Typeface names are not recorded.
- Dark mode, hover states, focus states and loading states were not looked at.
- Trackr's marketing site outside the hub page was not reviewed.

## 8. Screenshots

- Style A: `02-board-wide.png`, `05-events-laptop.png`
- Style B: `03-programme-laptop.png`, `04-company-laptop.png`, `07-login-laptop.png`, `07-create-account-laptop.png`
- Marketing: `06-trackers-hub-laptop.png`
