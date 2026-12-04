#!/bin/bash
# Pages through profiles.imperial.ac.uk search results for each Faculty of Medicine biology department,
# saving each results page's HTML. Polite: ~3 s per page, one browser, sequential.
export PATH="$HOME/.local/node/bin:$HOME/.local/bin:$PATH"
OUT="$(dirname "$0")/pages"; mkdir -p "$OUT"
DEPTS=(
  "Department of Brain Sciences"
  "Department of Infectious Disease"
  "Department of Immunology and Inflammation"
  "Department of Surgery & Cancer"
  "National Heart & Lung Institute"
  "Department of Metabolism, Digestion and Reproduction"
  "Institute of Clinical Sciences"
)
for d in "${DEPTS[@]}"; do
  slug=$(echo "$d" | tr 'A-Z' 'a-z' | tr -c 'a-z0-9' '-' | tr -s '-')
  q=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote('\"'+sys.argv[1]+'\"'))" "$d")
  agent-browser open "https://profiles.imperial.ac.uk/search?type=user&v=$q" >/dev/null 2>&1; sleep 3
  for n in $(seq 1 60); do
    agent-browser get html body > "$OUT/$slug-$(printf %02d $n).html" 2>/dev/null
    agent-browser find role button click --name "Next page, page $((n+1))" >/dev/null 2>&1 || { echo "$d: $n pages"; break; }
    sleep 3
  done
done
agent-browser close >/dev/null 2>&1
echo DONE
