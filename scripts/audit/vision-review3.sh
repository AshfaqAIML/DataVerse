#!/bin/bash
set -u
cd /home/z/my-project
OUT="scripts/audit/vision"; mkdir -p "$OUT"
P='You are a strict visual QA reviewer for a premium educational technology platform (indigo accent, academic-premium aesthetic). Review this screenshot for CONCRETE visual defects only — no praise. Categories: (1) typography; (2) spacing/alignment; (3) color/contrast; (4) layout (overflow, clipping, overlap, broken grids); (5) components (cards, buttons, badges, tables, charts); (6) broken/placeholder-looking things. LOCATION + WHAT per defect; "ok" if a category is clean. Terse, max 180 words. Ignore the small dark circular dev-overlay button at edges. Note: pages may legitimately have unrevealed sections below the fold.'
review() { local img="$1" label="$2" ctx="${3:-}"
  echo "=== $label ==="
  z-ai vision -p "$P $ctx" -i "scripts/audit/review/$img.jpg" -o "$OUT/$label.json" 2>/dev/null
  python3 -c "
import json
try:
  d=json.load(open('$OUT/$label.json'))
  c=d.get('choices',[{}])[0].get('message',{}).get('content','') if isinstance(d,dict) else ''
  print(c[:1500] if c else 'NO CONTENT')
except Exception as e: print('PARSE FAIL', e)"
}
review 02-explore-d-light-top explore-top "Context: course catalogue / explore page top with search + filter chips + course cards. Desktop, LIGHT."
review 32-assessments-d-light-top assessments "Context: Assessment Center list page (quizzes, checkpoints, finals). Desktop, LIGHT."
review 01-home-m-light-s1 home-m-s1 "Context: academy homepage on MOBILE 390px, top section (header, hero). LIGHT."
review 01-home-m-light-s2 home-m-s2 "Context: academy homepage mobile 390px, second section. LIGHT."
review 35-mobile-nav-m-dark mobile-nav "Context: MOBILE navigation sheet overlay (dark theme) with grouped nav links. 390px."
review 01-home-t-light-top home-t-top "Context: academy homepage on TABLET 834px, top section. LIGHT."
review 31-dashboard-d-dark dashboard-dark "Context: signed-in student dashboard, desktop, DARK theme (deep ink background)."
review 01-home-d-dark home-dark2 "Context: academy homepage desktop, DARK theme. Focus: dark-theme color consistency, contrast, any light-theme leftovers."
review 36-assessment-runner-d-light assessment-runner "Context: quiz runner UI — question, options, timer, progress. Desktop, LIGHT."
review 12-sql-home-d-light-top sql-home "Context: SQL course home page top. Desktop, LIGHT."
