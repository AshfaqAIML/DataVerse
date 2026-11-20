#!/usr/bin/env bash
# Design-audit VLM analysis over key screenshots, batched 2 images per call.
set -u
S="scripts/audit/shots"
SA="scripts/audit/shots-auth"
O="scripts/audit/vlm"
PROMPT='You are a world-class product designer doing a rigorous UI/UX design audit of screenshots from "DataVerse Academy", an educational platform. For EACH image (label them Image 1 / Image 2), evaluate: (1) layout structure & visual hierarchy; (2) typography quality (scale, rhythm, weights, line-height); (3) spacing consistency and alignment; (4) color & contrast; (5) component design (cards, buttons, badges, chips - are they refined or generic?); (6) any visible defects: clipped/overflowing text, cramped spacing, misalignment, empty gaps, illegible text, inconsistent radii/shadows, broken images; (7) how far it is from the polish bar of Linear/Vercel/Stripe/Brilliant.org - give a 1-10 polish score; (8) the top 3 highest-impact visual improvements for this specific page. Be specific and concrete - cite exact sections/regions you see. Be critical: this platform aims for a premium academic-tech aesthetic.'
run() {
  name="$1"; shift
  imgs=(); for p in "$@"; do imgs+=(--image "$p"); done
  z-ai vision -p "$PROMPT" "${imgs[@]}" -o "$O/$name.json" 2>&1 | tail -1
}
run home "  $S/01-home-d-light.png" "$S/01-home-d-dark.png"
run home-mobile "$S/01-home-m-light.png" "$S/35-mobile-nav-m-dark.png"
run catalog "$S/02-explore-d-light.png" "$S/04-career-d-light.png"
run course "$S/08-course-d-light.png" "$S/09-part-a-d-light.png"
run lesson "$S/10-lesson-py-d-light.png" "$S/17-math-lesson-d-light.png"
run labs "$S/14-sql-lab-d-light.png" "$S/11-playground-d-light.png"
run dash-tutor "$SA/31-dashboard-d-light.png" "$SA/33-tutor-d-light.png"
run study-quiz "$SA/34-study-d-light.png" "$SA/35-quiz-d-light.png"
run viz-classical "$S/26-viz-lesson-d-light.png" "$S/23-classical-lesson-d-light.png"
echo ALL-DONE
