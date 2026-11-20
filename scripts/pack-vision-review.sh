#!/bin/bash
# Visual QA of the prompt-pack document pages via vision model.
set -u
cd /home/z/my-project
OUT="scripts/audit/pack-vision"
mkdir -p "$OUT"

PROMPT_PREFIX='You are a strict document-production QA reviewer. This is one page rendered from a Word/PDF reference document (teal headings, orange left rail marking prompt cards, Times New Roman body). Report only CONCRETE defects: (1) text overflow, clipping or truncation; (2) overlapping elements; (3) broken table layout (misaligned columns, missing borders, header issues, rows split awkwardly); (4) blank or nearly blank page where content was expected; (5) unreadable text (too small, low contrast); (6) chart/image problems (blank chart, cut-off, wrong colors, unreadable labels); (7) layout problems (weird gaps, misaligned indents, inconsistent margins); (8) anything that looks broken, unfinished or placeholder. For each defect state WHERE on the page it is. If a category has no issue, say ok. Be terse and specific. Max 120 words.'

review() {
  local img="$1" label="$2" ctx="${3:-}"
  echo "=== $label ==="
  z-ai vision -p "$PROMPT_PREFIX $ctx" -i "$img" -o "$OUT/$label.json" 2>/dev/null
  python3 -c "
import json
try:
  d=json.load(open('$OUT/$label.json'))
  c=d.get('choices',[{}])[0].get('message',{}).get('content','') if isinstance(d,dict) else str(d)
  if not c and isinstance(d,dict): c=d.get('content','') or str(d)[:1500]
  print((c[:1200] if c else 'NO CONTENT'))
except Exception as e:
  print('PARSE FAIL', e)
"
}

review /tmp/render/pg1-001.jpg cover "Context: document COVER page - warm cream background, teal title, orange accents, meta lines with left orange bar, footer line at bottom. Title must fit, nothing clipped."
review /tmp/render/pg2-002.jpg exec-summary "Context: Executive Summary page - title in teal, justified Times body paragraphs, Roman page number at bottom center."
review /tmp/render/pg3-003.jpg toc "Context: Table of Contents page - entries with dot leaders and page numbers, gray italic refresh note."
review /tmp/render/pg8-008.jpg table1 "Context: page with data table (teal header row, zebra rows) listing interactive courses."
review /tmp/render/pg9-009.jpg figure "Context: page containing a horizontal stacked bar chart (teal + orange bars, 10 school rows) with caption below. Chart must be visible, complete and legible."
review /tmp/render/pg10-010.jpg table4 "Context: page with a 12-row school breakdown table and body text."
review /tmp/render/pg14-014.jpg prompt-start "Context: first page of a prompt card - Heading 'Prompt A3' then bordered prompt text with orange left rail; labels like ROLE, AUDIENCE in teal bold."
review /tmp/render/pg16-016.jpg prompt-mid "Context: continuation of a prompt card - LESSON ANATOMY / QUALITY RULES blocks with the same orange left rail."
review /tmp/render/pg307-0307.jpg appendix "Context: appendix master status table - 6 columns (Code, Subject, School, Status, Lessons, Hours), teal header repeated, zebra rows. Last page of the document."
echo ALL-DONE