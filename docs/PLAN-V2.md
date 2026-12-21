> Approved by Miguel on 21 Dec 2026. This copy is the one to edit; the original in `~/.claude/plans/` on his Mac is frozen.

# LabTrackr version 2

## Context
LabTrackr went live on 12 Dec 2026 (https://labtrackr.vercel.app): 34 listings, 594 Imperial PIs, filters, a browser-saved tracker and `.ics` export. Most schemes announce dates between January and March, so listings need to be correct and wider before then. Today's automatic check (GitHub issue #30) flagged 5 official pages that changed and 5 to check by hand.

**Outcome by 31 Jan 2027:** about 100 verified listings, an application checklist, a better PI finder, a calendar people can subscribe to, and a "What's new" page.

## What you decided (21 Dec quiz)
| Topic | Decision |
|---|---|
| Main goal | Best data first |
| Listings | About 100. Year 1, neuro/neurotech, other UK universities, biotech |
| First feature | Application checklist, with default steps by listing type |
| Alerts | Calendar feed. No emails, accounts or stored personal data |
| PI finder | Topic search, shortlist with notes, recent papers link, then UCL and King's |
| New listings | I verify, you skim batches of 10–15, then they go live |
| Code | I review and merge myself until exams end (13 Jan). Sam reviews from 14 Jan |
| Upkeep | I check changed pages each week, you confirm. Drop this if it's too much |

Decisions from 4 Dec stay as they are: Google Sheet as the source, no login, free hosting, same clean table design.

## Where the work runs
A separate session in `~/Projects/labtrackr`, so this chat stays for exams. It pauses when the 5-hour limit reaches 90%. **Your exams come first:** the session never needs you for more than a batch skim, about 10 minutes.

## Steps

### 1. Fix today's data (first)
- Open the 5 changed and 5 blocked pages from issue #30 in the browser. The report only shows that wording disappeared, which could be a page redesign, so nothing changes without reading the page.
- Re-check rows whose dates have just passed: Imperial UROP bursary (opened 14 Dec), Microbiology Society (opened 10 Dec), GSK Global Health (closed 9 Dec).
- Send you one list of proposed date changes. After your OK, update the Sheet and `data/listings.csv` (CRLF line endings), then close the issue.

### 2. Grow from 34 to about 100 listings
- Five or six batches in this order: Year 1 eligible, neuro/neurotech, other UK universities, biotech.
- Every row needs an official page, eligibility taken from its text and a `last_verified` date. Unknown dates stay "Dates TBC". Search the Sheet for the organisation first, to avoid duplicates.
- **100 is a target, not a quota.** If only 80 schemes pass the checks, the site has 80.

### 3. Application checklist (PR 1)
- New `lib/checklist/`: default steps for each of the four listing types, and add, remove and tick functions.
  - Bursary: find a supervisor, project outline, supervisor statement, CV, submit
  - Company: CV, application form, online test, interview
  - University and international: CV, personal statement, referee, submit
- Labelled "suggested steps, check the official page", because these are not official requirements.
- Shown on the listing page once a listing is tracked, with progress such as "2/5" on the board.
- Saved under a new browser key, `labtrackr:checklist:v1`, so existing trackers aren't touched. Follow the pattern in `components/board/use-tracker.ts`.
- The "move to another device" link keeps carrying stages only. The page will say so.

### 4. PI finder (PRs 2 and 3)
- **Topic search:** extend `lib/labs/filter.ts` to match every word typed, include field tags, and use a small hand-written list of related words (for example "synapse" also finds "synaptic" and "neuron"). Best matches first. No AI service or running cost.
- **Shortlist:** save a PI with a private note and a stage (reading, emailed, replied). Browser only.
- **Recent papers:** a PubMed author search link using name and Imperial affiliation, labelled "may include people with the same name".

### 5. Calendar feed (PR 4)
- New route `/calendar.ics` with optional `field`, `year` and `type` filters, built from `lib/calendar/calendar.ts`.
- "Subscribe" buttons for Apple Calendar and Google Calendar. New deadlines that match appear by themselves.
- It follows filters, not your personal tracker, because tracker choices would have to be sent to the server. The existing export still covers tracked listings.
- Limit to state on the page: calendar apps choose how often to refresh, and some ignore the built-in reminders.

### 6. What's new page (PR 5)
- Two optional Sheet columns: `added` (date) and `update_note` (for example "2027-01-06: deadline confirmed").
- `/new` shows schemes that opened, were added or were updated in the last 30 days.
- `lib/data/parse.ts` must treat missing columns as blank, like `years`, so the site keeps working before the Sheet is changed.

### 7. After exams (from 14 Jan)
- UCL and King's PIs: public information only, one university at a time, starting with neuro and microbiology.
- Hand code review back to Sam. Decide whether the weekly checks are worth keeping.

## Files that change
- **New:** `lib/checklist/`, `lib/shortlist/`, `lib/news/`, `app/calendar.ics/route.ts`, `app/new/page.tsx`
- **Edited:** `lib/data/parse.ts`, `lib/labs/filter.ts`, `lib/calendar/calendar.ts`, `components/labs/LabsTable.tsx`, `components/board/BoardTable.tsx`, `app/listing/[id]/page.tsx`, `components/site/SiteNav.tsx`, `app/sitemap.ts`, `data/listings.csv`
- **Docs:** `docs/PROJECT.md`, `progress.md`, `decisions.md` (including the temporary review rule and its end date)

## How each piece is checked
- Tests are written first, as the repo's `CLAUDE.md` requires. Then `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.
- Tried in the browser at laptop and phone width, including reload, blocked storage and a tracker saved before the change.
- Calendar feed: load it in a calendar app and confirm the dates match the Sheet.
- PI finder: 10 trial searches (such as biofilm, synapse, CRISPR) with the results read by hand.
- After each merge: check the live site, confirm branch protection is back on, and send you the link.
- Listings: a second check of every date and eligibility line against the official page before a batch reaches you.

## Risks
- **Upkeep:** 100 listings is about three times today's work. If weekly checks slip, remove weak listings instead of leaving old dates up.
- **Usage:** the listing batches use the most. Features wait if revision needs the limit.
