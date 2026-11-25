#!/usr/bin/env bash
set -u
O="scratch/vlm-aiviz"
PROMPT='You are QA-reviewing the Classical AI Laboratory of DataVerse Academy (interactive AI-education graphs; graph nodes, curved labelled arcs, arrows). FULL-PAGE screenshots at a mid-run step. For EACH image verify concisely: (1) Does the main graph/diagram render completely — nodes with labels, curved edges with arrowheads, edge labels, highlighted (gold) path/arc, dashed mutex lines where present? (2) Do the side panels (chips, sliders, stats, pseudocode, frontier/domain lists, tables) render cleanly without overlap or clipping? (3) Is the narration strip readable and does it reference real state? (4) Any clipped text, overlapping elements, empty/broken regions, misaligned boxes, unreadable low-contrast text, or text overflowing its container? (5) Polish score 1-10. Cite exact regions for defects. Number answers Image 1, Image 2 …'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run search-bi "scratch/aiviz-search-bi-dark.png" "scratch/aiviz-search-dls-light.png"
run csp "scratch/aiviz-csp-graph-dark.png" "scratch/aiviz-csp-graph-light.png" "scratch/aiviz-csp-sudoku9-dark.png"
run logic "scratch/aiviz-logic-resolution-dark.png" "scratch/aiviz-logic-unify-dark.png"
run planning "scratch/aiviz-planning-graph-dark.png"
run kr "scratch/aiviz-kr-semnet-dark.png" "scratch/aiviz-kr-frames-dark.png" "scratch/aiviz-kr-ontology-dark.png" "scratch/aiviz-kr-kg-dark.png" "scratch/aiviz-kr-semnet-light.png"
run mobile "scratch/aiviz-knowledge-mobile.png"
echo ALL-DONE
