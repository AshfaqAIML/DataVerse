#!/usr/bin/env bash
set -u
O="scratch/vlm-aiviz"
PROMPT='You are QA-reviewing the Knowledge Representation Lab of DataVerse Academy (semantic networks, frames; curved labelled arcs with arrowheads, gold query highlights). FULL-PAGE screenshots. For EACH image verify concisely: (1) nodes with labels, curved edges, arrowheads, edge labels — any label-on-label or label-on-node collisions? (2) frame boxes: do slot rows fit inside their boxes without text colliding? (3) side panels clean? (4) cite exact regions for any defect. (5) Polish 1-10. Number answers Image 1, Image 2 …'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run kr2 "scratch/aiviz-kr-semnet-dark.png" "scratch/aiviz-kr-frames-dark.png" "scratch/aiviz-kr-semnet-light.png"
run planning2 "scratch/aiviz-planning-graph-dark.png"
echo ALL-DONE
