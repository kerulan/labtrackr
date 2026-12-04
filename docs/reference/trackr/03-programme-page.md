# 03 Programme page (one opportunity)

## 1. Pages viewed

- `app.the-trackr.com/programme/ppoepzhhl6/assessed-internship-programme-2027` (4 Dec 2026, laptop width, then phone width)

Trackr has 8,639 pages of this type. They all use this one template, so one was enough.

## 2. What the page is for

Everything about a single opportunity on one screen: is it open, when does it close, what the process is, what you need, and a button to apply on the official site.

## 3. What is on it, top to bottom

1. **Breadcrumb trail:** sector › board › organisation. Each part is a link back.
2. **Header card**, full width, dark with a colour gradient and rounded corners. Inside: the organisation's logo and name, the opportunity title in large type, then three small chips: status (with a dot), which board it belongs to, and its category.
3. **Two columns below.**

**Left column (wider), three cards:**
- *Application process:* the stages as a numbered vertical list joined by a line, then a highlighted strip saying which stage this year's process has reached.
- *What you'll need:* three small tiles side by side, one per document, each marked required or not required. The required one is tinted.
- *At a glance:* a few facts with a small icon each (two on the page viewed).
- *Get ready:* a list of outside links (one on the page viewed, to the official careers site).

**Right column (narrower), two cards:**
- *Status card:* the status word in colour, a sentence counting down ("closes in N days"), two tiles for the opened and closing dates, a large apply button, and a small link back to the board.
- *Other opportunities at this organisation:* a list of titles, each with its board named underneath and a status dot on the right, ending in a "show more" link.

4. Site footer.

## 4. How it behaves

- The apply button goes to the official application site, not to a Trackr form.
- The breadcrumb, the "view on the tracker" link and the other-opportunities list all lead back into Trackr, so the page is never a dead end.
- The countdown is worked out from today's date.
- On a phone the two columns become one, and the status card moves up to sit directly under the header (note 08).
- Nothing on this page asked for a login.

## 5. What labtrackr takes

For `app/listing/[id]/page.tsx`:

- **Breadcrumb back to the board.**
- **A header with title, organisation and a status pill.**
- **A status card that answers "can I apply and by when?" first:** status word, a countdown sentence, opens and closes tiles, and one large button to the official page.
- **Small "required or not" tiles.** labtrackr's version answers the questions its users actually have:
  - Who applies: student or supervisor
  - Membership needed: yes or no
  - Year of study allowed
  - UK only or international
- **An "at a glance" block** for funding amount, location and field.
- **"Other listings from this organisation."** Useful for Imperial (3 rows), GSK (2) and Pfizer (2). The five Amgen rows share a programme but have different host organisations, so they would need matching on the programme name instead.
- **Status card first on a phone.**

Example with labtrackr's own data, `microsoc-vacation` viewed on 17 Dec 2026: status "Open", "Closes in 55 days", opened 10 Dec 2026, closes 10 Feb 2027, tiles "Supervisor applies" and "Membership needed", funding "Up to £4,090.40".

## 6. What labtrackr does differently

- **Show "last verified" and the source type on the status card.** This is labtrackr's main promise and Trackr has no equivalent.
- **When dates are missing, say so in the status card:** the `expected` wording quoted from the official page, or "Dates TBC". No countdown when there is no confirmed closing date.
- **Add the `.ics` calendar download and the tracker button to the status card.** Both are in the plan; Trackr's page had neither visible when logged out.
- **No "process stage reached" strip.** labtrackr has no data on how far a scheme's selection has got.
- **Show the full `notes` text.** Trackr keeps notes on the board; labtrackr's notes are longer and belong here.
- **Own header style.** Do not reproduce the dark gradient card.

## 7. Gaps

- Only one programme page was opened, and it was for an open opportunity. How a closed or not-yet-open one looks was not seen.
- The parent "group" page (for an opportunity with several versions) was not opened.
- Whether a logged-in visitor sees a tracker control on this page is unknown.

## 8. Screenshots

- `03-programme-laptop.png`
