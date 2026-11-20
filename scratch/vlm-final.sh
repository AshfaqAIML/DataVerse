#!/usr/bin/env bash
set -u
O="scratch/vlm-viz"
PROMPT='Final QA pass on interactive educational visualizations (DataVerse Academy). These are FULL-PAGE screenshots, so controls, legends and readouts may appear below the chart. For EACH image (Image 1 / Image 2) verify: (1) chart geometry complete with axis labels, ticks, legends; (2) all controls (sliders with visible labels, buttons, segmented controls) render correctly and nothing overlaps; (3) readout chips present and readable; (4) any clipped text, overlapping elements, empty regions, or low-contrast text; (5) does the page look complete and polished (1-10)? Cite exact regions for any defect.'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run final1 "scratch/vlf-mmul.png" "scratch/vlf-opt.png"
run final2 "scratch/vlf-knn.png" "scratch/vlf-algo.png"
run final3 "scratch/vlf-hist.png"
echo ALL-DONE
