#!/bin/bash
# Structured visual QA via vision model over review screenshots.
set -u
cd /home/z/my-project
OUT="scripts/audit/vision"
mkdir -p "$OUT"

PROMPT_PREFIX='You are a strict visual QA reviewer for a premium educational technology platform (design language: refined academic, indigo accent, Fraunces display + Inter UI + Newsreader prose + JetBrains Mono code; light theme "Daylight" / dark theme "Observatory"). Review this screenshot for CONCRETE visual defects only — no praise, no generalities. Report: (1) typography problems (sizes, hierarchy, cramped line-height, overflow); (2) spacing problems (inconsistent gaps, cramped or excessive whitespace, misalignment); (3) color/contrast problems (low contrast text, wrong-looking colors for the stated theme, illegible elements); (4) layout problems (overflow, clipping, elements cut off, overlapping, squeezed columns, broken grids); (5) component problems (buttons, cards, badges, code blocks, tables, nav issues); (6) anything that looks broken, unfinished, placeholder, or generic. For each defect give LOCATION (which section) + WHAT is wrong. If a category has no issue say "ok". Be specific and terse. Max 220 words.'

review() { # image label extra-context
  local img="$1" label="$2" ctx="${3:-}"
  echo "=== $label ==="
  z-ai vision -p "$PROMPT_PREFIX $ctx" -i "scripts/audit/review/$img.jpg" -o "$OUT/$label.json" 2>/dev/null
  python3 -c "
import json,sys
try:
  d=json.load(open('$OUT/$label.json'))
  c=d.get('choices',[{}])[0].get('message',{}).get('content','') if isinstance(d,dict) else str(d)
  if not c and isinstance(d,dict): c=d.get('content','') or d.get('data','') or str(d)[:2000]
  print(c[:1800] if c else 'NO CONTENT')
except Exception as e:
  print('PARSE FAIL', e)
"
}

review 01-home-d-light home-light "Context: academy HOMEPAGE, desktop 1440px, LIGHT theme (background should be near-white paper)."
review 01-home-d-dark home-dark "Context: academy HOMEPAGE, desktop 1440px, DARK theme (background should be deep ink/navy, NOT white)."
review 08-course-d-light course-light "Context: Python course home page, desktop, LIGHT theme."
review 31-dashboard-d-light dashboard-light "Context: signed-in student dashboard, desktop, LIGHT theme."
review 33-tutor-d-light tutor-light "Context: AI tutor chat page (Ada), desktop, LIGHT theme."
review 06-roadmap-d-light roadmap-light "Context: learning-path roadmap page, desktop, LIGHT theme."
