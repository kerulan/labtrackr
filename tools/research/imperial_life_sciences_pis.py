"""One-off RESEARCH tool, NOT app code: the app must never import this.
Rerun: download the Life Sciences academic-and-research page to acad.html and the 10 theme pages to theme-<slug>.html in this folder, then run it.
(Originally run 4 Dec 2026 from a scratch folder.): builds the Imperial Life Sciences PI list.
Public CSV -> repo data/; private CSV (emails, bio excerpts) -> repo private/ (gitignored).
Polite: 1.2 s between requests, robots.txt respected (only /people listing + profile 'About' pages)."""
import csv, html, re, sys, time, urllib.request, datetime, os

S = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.expanduser("~/Projects/labtrackr")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) labtrackr-research"
TODAY = datetime.date.today().isoformat()

THEME_TAG = {
    "cell-and-developmental-biology": "cell-developmental", "computational-biology": "computational",
    "ecology-and-ecosystems": "ecology", "engineering-biology": "engineering-biology",
    "evolutionary-biology": "evolution", "genetics": "genetics", "infection-and-immunity": "infection-immunity",
    "neuroscience-": "neuro", "plant-sciences": "plant", "structural-biology": "structural",
}
PI_TITLE = re.compile(r"^(Professor|Associate Professor|Assistant Professor|Proleptic|Chair|Reader|Head|"
                      r"Principal Lecturer|Imperial College Research Fellow|Advanced Research Fellow|"
                      r"Senior Research Fellow|Principal Research Fellow|Associate Provost)", re.I)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "ignore")

def text(s):
    s = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    s = html.unescape(re.sub(r"<[^>]+>", "\n", s))
    return re.sub(r"\n\s*\n+", "\n", s)

acad = open(f"{S}/acad.html", encoding="utf-8", errors="ignore").read()
people = []
for it in re.findall(r'<div class="item col[^>]*>(.*?)</div>', acad, re.S):
    n = re.search(r"<strong>(.*?)</strong><br>\s*(.*?)\s*</p>", it, re.S)
    pid = re.search(r"profiles\.imperial\.ac\.uk/([a-z0-9.\-]+)", it)
    if n and pid:
        title = html.unescape(re.sub(r"\s+", " ", n.group(2))).strip()
        if PI_TITLE.search(title):
            people.append(dict(pid=pid.group(1), name=html.unescape(n.group(1)).strip(), title=title))

themes = {}
for slug, tag in THEME_TAG.items():
    page = open(f"{S}/theme-{slug}.html", encoding="utf-8", errors="ignore").read()
    for pid in set(re.findall(r"profiles\.imperial\.ac\.uk/([a-z0-9.\-]+)", page)):
        themes.setdefault(pid, set()).add(tag)

print(f"{len(people)} PIs to fetch", file=sys.stderr)
pub, priv = [], []
for i, p in enumerate(people, 1):
    url = f"https://profiles.imperial.ac.uk/{p['pid']}"
    try:
        t = text(get(url))
    except Exception as e:
        print(f"  [{i}] {p['pid']}: FAILED {e}", file=sys.stderr); time.sleep(1.2); continue
    campus = "Silwood Park (Ascot)" if "Silwood Park" in t else ("South Kensington" if "South Kensington" in t else "")
    m = re.search(r"\nBIO\n(.*?)(?:\n[A-Z][A-Z ]{3,}\n|$)", t, re.S)
    bio = re.sub(r"\s+", " ", m.group(1)).strip()[:600] if m else ""
    email = next(iter(re.findall(rf"{re.escape(p['pid'])}@imperial\.ac\.uk", t)), "")
    tags = ",".join(sorted(themes.get(p["pid"], [])))
    spec = re.split(r"\b(?:in|of)\b", p["title"], maxsplit=1)
    pub.append(dict(id=f"imperial-{p['pid']}", pi_name=p["name"], lab_name="", department="Life Sciences",
                    section=campus, institution="Imperial College London", fields=tags,
                    research_summary=p["title"], lab_link=url, takes_undergrads="",
                    last_verified=TODAY, notes="" if tags else "Not listed under any Life Sciences research theme"))
    priv.append(dict(id=f"imperial-{p['pid']}", pi_name=p["name"], title=p["title"], campus=campus,
                     fields=tags, email=email, profile=url, bio_excerpt=bio))
    print(f"  [{i}/{len(people)}] {p['pid']} ok", file=sys.stderr)
    time.sleep(1.2)

PUB_COLS = ["id","pi_name","lab_name","department","section","institution","fields","research_summary",
            "lab_link","takes_undergrads","last_verified","notes"]
with open(f"{REPO}/data/labs-imperial-life-sciences.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=PUB_COLS); w.writeheader(); w.writerows(pub)
os.makedirs(f"{REPO}/private", exist_ok=True)
with open(f"{REPO}/private/imperial-pi-contacts.csv", "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(priv[0].keys())); w.writeheader(); w.writerows(priv)
print(f"done: {len(pub)} public rows, {len(priv)} private rows", file=sys.stderr)
