# Deploying labtrackr to Vercel

The site is a standard Next.js app. Vercel builds it from GitHub every time `main` changes, and builds a preview for every pull request.

## First deploy (once, about 3 minutes, Miguel)
1. Sign in at vercel.com with "Continue with GitHub".
2. **Add New → Project**, then **Import** `kerulan/labtrackr`. If it isn't listed, click "Adjust GitHub App Permissions" and give Vercel access to that repo.
3. Framework preset: Next.js (detected). Leave the build settings as they are.
4. Open **Environment Variables** and add both (values are in `.env.local` on Miguel's Mac, and in Claude's memory):
   - `LISTINGS_CSV_URL`: the Sheet's Listings tab, published as CSV
   - `LABS_CSV_URL`: the Sheet's Labs tab, published as CSV
5. Click **Deploy**. When it finishes, the site is at `labtrackr.vercel.app` (or the name Vercel offers; it can be changed under Settings → Domains).
6. Turn on analytics: Project → **Analytics** tab → Enable (Web Analytics, free tier).

If the env vars are missing the site still works: it falls back to the CSVs in `data/`, so it shows the data as of the last commit instead of the live Sheet.

## After that
- Every merge to `main` redeploys automatically.
- Editing the Sheet needs no deploy: the site re-reads it about once an hour.
- Before merging, run `npm test` and `npm run build` (the PR descriptions record that they passed).

## Checks on the live site
Board filters and search narrow the rows; a detail page opens; "Add to calendar" downloads an `.ics` that imports into Google and Apple Calendar; a tracker choice survives a reload; edit a Sheet cell and see it within an hour.
