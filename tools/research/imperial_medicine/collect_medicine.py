"""One-off RESEARCH tool, NOT app code: Imperial Faculty of Medicine biology PIs.
Input: saved profiles.imperial.ac.uk search-result pages (pages/*.html, made by crawl_search.sh).
Keeps: the 7 lab-biology departments, PI-level titles, people whose Fields of Research include a biological area.
Then fetches each kept profile (1.2 s apart) for campus (public) and email + bio excerpt (PRIVATE, gitignored)."""
import csv, datetime, html, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parse_pages import stubs_from
import glob

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.expanduser("~/Projects/labtrackr")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) labtrackr-research"
TODAY = datetime.date.today().isoformat()

DEPTS = {
    "Department of Brain Sciences": "Brain Sciences",
    "Department of Infectious Disease": "Infectious Disease",
    "Department of Immunology and Inflammation": "Immunology and Inflammation",
    "Department of Surgery & Cancer": "Surgery & Cancer",
    "National Heart & Lung Institute": "National Heart & Lung Institute",
    "Department of Metabolism, Digestion and Reproduction": "Metabolism, Digestion and Reproduction",
    "Institute of Clinical Sciences": "Institute of Clinical Sciences",
}
EXCLUDE_TITLE = re.compile(r"^(Honorary|Visiting|Emeritus|Teaching|Senior Teaching|Principal Teaching|Research (Associate|Assistant|Postgraduate)|Academic Visitor|Clinical Research Fellow|Clinical Lecturer|Research Technician)", re.I)
PI_TITLE = re.compile(r"\b(Professor|Reader|Lecturer|Chair)\b|^(Head|Director)\b|(Future Leaders|Sir Henry Dale|Safra|Wellcome|CRUK|Imperial College Research|Advanced|Senior Research|Principal Research|Independent Research)[^,]*Fellow", re.I)
FOR_TAG = [
    (r"microbiolog|virolog|bacteriolog|parasitolog|mycolog", "microbiology"),
    (r"immunolog|infectious", "infection-immunity"),
    (r"neuroscien|neurobiolog|biological psychology", "neuro"),
    (r"genetic|genomic|epigenetic", "genetics"),
    (r"biochemistry", "biochem"),
    (r"cell biology|developmental biology|stem cell|reproductive", "cell-developmental"),
    (r"structural biology|biophysics", "structural"),
    (r"bioinformatic|computational biology|systems biology", "computational"),
    (r"physiology|pharmacology", "physiology-pharmacology"),
    (r"oncology|cancer", "cancer"),
    (r"cardiovascular|respiratory", "cardio-respiratory"),
    (r"endocrinolog|metabolism|nutrition", "metabolism-endocrine"),
]
BIO_GATE = {"microbiology", "infection-immunity", "neuro", "genetics", "biochem", "cell-developmental",
            "structural", "computational", "physiology-pharmacology", "cancer"}  # at least one needed

def tags_for(fors):
    return sorted({tag for f in fors for pat, tag in FOR_TAG if re.search(pat, f, re.I)})

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=30) as r:
        return r.read().decode("utf-8", "ignore")

stubs = {}
for page in sorted(glob.glob(f"{HERE}/pages/*.html")):
    for st in stubs_from(page):
        stubs.setdefault(st["pid"], st)
kept, stats = [], dict(all=len(stubs), dept=0, pi=0, bio=0)
for st in stubs.values():
    dname = next((v for k, v in DEPTS.items() if st["dept"].startswith(k)), None)
    if not dname: continue
    stats["dept"] += 1
    if EXCLUDE_TITLE.search(st["title"]) or not PI_TITLE.search(st["title"]): continue
    stats["pi"] += 1
    tags = tags_for(st["fields_of_research"])
    if not BIO_GATE & set(tags): continue
    stats["bio"] += 1
    if re.search(r"neurotechnolog", st["title"], re.I): tags = sorted(set(tags) | {"neurotech"})
    kept.append({**st, "department": dname, "tags": tags})
print(f"stubs {stats['all']} -> in 7 depts {stats['dept']} -> PI titles {stats['pi']} -> biology fields {stats['bio']}", file=sys.stderr)

CAMPUSES = ["Hammersmith", "South Kensington", "St Mary", "Charing Cross", "White City", "Chelsea and Westminster", "Royal Brompton", "Silwood Park"]
pub, priv = [], []
for i, k in enumerate(kept, 1):
    url = f"https://profiles.imperial.ac.uk/{k['pid']}"
    try:
        t = html.unescape(re.sub(r"<[^>]+>", "\n", re.sub(r"<script.*?</script>|<style.*?</style>", "", get(url), flags=re.S)))
    except Exception as e:
        print(f"  {k['pid']}: FAILED {e}", file=sys.stderr); time.sleep(1.2); continue
    head = t.split("\nBIO\n")[0]
    campus = next((c + ("'s Hospital" if c == "St Mary" else "") for c in CAMPUSES if c in head), "")
    m = re.search(r"\nBIO\n(.*?)(?:\n[A-Z][A-Z ]{3,}\n|$)", t, re.S)
    bio = re.sub(r"\s+", " ", m.group(1)).strip()[:600] if m else ""
    email = next(iter(re.findall(rf"{re.escape(k['pid'])}@imperial\.ac\.uk", t)), "")
    pub.append(dict(id=f"imperial-{k['pid']}", pi_name=k["name"], lab_name="", department=k["department"],
                    section=campus, institution="Imperial College London", fields=",".join(k["tags"]),
                    research_summary=k["title"] + (" — " + "; ".join(k["fields_of_research"]) if k["fields_of_research"] else ""),
                    lab_link=url, takes_undergrads="", last_verified=TODAY, notes=""))
    priv.append(dict(id=f"imperial-{k['pid']}", pi_name=k["name"], title=k["title"], campus=campus,
                     fields=",".join(k["tags"]), email=email, profile=url, bio_excerpt=bio))
    if i % 25 == 0: print(f"  {i}/{len(kept)} profiles", file=sys.stderr)
    time.sleep(1.2)

COLS = ["id","pi_name","lab_name","department","section","institution","fields","research_summary",
        "lab_link","takes_undergrads","last_verified","notes"]
with open(f"{REPO}/data/labs-imperial-medicine.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=COLS); w.writeheader(); w.writerows(sorted(pub, key=lambda r: (r["department"], r["pi_name"])))
with open(f"{REPO}/private/imperial-pi-contacts-medicine.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(priv[0].keys())); w.writeheader(); w.writerows(priv)
print(f"done: {len(pub)} public rows, {len(priv)} private rows", file=sys.stderr)
