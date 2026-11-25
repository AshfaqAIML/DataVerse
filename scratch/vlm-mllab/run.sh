#!/usr/bin/env bash
set -u
O="scratch/vlm-mllab"
PROMPT='You are QA-reviewing the Machine Learning Laboratory of DataVerse Academy (interactive ML education). FULL-PAGE screenshots. For EACH image verify concisely: (1) Does the main chart render completely — axes with labels/ticks, data points, decision boundary or curve, legends? (2) Do controls (sliders, segmented buttons, chips) and stat readout cards render cleanly without overlap? (3) Is the explanation/code panel readable, not clipped at panel edges? (4) Any clipped text, overlapping elements, empty/broken regions, misaligned tables, unreadable low-contrast text? (5) Polish score 1-10. Cite exact regions for defects. Number answers Image 1, Image 2 …'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run hub "scratch/mllab-hub.png"
run svm "scratch/mllab-svm.png" "scratch/mllab-svm.png"
run hac "scratch/mllab-hac.png"
run roc "scratch/mllab-roc.png" "scratch/mllab-dark.png"
run epochs "scratch/mllab-epochs.png" "scratch/mllab-lesson-embed.png"
run mobile "scratch/mllab-mobile.png"
echo ALL-DONE
