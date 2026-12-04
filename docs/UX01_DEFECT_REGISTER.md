# DataVerse Academy — UX-01 Defect Register

**Round:** UX-01 (Whole-Website Experience and Quality Assessment)
**Date:** 2026-12-04
**Audited build:** local production standalone, BUILD_ID `r86pjJJDara7OeGxVkDME` (byte-identical family to the live deployment verified in Round 31)
**Method:** agent-browser (Chrome CDP) against `http://localhost:3000`, hash-routed SPA; axe-core (vendored, WCAG 2.0 A/AA) via `agent-browser a11y`; z-ai vision model review of 93 screenshots; `tsc --noEmit`, `bun test`, `eslint`.

**Verdict:** no P0 defects. Navigation, search, code execution, grading, theming,
routing, deep links and error states all work. This round changed no application
code — assessment only, per the round's brief. Fix ownership is assigned to
UX-02 … UX-08.

---

## P0 — blocks testing or navigation

None found. Every audited route renders; no blank pages; no stuck loaders on
the production build; no console errors on any audited route.

## P1 — must fix before final acceptance

None blocking. (The strongest candidates are classed P2 below.)

## P2 — real, user-visible harm (fix in UX-02 / UX-04 / UX-06)

| # | Page / component | Problem | Evidence | User impact | Recommended correction | Owner round |
|---|---|---|---|---|---|---|
| D1 | `#/roadmap` tab pills ("N stages") | 11px text at `opacity-70` on `bg-primary` fails WCAG AA 4.5:1 — axe `color-contrast`, serious. 26 nodes light, 7 dark (includes stage-duration chips `text-ink-3` 11px on `bg-surface-inset`) | `scratch/ux01/a11y/roadmap-{light,dark}.json` | Low-vision users cannot read roadmap stage metadata | Raise text/ink token or drop opacity for those spans | UX-02 tokens, UX-06 verify |
| D2 | Matplotlib lesson reader (`#/matplotlib/lesson/mp-01`) | `tb-accent` kicker + terminology `<dt>` (13px mono) and `tb-chip` (11px) fail AA: 18 nodes dark, 3 light | `scratch/ux01/a11y/matplotlib-lesson-mp01-*.json` | Key lesson metadata/terms illegible to low-vision users in dark theme | Darken/ lighten `tb-accent` per theme; bump chip size | UX-02, UX-06 |
| D3 | `#/lab/python` exercise counter | "1/5" chip: 12px on `bg-black/20` fails AA (1 node, light) | `scratch/ux01/a11y/labpython-light.json` | Progress chip hard to read | Increase chip text/background contrast | UX-02 |
| D4 | `#/subject/python` | Two lesson counts side by side read as a contradiction: subject meta "43 lessons · 4 modules" vs banner "This subject has a fully-authored interactive course: 80 lessons…" (registry subject vs linked programme) | DOM text extract, UX-01 session | Learners cannot tell which count is authoritative; trust erosion | Reword banner to name the two things explicitly ("registry outline: 43 lessons · the full interactive course: 80") or align counts | UX-04 |
| D5 | `src/` lint gate | 19 ESLint errors in production code: 2 × `react-hooks/rules-of-hooks` (conditional hooks: `classicalai/lab/lab-logic.tsx:1225`, `dataviz/charts.tsx:552-553`), rest React-Compiler-era `set-state-in-effect` / `preserve-manual-memoization` | `bunx eslint src --format json` | Latent hook-order bugs (currently benign); blocks a clean UX-08 lint gate | Fix the two rules-of-hooks violations; triage the rest | UX-07/UX-08 |

## P3 — polish (fix only where cheap and safe)

