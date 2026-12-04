# tools/

Helper scripts used to **gather data**. They are not part of the website.

| Folder | What it holds | Rule |
|---|---|---|
| `research/` | One-off data-collection scripts: `imperial_life_sciences_pis.py` (Life Sciences) and `imperial_medicine/` (Faculty of Medicine; uses agent-browser to page through the staff directory) | The app never imports these. They aren't production code, so the TDD rule in `CLAUDE.md` doesn't apply to them. If one ever becomes part of the app, rewrite it test-first in TypeScript. |

Rules for anything that downloads from the web:
- Respect the site's `robots.txt` and pause at least 1 second between requests.
- Never bypass bot protection ("are you human" pages).
- Public output goes in `data/`. Personal data (emails etc.) goes in `private/` only, which is gitignored.
