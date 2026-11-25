#!/usr/bin/env bash
set -u
O="scratch/vlm-final"
PROMPT='You are the visual-QA reviewer for DataVerse Academy graphs and charts (hand-rolled SVG visualizations: scientific charts, algorithm graphs, network diagrams, dashboards). For EACH image verify concisely: (1) Do the main charts/graphs render fully — axes with tick labels, axis titles, legends, data marks, highlighted paths? (2) Any clipped/cut-off text, overlapping elements, empty or broken chart regions, unreadable low-contrast labels? (3) Do the side panels (sliders, chips, readouts, tables, narration) look clean and aligned? (4) On mobile screenshots: is the layout usable (no content spilling past the card edges)? (5) Polish score 1-10. Cite the exact chart/region for every defect. Number your answers Image 1, Image 2, ...'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run A-home "scratch/viz-audit2/home-desktop-dark.png" "scratch/viz-audit2/home-desktop-light.png" "scratch/viz-audit2/home-mobile-dark.png"
run B-math "scratch/viz-audit2/mathlab-desktop-dark.png" "scratch/viz-audit2/mathlab-desktop-light.png" "scratch/viz-audit2/mathlab-mobile-dark.png" "scratch/viz-audit2/math-lesson-desktop-dark.png"
run C-graphkit "scratch/viz-audit2/graphlab-desktop-dark.png" "scratch/viz-audit2/graphlab-desktop-light.png" "scratch/viz-audit2/graphlab-mobile-dark.png"
run D-bik "scratch/viz-audit2/insights-desktop-dark.png" "scratch/viz-audit2/insights-desktop-light.png" "scratch/viz-audit2/insights-mobile-dark.png"
run E-mllab "scratch/viz-audit2/mllab-sup-desktop-dark.png" "scratch/viz-audit2/mllab-deep-desktop-dark.png" "scratch/viz-audit2/mllab-deep-mobile-dark.png" "scratch/viz-audit2/mllab-hub-desktop-light.png"
run F-classical "scratch/viz-audit2/cl-search-desktop-dark.png" "scratch/viz-audit2/cl-search-desktop-light.png" "scratch/viz-audit2/cl-gametree-desktop-dark.png" "scratch/viz-audit2/cl-csp-desktop-dark.png" "scratch/viz-audit2/cl-knowledge-desktop-dark.png" "scratch/viz-audit2/cl-bayes-desktop-dark.png" "scratch/viz-audit2/cl-search-mobile-dark.png" "scratch/viz-audit2/cl-knowledge-mobile-dark.png"
run G-libviz-roadmap-dash "scratch/viz-audit2/libviz-pandas-desktop-dark.png" "scratch/viz-audit2/roadmap-desktop-dark.png" "scratch/viz-audit2/roadmap-mobile-dark.png" "scratch/viz-audit2/dashboard-desktop-dark.png" "scratch/viz-audit2/dashboard-mobile-dark.png" "scratch/viz-audit2/dashboard-desktop-light.png"
echo ALL-DONE