| # | Location | Problem | Evidence |
|---|---|---|---|
| P1 | `#/matplotlib/exam` | Intro framing duplicated: page paragraph and exam card both open "The end-of-subject assessment: …" | innerText extract |
| P2 | `#/playground` | Editor hint duplicated (footer "Tab inserts 4 spaces · …" and Playground Notes card "Tab inserts 4 spaces. …") | innerText match ×2 |
| P3 | `#/placement` | h1 contains a Lucide SVG and only the word "Placement" — icon inside heading is unlabelled; heading under-descriptive | DOM h1 innerHTML |
| P4 | Mobile lesson toolbar | Small tap targets: "0%" chip ~11px text; bookmark/tool icon buttons ~28-32px tall | vision audit 06-mobile |
| P5 | `#/sql/lab` first load | Engine startup banner + largely empty right column (no skeleton for results panel); engine works after ~5-15s | vision audit 03-tools; functional run verified |
| P6 | `#/explore` rows | Wide dead gap between description block and right-aligned badges; weak row density | vision audit 01 |
| P7 | Homepage hero | Feature strip items wrap to two lines close to CTAs; registry-stat column alignment; cosmetic only | vision audit 01 |
| P8 | Known & standing from R31 | Advisory exam 45-min; native-repr lesson displays; muted reader-rail labels ~3.7:1 (subsumed by D1/D2 measurements) | R31 report |

## Verified NON-defects (do not "fix" these)

- **"Clipped at bottom edge"** reports from the vision model are viewport
  screenshots, not page clipping: `scrollWidth == clientWidth` at every
  viewport (320–1440) on every audited route; no horizontal overflow exists.
- **Homepage hero code card** fade at the card bottom is intentional
  decoration; content is complete ("machine-verified" badge renders).
- **Header dropdowns "not opening on click"**: NavMenu opens on hover and
  click *toggles* — automation artifacts from hover-sensitive triggers.
  Keyboard path verified: focus + Enter opens (`aria-expanded=true`),
  Escape closes. Mobile uses the "Site navigation" drawer dialog (verified:
  search, guest notice, sign-in, all sections; Escape closes).
- **Earlier "frozen page" during the dev-server phase**: OOM-killed
  `next dev` restarts (serve.sh respawn window) left chunks unloaded —
  the production build exhibits no such freeze; hash routing, deep links
  and back/forward all verified working.
- **`/study/1` "Lesson not found"**: correct not-found state (local DB
  unseeded); clean recovery link, no crash.
- **Unknown hash route** falls back to the academy home (by design).
- **Auth gating**: Assessment Center, dashboard and tutor show honest
  guest gates; SQL challenge cards deep-link guests into the lab.

## Coverage matrix (summary)

| Axis | Coverage |
|---|---|
| Routes audited | ~60 unique hash routes across all families: home, explore, roadmap, labs hub + 7 lab workspaces, career, projects, school (×2), subject (×4 + 1 unknown-slug error state), 14 course homes, part views (×2), lesson readers (×8 course families), playgrounds (×2), SQL lab/cases, math & stats diagnostics, mpl exam, PlotViz lab, libviz, mllab, graphlab, mathlab, insights, visuals, placement, assessments, dashboard, tutor, study, docs/terms/privacy, unknown route |
| Viewports | 1440, 1280, 1024, 768, 390, 375, 320 (26+ page/viewport combos; light + dark on 12) |
| Functional | header nav + 3 dropdowns + mobile drawer, in-app clicks, deep links, back/forward, unknown-route fallback, search palette (open/type/navigate), theme toggle (both directions), sign-in dialog + validation, playground Pyodide run, SQL Lab aggregate query, lab exercise run/hint/check/solve, Assessment Center gating, SQL challenge → lab link, exam gating copy |
| a11y | axe-core wcag2a+wcag2aa on 16 routes × 2 themes = 32 audits; 5 files with violations, all `color-contrast`, listed above |
| Visual | 93 screenshots (`scratch/ux01/`), 7 vision-model audits (`scratch/ux01/vision/`) |
| Technical | `tsc --noEmit` exit 0; `bun test` 405/405 pass (11.25s); `eslint src` 19 errors (D5) |
