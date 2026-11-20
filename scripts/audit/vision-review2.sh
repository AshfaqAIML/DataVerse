#!/bin/bash
set -u
cd /home/z/my-project
OUT="scripts/audit/vision"; mkdir -p "$OUT"
P='You are a strict visual QA reviewer for a premium educational technology platform. Review this screenshot for CONCRETE visual defects only — no praise. Report: (1) typography problems; (2) spacing/alignment problems; (3) color/contrast problems; (4) layout problems (overflow, clipping, overlap, broken grids); (5) component problems (code blocks, equations, tables, buttons, cards); (6) anything broken, clipped, or placeholder-looking. Give LOCATION + WHAT. Say "ok" per category if fine. Terse, max 200 words. Ignore any small dark circular button at the far left/bottom edge (dev overlay) and remember sections may be intentionally not-yet-revealed below the fold.'
review() { local img="$1" label="$2" ctx="${3:-}"
  echo "=== $label ==="
  z-ai vision -p "$P $ctx" -i "scripts/audit/review/$img.jpg" -o "$OUT/$label.json" 2>/dev/null
  python3 -c "
import json
try:
  d=json.load(open('$OUT/$label.json'))
  c=d.get('choices',[{}])[0].get('message',{}).get('content','') if isinstance(d,dict) else ''
  print(c[:1600] if c else 'NO CONTENT')
except Exception as e: print('PARSE FAIL', e)"
}
review 10-lesson-py-d-light-top lesson-py-top "Context: Python course LESSON page top (header, lesson title, objectives), desktop, LIGHT."
review 10-lesson-py-d-light-mid lesson-py-mid "Context: middle of a Python lesson — prose, CODE BLOCKS with syntax highlighting, output panels. LIGHT, desktop."
review 17-math-lesson-d-light-top math-top "Context: Mathematics course lesson top. LIGHT, desktop."
review 17-math-lesson-d-light-mid math-mid "Context: middle of a math lesson — MATHEMATICAL EQUATIONS are the key thing to check (rendering quality, sizing, alignment, fraction/subscript rendering), plus prose typography. LIGHT, desktop."
review 14-sql-lab-d-light sql-lab "Context: interactive SQL laboratory — code editor, results table, schema browser. LIGHT, desktop."
review 23-classical-lesson-d-light-top classical-top "Context: Classical AI digital-textbook lesson top. LIGHT, desktop."
review 26-viz-lesson-d-light-mid viz-mid "Context: data-visualization lesson — CHARTS are the key thing to check (rendering, legibility, labels, colors). LIGHT, desktop."
