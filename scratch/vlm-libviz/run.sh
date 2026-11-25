#!/usr/bin/env bash
set -u
O="scratch/vlm-libviz"
PROMPT='You are QA-reviewing the Library Studio of DataVerse Academy (interactive Python-library visualizations). These are FULL-PAGE screenshots of demos where every array/table/chart is computed from real operations. For EACH image verify and answer concisely: (1) Does the main visualization render completely (grid cells / data tables / chart axes, ticks, legends, labels)? (2) Do the parameter controls (sliders, selects, chips, buttons) look correctly laid out without overlap? (3) Is the Python code panel present and syntax-highlighted? (4) Any clipped text, overlapping elements, empty/broken regions, misaligned tables, or unreadable low-contrast text? (5) Overall polish score 1-10. Cite the exact region for any defect. Number your answers Image 1, Image 2, ...'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run hub "scratch/libviz-hub.png"
run np "scratch/libviz-np.png" "scratch/libviz-numpy-run.png"
run pd "scratch/libviz-pd.png"
run plt "scratch/libviz-plt.png" "scratch/libviz-plt-run.png"
run sk "scratch/libviz-sk.png"
run dark "scratch/libviz-dark.png"
echo ALL-DONE
