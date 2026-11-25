#!/usr/bin/env bash
set -u
O="scratch/vlm-ana"
PROMPT='You are QA-reviewing the roadmap and analytics surfaces of DataVerse Academy (learning platform). For EACH image verify concisely: (1) Does the roadmap render as a connected path graph (stage ribbon with nodes and shaded segments, stage cluster cards with subject chips, milestone flags)? (2) Does the Classical AI programme map render (part spine A-F with counts, stat cards, part cards with module rows and milestone chips) with legible labels — any truncation or overlap? (3) Do dashboard charts (bar chart with axis labels, heatmap, rings) render cleanly? (4) Any clipped/overlapping/truncated elements? (5) Polish 1-10. Cite exact regions. Number answers Image 1, Image 2 …'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run roadmap2 "scratch/ana-roadmap-top2.png" "scratch/ana-roadmap-clusters2.png" "scratch/ana-roadmap-light2.png"
run classical2 "scratch/ana-roadmap-classical2.png"
run dash2 "scratch/ana-dash-week2.png" "scratch/ana-dash-empty2.png"
echo ALL-DONE
