#!/usr/bin/env bash
set -u
O="scratch/vlm-ana"
PROMPT='You are QA-reviewing the analytics and roadmap surfaces of DataVerse Academy (a data-science learning platform). Screenshots are mid-page views of a personalized dashboard, its empty states, learning roadmap graphs and a programme map. For EACH image verify concisely: (1) Do the charts render completely — heatmap grids, area chart with axis labels, radar, timeline dots, progress bars, radial rings — with readable labels and no clipped or overlapping elements? (2) Are card layouts balanced (headers, spacing, alignment), text legible in both themes? (3) Do empty states look intentional (dashed borders, helpful copy) rather than broken? (4) Any misaligned numbers, overlapping bars/labels, truncated text, or elements overflowing containers? (5) Polish 1-10. Cite exact regions for defects. Number answers Image 1, Image 2 …'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run seeded "scratch/ana-dash-top-dark.png" "scratch/ana-dash-mid-dark.png" "scratch/ana-dash-mid2-dark.png" "scratch/ana-dash-light.png"
run empty "scratch/ana-empty-dark.png" "scratch/ana-empty-mid-dark.png"
run roadmap "scratch/ana-roadmap-top-dark.png" "scratch/ana-roadmap-clusters-dark.png" "scratch/ana-roadmap-light.png"
run classical "scratch/ana-classical-map.png"
run mobile "scratch/ana-dash-mobile.png" "scratch/ana-roadmap-mobile-full.png"
echo ALL-DONE
