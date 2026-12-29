# labtrackr: launch listings research (4 Dec 2026)

`data/listings.csv` contains 25 rows (19 + 6 neuro/micro rows added 4 Dec afternoon: AMI, BSN, Imperial Brain Sciences UROP, EPS, Anatomical Society, British Pharmacological Society). Every one was checked against its linked page on 2026-12-04. Regenerate it with `cd data && python3 build_listings.py`.
**Rule followed:** `opens` and `closes` are filled only where the page states a date for the 2027 cycle. Other timing information goes in `expected` (wording taken from the official page) or `notes`.

## Spot-check before launch (Miguel)
Pick about 5 rows, open the link, and confirm the date. The highest-stakes rows are:
- `microsoc-vacation`: opens 10 Dec 2026, closes 10 Feb 2027
- `genetics-soc-summer`: opens 5 Jan, closes 1 Mar 2027 (this is a new process: students apply directly)
- `rms-summer`: opens 1 Feb, closes 31 Mar 2027
- `amgen-*`: all close 1 Feb 2027
- `imperial-urop-bursary`: opens Mon 14 Dec 2026, closing date not yet published

## Could NOT verify (sites blocked automated access); check by hand, then add or skip
Retried on 4 Dec with a real browser (agent-browser). Physoc, ICR and UCL show Cloudflare "are you human" checks and the Crick refuses outright. **We don't try to get around bot protection**, so open these in a normal browser instead. The MRC CBU and Cambridge Amgen domains don't resolve at all.

| Scheme | URL to check | What we know (unverified) |
|---|---|---|
| Physiological Society vacation studentships | physoc.org/supporting-you/grants/summer-studentships/ | Older third-party docs suggest up to ~£2,500 and a ~March deadline. The site returned 403. |
| Francis Crick Institute summer student programme | crick.ac.uk/careers-and-study/students/summer-students | The 2026 call was announced around January. The page returned 403, and the news item needs a login. |
| ICR Undergraduate Summer Scholarship Scheme | icr.ac.uk/study-and-careers/undergraduate-summer-scholarship-scheme | Returned 403. |
| UCL Faculty of Life Sciences summer studentships | ucl.ac.uk/life-sciences/... | Returned 403. Possibly UCL students only. |
| Amgen Cambridge host page | amgenscholars.bio.cam.ac.uk (domain doesn't resolve, so the site has probably moved) | Stipend and open date unverified; closing date confirmed via the amgenscholars.com hub. ETH was verified on 4 Dec via browser. |
| MRC Cognition & Brain Sciences Unit summer placement (Cambridge, neuro) | mrc-cbu.cam.ac.uk/vacancies/summer-placement-scheme | The domain didn't resolve. The 2025 guidelines (via search) said 4 places, 6 weeks, penultimate-year UK/ROI students. |
| GSK official UK portal | gsk.connectr.co.uk/getahead | GSK rows currently cite third-party adverts. |
| AstraZeneca 12-month placements (UIPS) | careers.astrazeneca.com/early-talent | The 2027-start adverts appear to have closed in Oct/Nov 2026. |

## Coverage gaps
- **Neuro/neurotech is still thinner than micro.** Neuro-specific rows: BSN lab grant, Imperial Brain Sciences UROP and the EPS bursary (closes 1 Mar 2027). The BNA has no undergraduate summer studentship (its bursaries are for conference travel and ECRs). Checked and skipped: Sainsbury Wellcome Centre (no own scheme; it sits under UCL FLS studentships, which may be UCL-only), UK DRI x In2ScienceUK (unclear audience, only a 2024 cycle listed), and a BNA jobs page (404). Also skipped: Guarantors of Brain (no undergraduate funding: travel grants are PhD/postdoc only). Added: Anatomical Society (closes 19 Mar 2027) and BPS Vacation Studentship (closes 31 Mar 2027; the student applies and the page states no first-year exclusion, which is worth asking BPS about for summer 2027). The 16 Dec PI map, which feeds the Labs tab, will help most here.
- **Few first-year options.** Most schemes exclude first-years. For you, summer 2027 realistically means Imperial UROP (allowed), the AZ and Pfizer summer programmes (no year rule stated), and EMBL by direct contact. Everything else is for Year 2.
- **Industry is the weakest category**, because adverts post per role and close early. It will need the most upkeep.

## Schema changes vs the plan (small, to keep the data honest)
- **New `expected` column:** free text from the official page, e.g. "Reopens end of Feb 2027". It's shown as an **Expected** status instead of guessing dates from last year. It replaces `last_cycle_opens` and `last_cycle_closes`, which few pages give.
- **`recurring` can be `rolling`:** shown as a **Rolling** status (UROP direct contact, EMBL).
- **New `source_type` column:** official, official (programme hub), or third-party. Third-party rows get a small badge.
- **Two extra status cases:** opens is past and there's no close date, which shows "Open (closing date TBC)". Close is in the future and there's no open date, which shows Open or Closing soon based on the close date.

## Checked on 29 Dec 2026 and left out (don't re-research without a reason)
- **Unpaid or no funding:** Twycross Zoo, Chester Zoo, Bristol Zoo Project, Sea Watch Foundation, AFBI, CRUK Scotland Institute.
- **Weak fit:** RIKEN CBS (aimed at graduate students), Lilly science and business (office roles), Dstl, STFC (no biology roles named), WWT (not a student scheme), Science Media Centre (press office).
- **2027 round already closed:** UTRIP Tokyo, Mitacs Globalink. Worth adding in autumn 2027.
- **Unclear who can apply, pay or dates:** Marine Institute Ireland, FutureNeuro, Sea Trust, GIMM, King's IoPPN placements, NIAB, Cardiff on-campus, Quadram ME bursary, QUARTILES.
- **Could not open, check by hand:** Society for Endocrinology (human check), Biozentrum Basel summer programme, N8 CIR internships, Lausanne UNIL summer programme (old link is dead).
- **Lead not checked:** Queen's Belfast Johnston Cancer Research Centre summer programme (page not found; last year's round may have closed at the end of January).
