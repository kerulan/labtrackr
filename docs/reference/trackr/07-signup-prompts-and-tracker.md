# 07 Sign-up prompts and the personal tracker

This note covers only what a logged-out visitor can see. No account was created and nobody signed in.

## 1. Pages viewed

- The "my status" controls on `app.the-trackr.com/uk-finance/summer-internships` (4 Dec 2026)
- `app.the-trackr.com/account/login` (4 Dec 2026). Reached by being redirected, not by choice.
- `app.the-trackr.com/account/create` (4 Dec 2026). Looked at only; nothing was typed or submitted.

## 2. What the page is for

The personal tracker lets a student record, per opportunity, how far their own application has got, then filter the board by it. It is the reason to make an account, and Trackr uses it to turn visitors into members.

## 3. What is on it, top to bottom

**On the board**
- The first column of every row is the visitor's own status. It reads "not applied" in red italics, with a small arrow.
- Opening it shows 13 choices in a plain list. In order, they run: interested; application submitted; six kinds of test and interview stage; assessment centre; offer received; rejected; not interested; not applied.
- Above the table, a "filter by my status" control sits beside the other filters.

**The sign-up popup**
- Covers the middle of the board on a first visit, with the page dimmed behind it.
- Logo, a headline, a one-line promise that it is free and quick, four benefits each with a tick, one large sign-up button, and a small "maybe later" link. There is also a close cross.

**The log-in page**
- A centred white card: email, password, a log-in button, and links to create an account or reset a password.

**The create-account page**
- A full-screen dark page. A headline, a one-line pitch, then four numbered boxes naming the steps: interests, education, about you, final details. One button to start.

## 4. How it behaves

- The row dropdown opens for a logged-out visitor and shows its choices.
- Clicking the "filter by my status" control while logged out sent the browser straight to the log-in page.
- The popup appeared on the first visit and not on later visits in the same browser. "Maybe later" dismissed it.
- From the popup's own wording, an account also brings application alerts and a CV review, and members can filter the board in more ways.

## 5. What labtrackr takes

- **Put the tracker in the first column of the board**, on every row, so it is the first thing in each line. `TrackButton` in the plan can sit there.
- **A neutral default that reads as "nothing yet".** Trackr's "not applied" does this. labtrackr's default can simply be an empty "Track" control.
- **A "my tracker" filter beside the other filters.** Already in the plan (and first on the cut list).
- **Stages in the order they happen.** labtrackr's five (Interested, Applied, Interview, Offer, Rejected) follow the same order as Trackr's 13.

## 6. What labtrackr does differently

- **No account, no log-in wall.** labtrackr saves the tracker in the visitor's own browser. It works on the first click. This is a real advantage over Trackr and worth saying on the page.
- **Say plainly where the tracker lives:** "saved in this browser only; clearing your browser data or switching device loses it". Otherwise someone will lose their list and not know why.
- **Five stages, not 13.** Research placements rarely have six kinds of test. One "Interview" stage is enough.
- **Consider a sixth state, "Not for me",** to hide listings a student is not eligible for (most schemes exclude first-years). Trackr's "not interested" does this job. This is not in the plan; raise it with Miguel rather than adding it silently.
- **No popup on arrival.** Nothing to sell, and it hides the board.
- **No sign-up steps.** Accounts are on the "after v1" list (Supabase). If they are added later, Trackr's four-step outline is a reasonable shape to compare against.

## 7. Gaps

- **Everything behind the login is unknown:** how a chosen status looks on a row, whether there is a separate "my applications" page, what the extra member filters are, and how alerts work.
- Whether choosing a status on a row (as opposed to using the filter) also redirects a logged-out visitor was not tested.
- The steps after the first create-account screen were not opened.
- If these gaps matter, Sam can look at them in a personal Trackr account and describe them. The notes should not be extended by signing in with an automated browser.

## 8. Screenshots

- `07-signup-popup-laptop.png`
- `07-login-laptop.png`
- `07-create-account-laptop.png`
