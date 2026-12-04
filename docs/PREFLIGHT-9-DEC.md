# labtrackr pre-flight: Wed 9 Dec, 14:00–14:30

Goal: everything installed and every account ready, so the 17 Dec session is pure building.
Open Claude Code and say "labtrackr pre-flight". Claude checks each step as you go.

## 1. Node.js (5 min)
1. Go to **nodejs.org** and download the **LTS** macOS installer (.pkg). Run it and accept the defaults.
2. Open a new Terminal window and type `node -v` then `npm -v`. Both should print a version number.
   (You can also type `! node -v` straight into Claude Code.)

## 2. GitHub CLI (5 min)
1. Go to **cli.github.com** and download the macOS installer. Run it.
2. In Terminal, run `gh auth login`. Choose GitHub.com, then HTTPS, then "Login with a web browser". Paste the one-time code shown in the browser.
3. Check it worked with `gh auth status`. It should say "Logged in to github.com".

## 3. Vercel (2 min)
1. Go to **vercel.com**, choose Sign Up, then **Continue with GitHub**, and pick the **Hobby** (free) plan.
2. You don't need to do anything else yet. Claude connects the repo on the 17th.

## 4. Google Sheet "labtrackr data" (10 min)
1. Create a new Google Sheet named **labtrackr data**.
2. Rename the first tab **Listings**. Then use File → Import → Upload `data/listings.csv` (from this repo), and choose "Replace current sheet" with the separator detected automatically.
3. Add a second tab called **Labs** with this header row (the data comes from the 16 Dec PI map):
   `id, pi_name, lab_name, department, institution, fields, research_summary, lab_link, takes_undergrads, last_verified, notes`
4. Select the date columns (opens, closes, last_verified) and set Format → Number → **Plain text**. This stops Sheets reformatting `2027-02-01`.
5. Go to File → Share → **Publish to web**. Choose the **Listings** tab, select **Comma-separated values (.csv)**, and click Publish. Copy the URL.
6. Repeat step 5 for the **Labs** tab.
7. Give both URLs to Claude, which saves them for the build.
   Keep the Sheet itself private. Publishing to web only exposes the CSV, which is meant to be public anyway.

## 5. Google Form "Suggest a listing" (5 min)
1. Go to forms.google.com and create a blank form called **Suggest a listing (labtrackr)**.
2. Add these questions:
   - Opportunity name (short answer, required)
   - Organisation (short answer, required)
   - Link to official page (short answer, required)
   - Anything else? Dates, eligibility (paragraph, optional)
3. In Settings, turn **off** "Collect email addresses" (no personal data needed).
4. Press Send, choose the link icon, and copy it. Give it to Claude.

## 6. Spot-check the listings (whatever time is left)
Open 4–5 links from the Sheet and confirm the dates. Start with the Microbiology Society, Genetics Society, RMS and one Amgen row.
Check the blocked sites in `RESEARCH-NOTES.md` by hand if you have time.

**Done when** `node -v` works, `gh auth status` shows you're logged in, the Vercel account exists, and Claude has 3 links: the Listings CSV, the Labs CSV, and the Form.
