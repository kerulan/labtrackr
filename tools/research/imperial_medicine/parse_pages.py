"""Parse saved profiles.imperial.ac.uk search-result pages into stubs: id, name, title, department, fields of research."""
import glob, html, json, re, sys

def stubs_from(page):
    s = open(page, encoding="utf-8", errors="ignore").read()
    parts = re.split(r'data-qa="/([a-z][a-z0-9.\-]+)"', s)
    for pid, chunk in zip(parts[1::2], parts[2::2]):
        chunk = chunk.split('data-qa="/', 1)[0]
        name = re.search(r'aria-label="([^"]+?)(?:&#x27;|\')s profile"', chunk)
        txt = html.unescape(re.sub(r"<[^>]+>", "\n", re.sub(r"<svg.*?</svg>|<script.*?</script>", "", chunk, flags=re.S)))
        lines = [l.strip() for l in txt.split("\n") if l.strip() and l.strip() not in ("view network", "view collaborators")]
        dept = next((l for l in lines if " - Faculty of " in l or l.startswith("National Heart") or l.startswith("Institute of Clinical")), "")
        title = ""
        if dept:
            i = lines.index(dept)
            title = lines[i - 1] if i > 0 else ""
        fors = sorted(set(html.unescape(f) for f in re.findall(r"Filter results by Fields of Research: ([^\"]+)\"", chunk)))
        yield dict(pid=pid, name=html.unescape(name.group(1)) if name else "", title=title, dept=dept, fields_of_research=fors)

if __name__ == "__main__":
    seen = {}
    for page in sorted(glob.glob(sys.argv[1])):
        for st in stubs_from(page):
            seen.setdefault(st["pid"], st)
    json.dump(list(seen.values()), sys.stdout, indent=1, ensure_ascii=False)
