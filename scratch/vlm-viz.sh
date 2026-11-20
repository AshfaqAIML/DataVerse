#!/usr/bin/env bash
set -u
O="scratch/vlm-viz"
PROMPT='You are auditing screenshots of interactive mathematical/statistical visualizations from "DataVerse Academy" (an educational platform). For EACH image (label them Image 1 / Image 2), check rigorously: (1) axis labels, tick labels, legends present and legible; (2) charts rendered correctly - no blank plots, no missing geometry, no clipped text; (3) interactive controls (sliders, buttons, segmented controls) visible and aligned; (4) readout chips readable; (5) light vs dark mode quality where applicable; (6) any visual defects: overlapping elements, text overflow, empty regions, misaligned columns, illegible low-contrast text; (7) overall polish 1-10. Be specific - cite exact regions. Report PASS items briefly and FAIL items in detail.'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run hub "scratch/vl-hub.png" "scratch/vl-hub-dark.png"
run math1 "scratch/vl-coord.png" "scratch/vl-fn.png"
run math2 "scratch/vl-mmul.png" "scratch/vl-opt.png"
run stats1 "scratch/vl-hist.png" "scratch/vl-reg.png"
run stats2 "scratch/vl-hyp.png" "scratch/vl-gradient-dragged.png"
run ds "scratch/vl-knn.png" "scratch/vl-bcast.png"
run ds2 "scratch/vl-algo.png" "scratch/vl-cm.png"
echo ALL-DONE
