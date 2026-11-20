#!/bin/bash
# Visual QA review of contact sheets via z-ai vision CLI
set -u
OUT=/home/z/my-project/scratch/final-audit/reviews
mkdir -p "$OUT"

PROMPT='You are a strict principal-level visual QA reviewer auditing screenshots of "DataVerse Academy", a premium educational technology web platform with an "Ink & Indigo" design system (warm paper neutrals, indigo primary, Fraunces display serif headings, Inter UI font, Newsreader prose, JetBrains Mono code). Each image is a labeled contact sheet containing several labeled screenshots (labels in yellow text above each tile). Review EVERY tile and report ONLY genuine defects you can actually see, such as: horizontal overflow or cut-off content; overlapping elements; text clipping or truncation with ellipsis where meaning is lost; unreadable low-contrast text (especially in the dark theme); broken or empty areas; misaligned grids or columns; buttons/controls that look broken; mathematical formulas rendering as raw LaTeX like \\frac or $...$; code blocks without syntax styling; inconsistent spacing; illegible tiny text on mobile; images/icons failing to load (broken image icons). For each defect give: tile label, element, what is wrong. If a tile looks correct and polished, do not comment on it. If everything in the sheet is fine, answer exactly: NO ISSUES. Be concrete and terse.'

for sheet in "$@"; do
  name=$(basename "$sheet" .jpg)
  echo "=== reviewing $name ==="
  z-ai vision -p "$PROMPT" -i "$sheet" -o "$OUT/$name.json" 2>&1 | tail -2
done
echo ALL DONE
