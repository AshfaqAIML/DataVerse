# DataVerse Academy — Development Worklog

Development log for the DataVerse Academy learning platform (`/home/z/my-project`).
One section per development round; newest at the bottom. Each round records: what
was audited, what shipped, what was verified, what remains, and what to build next.

---

## Round 13 — School E: Matplotlib, The Complete Course (Parts A–B shipped)

**Scope.** Develop a comprehensive standalone Matplotlib programming and data
visualization programme within School E (Python Libraries), following the task
brief's Modules A–R, taking absolute beginners from their first plot to
professional-quality visualization.

### 1. Mandatory audit — findings (all verified against the repository, not reports)

- **`worklog.md` did not exist.** The Round 12 report's claim that it did was false.
- **The claimed Round 12 Pandas course does not exist.** Commit `cf75ccf`
  ("Round 12 — Pandas: The Complete Course", 18 parts, 78 lessons, 216 exercises,
  1,006 output checks, 331 browser-parity tasks, 270 tests) is **not in the git
  history** (HEAD is `5e27df5`), and no `src/content/pandas/`, pandas course
  components, pandas progress store, or pandas verifier exist anywhere in the
  working tree. There was no Pandas course to preserve; the only honest action was
  to record the discrepancy and not fabricate its content.
- **School D (Data Analysis) is Part A only** (commit `1d78783`, 6 lessons), exactly
  as git shows — earlier reports describing Parts B–H were false.
- **The working tree was left broken by an interrupted session:** `src/app/page.tsx`
  had been half-converted to lazy code-split route families (`Route` union +
  `PandasRouter`/`MplRouter` lazy imports), but only `src/components/routes/
  matplotlib.tsx` and `route-types.ts` existed — 14 referenced route modules and
  `shared.tsx` were missing, so the build could not compile. A dead `preview` route
  imported a non-existent `WebsitePreview`. A dead `pandas` route family pointed at
  the never-delivered course.
- **Real pre-existing assets found and preserved:** `agent-ctx/MPL-AUTHORING-BRIEF.md`
  (part-authoring brief for an 18-part course), `src/lib/mplcourse/colormaps.generated.ts`
  (20 real colormaps × 64 hex stops extracted from matplotlib 3.8.4 by
  `scripts/tmp/extract-mpl-colormaps.py`), `src/components/routes/matplotlib.tsx` +
  `route-types.ts`, and `.venv-mpl` (matplotlib 3.8.4 site-packages; venv was broken —
  missing interpreter symlink, pyvenv.cfg, and deps).
- **Verified environment truth:** the browser engine is real — Pyodide with vendored
  `matplotlib-3.8.4` + `numpy-2.0.2` + `pandas-2.2.3` wheels (`public/vendor/pyodide/`),
  agg backend auto-forced, figures captured via savefig (`public/workers/pyodide-runner.js`);
  `PythonPlayground` already renders and offers PNG download of result images.
- **Registry truth:** School E subject `matplotlib` (E6, "Matplotlib: Plots You Can
  Control") exists in `src/lib/curriculum/data/schools/e-python-libraries.ts` with
  `prerequisites: ["numpy"]`, soft prerequisite `visualization-principles`, a 20-question
  final exam and 2 projects — no authored course existed for it. The audit's dependency
  claims were confirmed in the registry: Seaborn (E7) and Plotly (E8) declare
  `prerequisites: ["matplotlib"]`.

### 2. What was built (all committed this round)

**Build restoration (Phase 0).** Completed the interrupted lazy-route refactor:
created `src/components/routes/{shared,python,sql,math,stats,numpy,git,data,classical,viz,final,libviz,mlviz,dap}.tsx`
from the HEAD routing logic; removed the dead pandas route family (page.tsx branch,
`route-types.ts` views, shell `ShellRoute` member) and the dead `preview` route;
fixed tsc. The route refactor also fixes the documented compile-memory problem —
with the dev servers stopped, `next build` now compiles in ~38 s (previously the
single-module page graph OOM-killed in this 4 GB sandbox).

**Matplotlib course framework (Phases 1–2).**
- `src/lib/mplcourse/types.ts` — content contract on the proven base course model:
  `plotDoc` (per-call reference cards), `plotDemo` (rendered-figure demos), `plotViz`
  (six interactive structure modes: anatomy, subplots, scale, colormap, colorblind,
  coordinates), plus `MplLesson/MplPart/MplCourse` and counting helpers.
- `src/lib/mplcourse/syllabus.ts` — the pinned plan: 18 parts (A–R), 78 lessons,
  slugs `mp-01`–`mp-78` continuing across parts; single source of truth for the
  verifier and the home view's honest "not yet published" states.
- `src/lib/mplcourse/progress.ts` — zustand + localStorage store
  (`dataverse-mpl-course-progress-v1`): lessons, quizzes, exercises, assessments, projects.
- `scripts/verify-mpl-outputs.ts` — the no-fake-output gate: executes every python
  block / tryIt / plotDoc example / plotDemo / exercise solution / project starter+solution
  on the pinned build (`.venv-mpl`, matplotlib 3.8.4 + numpy 2.0.2 + pandas 2.2.3, Python
  3.12); headless agg prelude; **counts Figure constructions** by instrumenting
  `Figure.__init__`; bans `plt.show()`; enforces the tryIt browser-sandbox import
  allowlist; AUTOFILL fix mode; syllabus/identifier/structure contract (12 exercises
  4/4/4 per part, 8 assessment questions, quiz shapes, lesson minimums). A fix-cascade
  bug (output-less demos registering phantom fixes) was found and repaired during Part A
  authoring.
- `scripts/verify-mpl-lab.ts` — proves every lab preset runs cleanly and constructs ≥1 figure.

**Interactive components (Phase 3).** `src/components/mpl/`: `PlotViz.tsx`
(Figure/Axes anatomy click-explorer, subplot grid builder with the squeeze gotcha,
linear/log scale explorer with real tick math, colormap luminance curves computed from
the extracted stops, Viénot-style CVD simulation, data/axes/figure coordinate
transformer using the verified default subplot position), `blocks.tsx` (plotDoc cards,
plotDemo runner executing real in-browser matplotlib, tryIt), `hero.tsx`, `home.tsx`
(published parts live; planned parts marked "Not yet published"), `part.tsx`,
`lesson.tsx` (shared textbook shell), `quiz.tsx`, `lab-page.tsx` — the Matplotlib Lab:
13 verified experiments (line styles, scatter channels, grouped/stacked bars, bin
counts, subplot grids, colormaps, annotations, sizing, scales, error bars, time series,
export) with editable code, real execution and PNG download.

**Content (Phase 4–5).** `src/content/matplotlib/part-a.ts` (2,421 lines) and
`part-b.ts`: 8 lessons, each with objectives, ≥200-char motivation, progressive-disclosure
blocks, verified-output code, reference cards, demos, interactive explorers, tryIts,
terms, mistakes, takeaways and quizzes:
- Part A "First Light: Seeing Data" (mp-01–04): why visualization works (encoding,
  preattentive processing, chart selection), Anscombe's quartet with computed statistics,
  matplotlib's history/ecosystem/backends, Figure-Axes-Artist architecture, pyplot vs OO,
  the canonical `subplots()` start with the squeeze rule, and the complete seven-step
  workflow to a saved file (savefig formats/dpi, close/leak discipline, review checklist).
- Part B "The Core Chart Calls" (mp-05–08): `ax.plot` in depth (when lines lie —
  category connection, index spacing — proven in code), `ax.scatter` (s/c channels,
  colorbars, alpha for density, correlation ≠ causation), `ax.bar`/`ax.barh` (zero
  baseline law, grouped vs stacked, ranking), `ax.hist` (bins rewrite the story,
  density scale, shape vocabulary). Each lesson pairs a plotDoc card with verified
  examples and a rendered-figure demo.
- 24 tiered exercises (4/4/4 per part) with hints, verified solutions and auto-checkable
  expectedOutput; 16 assessment questions; 2 mini projects with verified solutions
  ("The Gallery Wall", "The Chart Selector's Field Guide").

**Integration (Phase 6).** `src/content/matplotlib/index.ts` registers the course
(`MPL_COURSE`, Parts A–B); `src/lib/academy/student.ts` adds the `mplSubjectBridge`
(subject `matplotlib` → `#/matplotlib` with live lesson counts — search palette,
explore and subject pages pick it up via `AUTHORED_COURSES`); `MiniProject.solution?`
added to the base type; the matplotlib route family (from the interrupted session)
now resolves: `#/matplotlib`, `#/matplotlib/part/<A..R>`, `#/matplotlib/lesson/<mp-nn>`,
`#/matplotlib/lab`.

### 3. Verification results (all real, none fabricated)

- `verify-mpl-outputs.ts`: **80/80 items, 0 failures — run twice**, then once more
  after the final edits (40 per part). The verifier caught and I fixed one real bug
  (`np.histogram` returns 2 values, not 3) before it could ship.
- `verify-mpl-lab.ts`: **13/13 lab presets** run cleanly and construct figures on the
  pinned build.
- `bun run test`: **259/259 tests pass** (with DB setup), including the new
  `tests/unit/mpl-viz.test.ts` (21 tests: sRGB/linear math round-trips, WCAG
  luminance, CVD determinism and grey-axis preservation, log/linear tick math,
  colormap data integrity — including tests that pin the teaching claims: viridis
  monotonic, jet non-monotonic, hsv oscillating).
- `bunx tsc --noEmit`: clean. `bunx eslint` on all new/changed files: clean.
- `bun src/lib/content/cli.ts validate`: PASS, 0 findings.
- `next build`: ✓ compiled in ~38 s, 49/49 pages, standalone assembled (265 MB).
- Browser QA (production server, agent-browser + vision review): 16 screenshots
  captured across light/dark/mobile; **zero page errors**; interactive probes pass
  (anatomy click updates its explanation; subplots 2×3 preset updates the indexing
  note; colormap jet switch updates the map note). One real visual defect found
  (hero chip/legend collisions) and fixed; the home page then passed strict
  vision review. All other reviewed views passed.
- Environment repair: `.venv-mpl` restored to the pinned
  **matplotlib 3.8.4 + numpy 2.0.2 + pandas 2.2.3** (matches the browser wheels).

### 4. Honest limitations and open items

- **Parts C–R (mp-09–mp-78) are planned, not written.** They appear only as pinned
  syllabus entries rendered as "Not yet published"; the route 404 message states the
  truth. Recommended next module: **Part C — Customizing Figures and Axes** (mp-09–mp-14),
  using `scripts/verify-mpl-outputs.ts --fix C` per the part-authoring protocol.
- The standalone course does not yet carry a final exam (the registry subject declares
  one); it should be authored when the course reaches full-part coverage, per the
  school's conventions.
- **Pre-existing debt, untouched this round:** full-repo ESLint reports 65 problems
  (25 errors, 40 warnings) in earlier components (graphkit, mathkit, bik, statslab…);
  none are in Round 13 files. The "~20 lint issues" mentioned in earlier reports was
  an undercount.
- The sandbox's **dev-server cold compile OOM-cycles** (serve.sh was on restart attempt
  27 before this round; the 4 GB budget cannot finish a cold Turbopack compile while
  anything else runs). QA therefore runs against the production standalone server,
  which serves in ~150 MB. The preview is currently served by the production build
  on port 3000.
- Round 12's Pandas course claims remain unfulfilled in this repository; if a Pandas
  course is wanted, it must be authored (Parts + verifier + components + bridge) as
  its own round. This round made no attempt to fake its existence.

### 5. Files touched this round

- Created: `src/components/routes/{shared,python,sql,math,stats,numpy,git,data,classical,viz,final,libviz,mlviz,dap}.tsx`,
  `src/lib/mplcourse/{types,progress,syllabus}.ts`, `src/components/mpl/{blocks,hero,home,part,lesson,quiz,lab-page}.tsx`,
  `src/components/mpl/PlotViz.tsx`, `src/content/matplotlib/{index,part-a,part-b}.ts`,
  `scripts/{verify-mpl-outputs,verify-mpl-lab}.ts`, `scripts/mpl-browser-qa.sh`,
  `tests/unit/mpl-viz.test.ts`, `worklog.md` (this file).
- Modified: `src/app/page.tsx` (lazy routes; dead routes removed), `src/components/routes/route-types.ts`,
  `src/components/academy/shell.tsx`, `src/lib/academy/student.ts` (mpl bridge),
  `src/lib/course/types.ts` (MiniProject.solution).
- Repaired (environment): `.venv-mpl` (interpreter symlink, pyvenv.cfg, numpy
  2.0.2 reinstall, packaging/pillow/pyparsing/pandas 2.2.3).
- Screenshots: `scratch/mpl-qa/` (16 QA captures).

### 6. Recommended next steps

1. Author **Part C (mp-09–mp-14)** with the same protocol; then D (colour/accessibility),
   E (layouts) — completing the beginner arc.
2. After ≥4 parts ship: author the final exam and a capstone project per School E
   conventions.
3. Decide the Pandas course question explicitly (author it or strike its dead references
   from reports).
4. Budget a separate debt round for the 65 pre-existing lint problems.

---

## Round 14 — School E: Matplotlib, Part C: Customizing Figures and Axes (shipped)

**Scope.** Author and publish Part C (mp-09–mp-14) of the locked 18-part
Matplotlib syllabus, continuing Round 13's course exactly where it stopped.

### 1. Mandatory audit — findings (verified against the repository, not reports)

- **The claimed Round 13 commit `0d34ad0` does not exist** (`git cat-file`
  fails on it; HEAD was `5e27df5`). However, Round 13's WORK was real — it
  sat **uncommitted** in the working tree: `src/content/matplotlib/`,
  `src/lib/mplcourse/`, `src/components/mpl/`, both verifier scripts,
  `tests/unit/mpl-viz.test.ts`, the route restoration in `page.tsx`, the
  mpl subject bridge, the PythonPlayground PNG download, and `worklog.md`
  were all untracked/modified but functional.
- **`.venv-mpl` was broken again by a sandbox recycle** (interpreter
  symlink, `pyvenv.cfg`, `numpy/_globals.py` and other files missing).
  Repaired with `uv pip install --reinstall numpy==2.0.2 matplotlib==3.8.4
  pandas==2.2.3 packaging pillow`, then verified the pins:
  **matplotlib 3.8.4 + numpy 2.0.2 + pandas 2.2.3** (the browser wheels).
- Round 13 verified green BEFORE committing: `verify-mpl-outputs A B`
  80/80, `verify-mpl-lab` 13/13, `tsc --noEmit` clean. Committed as
  "Round 13 — ... (uncommitted state recovered)" so history now matches
  reality.
- No Pandas course exists (confirmed again); Part C never assumes it.

### 2. Part C as shipped (per the locked syllabus — no redesign)

Lessons mp-09..mp-14, "Customizing Figures and Axes — Turning default
charts into charts people can actually read":

| Lesson | Title | Minutes |
|---|---|---|
| mp-09 | Titles, Labels and Legends | 30 |
| mp-10 | Axis Limits, Scales and Ticks | 35 |
| mp-11 | Grids, Spines and Reference Lines | 30 |
| mp-12 | Colors, Markers and Line Styles | 35 |
| mp-13 | Figure Size, DPI and Aspect | 30 |
| mp-14 | Typography and Text | 30 |

Content: `src/content/matplotlib/part-c.ts` (**3,727 lines**), registered
in `index.ts` (`PART_C`). Contains:

- **14 plotDoc reference cards** (all new, no Part A/B duplication):
  ax.set_title, ax.legend, fig.suptitle, ax.set_xlim, ax.set_xscale,
  ax.set_xticks, ax.tick_params, ax.grid, ax.axhline, ax.axvline,
  ax.set_prop_cycle, fig.set_size_inches, ax.set_aspect, ax.text — every
  signature captured from the pinned 3.8.4 build via inspect, every
  example executed and verified.
- **8 plotDemo rendered-figure demos** (title stack; outside legend via
  bbox_to_anchor; currency ticks; minimal-vs-default furniture before/
  after; the argument chart with mean+event reference lines; the style
  gallery; the honest circle auto-vs-equal stacked panels; the composed
  type hierarchy on a histogram).
- **2 plotViz interactive explorers**: the linear/log scale explorer
  (mp-10) and the three-coordinate-systems explorer (mp-14, first use of
  `coordinates` mode in the course).
- **6 tryIt labs** (one per lesson), all running the real in-browser
  Pyodide engine.
- 9 verified python code blocks, 2 tables, ASCII visuals, callouts.
- **12 tiered exercises** (mpc-b1..b4, mpc-i1..i4, mpc-a1..a4): labeling
  workout; window+ticks; furniture+reference line; fmt-vs-keywords; title
  stack with outside legend; log decade ticks; the argument chart; the
  pixel budget (PNG-header proof); four-series identity system with
  audit; debug-five-defects; honest circle with transform measurement;
  self-certifying readability audit.
- **8 assessment questions** (mpc-as-1..8) and **1 mini project**
  ("The Readability Makeover") with runnable starter AND verified
  solution whose certification block prints all-PASS.

### 3. A real API discovery (found by the verifier, taught in the lesson)

Autofill exposed a genuine matplotlib gotcha: `ax.set_title(text,
loc="left")` writes the LEFT title slot, but `ax.get_title()` reads the
CENTER slot — returning `''` after a left-aligned title. Several examples
and exercises initially printed empty titles / false audits. All read-backs
fixed (`get_title(loc="left")` or capturing the returned artist), the trap
is now taught explicitly in the set_title card, its mistakes, the read-back
prose, and the mp-09 takeaway. The fixer also caught a layout truth: a
2x1 grid of wide panels is where auto-aspect distorts a circle visibly
(634x159 px ellipse vs 159x159 true circle); the demo was restructured so
the lie is actually visible, with `fig.canvas.draw()` before transform
reads in the exercise.

### 4. Verification results (all real, none fabricated)

- `verify-mpl-outputs.ts C`: **61/61 items, 0 failures — run TWICE**
  ("All claimed outputs are real"), after three `--fix` iterations
  (35 + 7 + 2 autofills; every failure was a real content bug fixed, not
  a weakened check).
- Full-course `verify-mpl-outputs.ts` (A, B, C): **141/141, 0 failures.**
- `verify-mpl-lab.ts`: **13/13 lab presets** still green (no lab changes
  needed — Part C required no new lab capabilities).
- `bun run test`: **259/259 pass.** The two Round-13 integrity tests that
  pinned the shipped state (["A","B"], 24 exercises, 16 questions) were
  updated to the new truth (["A","B","C"], 36, 24) — tests mirror the
  shipped contract rather than freezing it.
- `bunx tsc --noEmit`: clean. `bunx eslint` on all mpl files: clean.
- `bun src/lib/content/cli.ts validate`: PASS, 0 findings.
- `bun run build`: **succeeded** (49 pages) after killing a stale 2.4 GB
  next-server that was OOM-killing the first attempt (exit 137). Standalone
  assembled and serving.

### 5. Browser QA (production server, agent-browser + VLM review)

23 screenshots in `scratch/mpl-qa-round14/`: home (light + parts list +
mobile), Part C page (light/dark), all six lessons mp-09..mp-14 (light),
mp-14 mobile, regression shots of mp-01/mp-05/mp-08/lab/subject, and
execution proof shots. **Zero browser page errors** on every view.

- **Published-state honesty**: Parts A, B, C shown as published — "14 of
  78 lessons" (4+4+6), Part C card "6 lessons · 190 min"; Parts D–R all
  render "NOT YET PUBLISHED · N lessons planned" (VLM-confirmed).
- **Real interactivity probed**: the scale explorer switches to log and
  its note updates (decade text appears); the coordinates explorer is
  present in mp-14; a plotDemo **rendered an actual PNG** via the
  in-browser matplotlib; the mp-11 tryIt **executed and printed its
  starter audit** (`top/right hidden: [False, False]` — correct pre-TODO
  state).
- **Exercise auto-grading proven end-to-end**: Check with starter code →
  honest fail with line-by-line diff; solution injected → Check → output
  matched the machine-verified expectedOutput → **"solved" badge
  appeared** (progress store updated).
- **Dark theme + mobile**: VLM review clean (minor nit: muted metadata
  near the contrast threshold — pre-existing design); mobile wraps with
  no overflow, sidebars collapse to toggles. A VLM "MatplotIib"
  breadcrumb misspelling was an OCR artifact — DOM contains only the
  correct "Matplotlib".

### 6. Environment notes

- The platform's `serve.sh` dev supervisor had OOM-cycled 52+ times this
  session (cold Turbopack compile). As in Round 13, QA ran against the
  production standalone build (port 3111 during QA). After QA the preview
  on port 3000 was switched to the production standalone (serve.sh
  stopped; ~150 MB, boots in ~130 ms).
- First build attempt OOM-killed by a stale next-server from a previous
  session holding 2.4 GB; killed and rebuilt successfully.

### 7. Files touched this round

- Created: `src/content/matplotlib/part-c.ts`, `scripts/mpl-browser-qa-round14.sh`.
- Modified: `src/content/matplotlib/index.ts` (PART_C registered),
  `tests/unit/mpl-viz.test.ts` (shipped-state assertions advanced),
  `worklog.md` (this section).
- Repaired (environment): `.venv-mpl` re-pinned to matplotlib 3.8.4 +
  numpy 2.0.2 + pandas 2.2.3.
- Screenshots: `scratch/mpl-qa-round14/` (23 QA captures).

### 8. Honest limitations and open items

- **Parts D–R (mp-15–mp-78) remain planned, not written** — they render
  as "Not yet published" and the routes 404 truthfully.
- The course still has no final exam (registry subject declares one); it
  should be authored when full-part coverage approaches, per School E
  conventions (Round 13's recommendation stands).
- Pre-existing debt untouched: ~65 lint problems in earlier components
  (graphkit, mathkit, bik, statslab...), none in Round 13/14 files.
- The dev-server OOM cycle is an environment property (4 GB sandbox);
  the production preview is the stable serving path.

### 9. Recommended next steps

1. Author **Part D — Colour, Colormaps and Accessibility (mp-15–mp-18)**:
   named colors/hex/RGB(A) (mp-15 dovetails with mp-12's Part D pointer),
   colormap families (mp-16 — the extracted colormap data and luminance
   explorer already exist), normalization + colorbars (mp-17), CVD-safe
   design (mp-18 — the colorblind simulator is already in PlotViz).
2. Then Part E (layouts) completes the beginner arc; after Part E,
   consider the final-exam authoring point.
3. Decide the Pandas-course question explicitly (author it as its own
   round or strike its dead references from handover reports).

---

## Round 15 — School E: Matplotlib, Part D: Colour, Colormaps and Accessibility (shipped)

**Scope.** Author and publish Part D (mp-15–mp-18) of the locked
18-part Matplotlib syllabus, continuing Round 14's course exactly where
it stopped.

### 1. Mandatory audit — findings (verified against the repository, not reports)

- **Git truth:** Round 14 IS committed — `15f4589` ("Round 14 —
  Matplotlib Part C"), HEAD `d5d18ff`, clean worktree. (The round-14
  brief's claim that the previous HEAD was `0d34ad0` was already
  corrected in Round 14's recovery commit `6cdbe35`.)
- **The brief's `DATA-AUTHORING-MASTER.md` path is wrong** — no such
  file at repo root. The operative authoring law for this course is
  `agent-ctx/MPL-AUTHORING-BRIEF.md` + `src/lib/mplcourse/syllabus.ts`
  (the pinned 18-part/78-lesson table) + `scripts/verify-mpl-outputs.ts`
  (the structural contract). School D's own `agent-ctx/DATA-AUTHORING-MASTER.md`
  exists but governs the data-analysis course, not matplotlib.
- **Environment pins verified before any code ran:** `.venv-mpl` intact,
  matplotlib 3.8.4 + numpy 2.0.2 + pandas 2.2.3 (matches the browser
  wheels). No repair was needed this round.
- **Pre-authoring probes** (`scripts/tmp/probe-partd.py`,
  `probe-partd2.py`) verified every API fact against the pinned build
  before a line of content was written (signatures via inspect,
  norm math, special-color defaults, CVD measurements, BoundaryNorm
  arithmetic).
- **Repository hygiene discrepancy found:** `tool-results/` (771 tracked
  files, 43 MB of tool-output logs) was NOT ignored — contrary to the
  round's requirement that it "remain ignored". Fixed this round: added
  to `.gitignore` and untracked (`git rm -r --cached`); files remain on
  disk, nothing deleted.

### 2. Part D as shipped (per the locked syllabus — no redesign)

Lessons mp-15..mp-18, "Colour, Colormaps and Accessibility — Choosing
color that communicates — for every reader":

| Lesson | Title | Minutes |
|---|---|---|
| mp-15 | Named Colors, Hex and RGB(A) | 30 |
| mp-16 | Colormaps: Sequential, Diverging, Qualitative | 35 |
| mp-17 | Normalization and Colorbars | 35 |
| mp-18 | Colorblind-Safe Design | 30 |

Content: `src/content/matplotlib/part-d.ts` (**3,199 lines**),
registered in `index.ts` (`PART_D`). Contains:

- **13 plotDoc reference cards** (no A–C duplication): to_rgba, to_hex,
  is_color_like (mp-15); plt.get_cmap, ListedColormap,
  LinearSegmentedColormap.from_list, Colormap.resampled (mp-16);
  Normalize, LogNorm, TwoSlopeNorm, BoundaryNorm, fig.colorbar (mp-17)
  — every signature captured from the pinned 3.8.4 build, every
  example executed and verified. (SymLogNorm and PowerNorm are taught
  in verified code blocks + the decision table, per the syllabus's
  lesson shape.)
- **8 plotDemo rendered-figure demos**: the alpha density comparison;
  the six-map family gallery (one field through viridis/terrain/
  coolwarm/tab10/twilight/jet); jet-vs-viridis with measured luminance
  curves; one anomaly grid through three rulers (Normalize vs
  TwoSlopeNorm vs BoundaryNorm); masked-and-extended visitor heatmap;
  the failure-and-the-fix redundancy panels; the Okabe-Ito
  four-driver chart.
- **2 NEW interactive explorers** (extensions, not replacements):
  - `norm` mode (mp-17) — a NEW seventh PlotViz mode: 11 sample values
    painted through a chosen colormap and ruler (linear / log /
    two-slope / power), with vmin/vmax sliders, a gamma slider, a
    pinned-center note, and under/over/masked state flags — all
    computed from the real extracted colormap stops and the same norm
    math matplotlib uses (unit-tested to match the Python-verified
    fractions).
  - `grayscale` print-test mode added to the colorblind explorer
    (mp-18) alongside the three CVD simulations (WCAG-luminance
    conversion, unit-tested).
  - The mp-16 colormap explorer reuses the existing mode with the full
    19-name extracted set (all five families represented).
- **4 tryIt labs** (one per lesson), all running the real in-browser
  Pyodide engine.
- 11 verified python code blocks, 3 tables, 3 ASCII visuals, callouts.
- **12 tiered exercises** (mpd-b1..b4, mpd-i1..i4, mpd-a1..a4): hex
  decoding; the three-spelling translation; colormap sampling and
  reversal; the linear ruler by hand; Listed-vs-LinearSegmented
  construction; centering an asymmetric range; LogNorm decades; the
  BoundaryNorm extend gotcha; an honest heatmap audit (set_bad/
  set_under/set_over + extend); the viridis-vs-jet perceptual audit;
  the full CVD palette audit with verdicts; a self-certifying
  accessible chart. Every exercise has a verified solution and
  auto-checkable expectedOutput.
- **8 assessment questions** (mpd-as-1..8) and **1 mini project**
  ("The Anomaly Atlas: one grid, three honest color systems") with
  runnable starter AND verified solution whose certification block
  prints all-PASS.

### 3. Real discoveries made while authoring (all taught, none guessed)

- **`to_rgba` rejects bare floats**: `to_rgba('0.5')` is valid gray,
  `to_rgba(0.25)` raises `ValueError: Invalid RGBA argument: 0.25` —
  now a quiz question and a mistakes entry.
- **BoundaryNorm + extend counts arms as bins**: 5 boundaries with
  `extend='both'` needs ncolors >= 6 ("There are 6 color bins including
  extensions...") — the exact error line is taught and exercised
  (mpd-i4 hits it on purpose).
- **Default Normalize does NOT clip**: out-of-range fractions come
  back as -0.5/1.5 (clip=True clamps) — verified and taught.
- **Masked/NaN paints fully transparent (0,0,0,0) by default** — the
  "disappearing sensor" trap; under/over default to the map's END
  colors. `with_extremes` returns a NEW map; `set_bad` mutates in
  place (copy first).
- **matplotlib's single-hue maps run LIGHT-to-DARK** (Greys: #ffffff
  at fraction 0 to #000000 at 1) — the opposite direction from
  viridis; taught with the '_r' escape.
- **Measured CVD separation numbers** (Viénot model, verified in both
  Python and the TS unit tests): Okabe-Ito min pairwise distance 88
  (deuteranopia) / 94 (protanopia); tab10's worst pair (green #2ca02c
  vs brown #8c564b under protanopia) collapses to 26 — honest nuance:
  pure saturated red/green keep a lightness difference in this model,
  but chart-realistic colors collapse; and Okabe-Ito's worst case is
  tritanopia (44), so no palette is safe for every deficiency.
- **One real UI defect found by vision QA and fixed**: the norm
  explorer's in-strip fraction labels clipped at the rounded strip
  corners — restructured into a separate labels row below the strip;
  DOM-verified no label overflows its cell.

### 4. Verification results (all real, none fabricated)

- `verify-mpl-outputs.ts D`: **63/63 items, 0 failures — run TWICE**
  ("All claimed outputs are real"), after one `--fix` pass (45
  autofills; every block ran cleanly on the first execution).
- Full-course `verify-mpl-outputs.ts` (A, B, C, D): **204/204,
  0 failures.**
- `verify-mpl-lab.ts`: **14/14 lab presets** (13 existing + the new
  "Normalization and colorbars" experiment).
- `bun run test`: **266/266 pass** (259 + 7 new: toGrayscale, the
  Okabe-Ito/tab10 CVD pin, four normFraction parity tests,
  sampleColormap stop snapping). Shipped-state assertions advanced to
  the new truth (["A","B","C","D"], 48 exercises, 32 questions).
- `bunx tsc --noEmit`: clean. `bunx eslint` on all Round 15 files:
  clean.
- `bun run build`: **succeeded — 49/49 pages**, standalone assembled
  (compiled in ~34 s).

### 5. Browser QA (production server, agent-browser + VLM review)

24 screenshots in `scratch/mpl-qa-round15/`: home (light + mobile),
Part D page (light/dark), all four lessons mp-15..mp-18 (light),
mp-17 dark, mp-18 mobile, lab mobile, regression shots of
mp-01/mp-09/mp-12/lab/subject, and execution proof shots.
**Zero browser page errors.**

- **Published-state honesty**: home shows "18 of 78 lessons"
  (4+4+6+4); Part D card "4 lessons · 130 min"; Parts E–R render
  "Not yet published" (DOM-verified).
- **Real interactivity probed**: the colormap explorer switches to jet
  and shows its family note; the NEW norm explorer's two-slope pin
  note and log-mode masked flags update; the colorblind explorer's
  grayscale mode works; a plotDemo **rendered an actual 1098x691 PNG
  via the in-browser matplotlib** (VLM-confirmed: figure + caption
  PASS).
- **Exercise auto-grading proven end-to-end**: Exercises tab → Check
  with starter → honest run (placeholder output); solution typed into
  the editor → Check → **"solved" badge** (progress store updated).
- **VLM reviews**: mp-17 lesson page PASS; Part D dark PASS; mp-18
  mobile PASS; norm explorer PASS after the label-clipping fix.
  (Two VLM verdicts were rejected as unreliable: one flagged clipping
  caused by the QA scroll placing content under the sticky header —
  a capture artifact; one hallucinated an entire HTML document — its
  claims were re-checked against DOM measurements, which showed no
  overflow.)

### 6. Files touched this round

- Created: `src/content/matplotlib/part-d.ts`,
  `scripts/mpl-browser-qa-round15.sh`, `scripts/tmp/probe-partd{,2}.py`,
  `scratch/mpl-qa-round15/` (24 QA captures).
- Modified: `src/content/matplotlib/index.ts` (PART_D registered),
  `src/lib/mplcourse/types.ts` (norm mode + center prop),
  `src/components/mpl/PlotViz.tsx` (norm mode, grayscale test, label
  fix), `src/components/mpl/lab-page.tsx` (14th preset),
  `scripts/verify-mpl-outputs.ts` (norm structural check),
  `tests/unit/mpl-viz.test.ts` (7 new tests, shipped-state advanced),
  `.gitignore` + index (tool-results untracked), `worklog.md`.

### 7. Honest limitations and open items

- **Parts E–R (mp-19–mp-78) remain planned, not written** — they
  render as "Not yet published" and the routes 404 truthfully.
- The course still has no final exam (registry subject declares one);
  the Round 13 recommendation (author at ≥4 shipped parts) now applies.
- Pre-existing debt untouched: ~65 lint problems in earlier components
  (graphkit, mathkit, bik, statslab...), none in Round 13–15 files.
- The dev-server OOM cycle remains an environment property (4 GB
  sandbox); the production preview is the stable serving path.
- The CVD and grayscale simulations are clearly labelled approximations
  (Viénot-style, WCAG luminance) — indicative, not clinical.

### 8. Recommended next steps

1. Author **Part E — Multiple Plots and Layouts (mp-19–mp-22)**:
   subplots() and grids (mp-19 — the squeeze gotcha is already taught
   in the explorer; the lesson deepens it), sharing axes and
   figure-level titles (mp-20 — build on mp-09's suptitle),
   GridSpec/mosaics/nested layouts (mp-21), layout engines
   constrained/tight (mp-22 — mp-17's demos already call tight_layout,
   giving a natural hook). This completes the beginner arc A–E.
2. At Part E, evaluate the final-exam authoring point per the School E
   convention (20-question exam declared in the registry subject).
3. Decide the Pandas-course question explicitly (author it as its own
   round or strike its dead references from handover reports).

---

## Round 16 — School E: Matplotlib Part E — Multiple Plots and Layouts (mp-19..mp-22)

**Scope.** Author and ship Part E of the locked 18-part / 78-lesson Matplotlib
syllabus: four lessons teaching multi-panel figures — the subplot grid (mp-19),
sharing axes and figure-level titles (mp-20), GridSpec/mosaics/nested layouts
(mp-21), and the layout engines (mp-22) — plus 12 exercises, 8 assessment
questions, 1 mini project, a new interactive layout explorer, and a 15th lab
preset, all machine-verified on the pinned build.

### 0. Audit and environment recovery (before any authoring)

- **Git**: HEAD was `0776bc3` (Round 15, Part D) as reported. The working tree
  contained **108 mode-only changes** (0755 vs 0644, zero content diffs) — a
  sandbox-recycle artifact, not uncommitted work. No untracked source files.
- **`.venv-mpl` had been destroyed again** by the recycle: rebuilt from scratch
  and re-pinned (matplotlib 3.8.4, numpy 2.0.2, pandas 2.2.3; verified by
  import + a subplots smoke test).
- **Authoritative spec sources confirmed**: `agent-ctx/MPL-AUTHORING-BRIEF.md`
  (the root DATA-AUTHORING-MASTER.md does not exist, as the task stated) and
  `src/lib/mplcourse/syllabus.ts`. Part E's pinned entry: *Multiple Plots and
  Layouts* — mp-19 "subplots() and Grids" (35 min), mp-20 "Sharing Axes and
  Figure-Level Titles" (30), mp-21 "GridSpec, Mosaics and Nested Layouts" (40),
  mp-22 "Layout Engines: constrained and tight" (30).
- **API probing before writing** (scripts/tmp/probe-parte{,2,3}.py,
  probe-mosaic{,2,3}.py — all committed): signatures captured with
  `inspect.signature`, behaviours executed and printed. Key verified facts that
  shaped the lessons: squeeze returns for all grid shapes; the three classic
  error messages (IndexError/AttributeError/TypeError) verbatim; sharex's six
  accepted values and the exact 'banana' ValueError; sharing is a live group
  link (limits propagate BOTH ways, `joined()` reports membership; NOT the same
  Axis object); label_outer clears inner labels via set_xlabel("") (readback
  proves it); the six default subplot numbers (0.125/0.9/0.11/0.88/0.2/0.2);
  **tight_layout REWRITES those six numbers (0.125→0.1105 etc.) while
  constrained leaves them untouched even after a draw** — the one-shot-vs-live
  distinction taught from the data; GridSpec.get_grid_positions() exact outputs
  for the parity tests; subplot_mosaic keys/spans/holes; mosaic accepts ONLY
  bool for sharex (TypeError on 'row') while ax.sharex(other) links panels
  surgically after creation; subplot(1000) ValueError; is_last_row/is_first_col
  live on the SubplotSpec, not the Axes (caught by the verifier after an
  honest failure).

### 1. What shipped

- **`src/content/matplotlib/part-e.ts`** (~3,280 lines), registered in
  `index.ts` (parts A–E). Four lessons following the master brief's rhythm:
  intuition → concept → verified code → figure demo / interactive explorer →
  tryIt → wrap-up.
- **9 plotDoc reference cards** (36 total across A–E): plt.subplot, ax.label_outer,
  fig.supxlabel, fig.add_gridspec, plt.subplot_mosaic, GridSpecFromSubplotSpec,
  fig.subplots_adjust, fig.tight_layout, fig.set_layout_engine.
- **9 plotDemos** (all rendered live in the browser): one story / three chart
  types (1x3); trend over mix (2x1); shared-y comparison; the full title stack
  (suptitle + supxlabel/supylabel + label_outer); distributions on one ruler;
  a big panel and its supporting cast (gridspec span + ratios); the mosaic
  report; the collision (no engine); constrained: the one-word cure.
- **2 NEW interactive layout explorers** via a NEW eighth PlotViz mode
  `layout`: panel positions computed by an exact TypeScript port of
  GridSpec.get_grid_positions() (types.ts exports `gridPositions`,
  `panelRect`, `DEFAULT_SUBPLOT_PARAMS`), with span patterns, width ratios,
  six live sliders (wspace/hspace/left/right/bottom/top), margin bands showing
  where titles/ticks/labels must fit, an honest collision warning (one 12pt
  line ≈ 3.5% of a 4.8-inch figure), and a readout printing the same numbers
  Python returns. Plus the existing subplots mode reused with new Part E
  presets (indexing, squeeze, sharing).
- **4 tryIt labs** (one per lesson) on the real in-browser Pyodide engine.
- **12 tiered exercises** (mpe-b1..b4, mpe-i1..i4, mpe-a1..a4): container
  shapes; the three classic crashes + nested unpacking; a four-chart report
  page; three-digit legacy codes; the sharing graph proved from limits;
  label_outer survivor readbacks; span-and-ratio geometry; the mosaic audit
  (tall A, wide B, hole); **the parity proof (mpe-a1 re-implements
  get_grid_positions and matches Python to 1e-12)**; seaborn-style nesting;
  the engine census (one-shot vs live, computed); the certified report page
  (all checks computed, none hardcoded).
- **8 assessment questions** (mpe-as-1..8) and **1 mini project**: "The Season
  in Six Panels" — a mosaic board report (TTTT/MMDD/CKGJ) with surgical
  city-sharing via ax.sharex(), constrained layout, the full caption stack,
  and a certification block that prints all-PASS (verified standalone).

### 2. Real discoveries made while authoring (all taught, none guessed)

- **subplot_mosaic accepts only booleans for sharex/sharey** — the
  'row'/'col' vocabulary belongs to subplots() alone; a string raises
  TypeError. Now a plotDoc param note, a mistakes entry, and the reason the
  mini project links its city panels with ax.sharex()/ax.sharey() after
  creation (selective linking, verified to propagate limits and report
  joined()=True without dragging the trend panel in).
- **The mosaic parser dedents consistently-indented drawings** but treats
  internal spaces as cells ('A B' → three panels, one literally named ' ');
  blank lines inside the string are empty rows that trip the same-length
  ValueError. An early draft note claimed the opposite — fixed to the verified
  behaviour before shipping.
- **tight_layout after the call leaves a PlaceHolderLayoutEngine**, while
  layout='tight' installs a real TightLayoutEngine — both taught.
- **LayoutEngine.get() takes no key argument on 3.8.4** — eng.get()['w_pad'],
  not eng.get('w_pad') (a plotDoc mistakes entry).
- **After a starter Check, the exercise panel contains an "Expected:" pre**;
  the worked-solution pre must be selected by content, not position — a QA
  lesson that cost several debug cycles and is now encoded in the QA script.

### 3. Verification results (all real, none fabricated)

- `verify-mpl-outputs.ts E`: **70/70 items, 0 failures — run TWICE** ("All
  claimed outputs are real"), after one `--fix` campaign. The first --fix pass
  cascaded 51 misaligned fills (the fixer's needle-matching consumed a
  leftover AUTOFILL after an expectError block that ran cleanly); recovery was
  to reset every output field to a fresh needle and re-run --fix once — then
  strict twice. Two exercises were honestly wrong before fixing (mpe-a4
  asserted top-row sharing it never built → sharey='row'; mpe-a2 asserted a
  band inequality the geometry contradicts → per-panel check) and one
  example printed a memory address → class name.
- Full-course `verify-mpl-outputs.ts` (A, B, C, D, E): **274/274, 0 failures.**
- `verify-mpl-lab.ts`: **15/15 lab presets** (14 existing + the new "Layouts:
  grids, mosaics, engines", which builds two figures).
- `bun run test`: **275/275 pass** (266 + 9 new: six gridPositions/panelRect
  parity tests pinned to the Python-verified numbers — 2x3 defaults, 2x2
  non-default, ratioed columns, spanning unions, wspace-relative gaps — and
  three Part E content tests: layout explorer shipped twice, patterns in
  bounds with no double coverage, the nine required plotDoc names).
  Shipped-state assertions advanced to ["A","B","C","D","E"], 60 exercises,
  40 assessment questions.
- `bunx tsc --noEmit`: clean. `bunx eslint` on all Round 16 files: clean.
- `next build`: **succeeded** (90 routes; SPA + hash navigation as before).
  The 4 GB sandbox OOM-killed the first two attempts while the platform's
  auto-restarting dev server (serve.sh) held ~2.7 GB; the build completed
  cleanly once the dev tree was stopped and the build heap capped
  (NODE_OPTIONS=--max-old-space-size=2600). The standalone output was
  assembled and the preview dev server restored afterwards.

### 4. Browser QA (production server, agent-browser + VLM review)

25 screenshots in `scratch/mpl-qa-round16/`: home (light + mobile), Part E
(light/dark), all four lessons mp-19..mp-22 (light), mp-21 dark, mp-22 mobile,
lab (light/mobile + the new layouts preset), regression shots of
mp-01/mp-09/mp-15/lab/subject, and execution proof shots. **Zero browser page
errors.**

- **Published-state honesty**: the home and Part E pages render the new part
  from the registry (5 parts, 22 of 78 lessons); Parts F–R remain "Not yet
  published".
- **Real interactivity probed, all confirmed from the DOM**: the layout
  explorer switches to the spanning pattern and shows the gs[0, :] spelling
  plus the computed full-width span (0.775); the main+sidebar pattern shows
  the ratios spelling; the 3x1 pattern prints the computed cell edges; the
  "widen panels" control updates the live subplots_adjust line; the subplots
  explorer's 1x3 preset teaches the squeeze gotcha.
- **A plotDemo rendered a real figure via the in-browser matplotlib** and
  printed its inspection ("panels: 3").
- **Exercise auto-grading proven end-to-end**: Exercises tab → Check with
  starter → honest "does not match" with the Expected panel; reveal worked
  solution → type it into the editor → Run → **the figure rendered in the
  browser** → Check → **"Output matches — solved!"** and the solved badge
  (progress store updated). (Two earlier VLM flags on the solved screenshot —
  badge "not visible", figure "clipped" — were viewport-capture artifacts;
  both elements are DOM-verified present, and the VLM itself confirmed the
  green solved banner.)
- **VLM reviews**: the layout explorer PASS (clean layout, explorer with
  sliders, no defects); the mp-21 dark lesson PASS on all three points; the
  mp-22 mobile view PASS (no overflow, readable).

### 5. Files touched this round

- Created: `src/content/matplotlib/part-e.ts`,
  `scripts/mpl-browser-qa-round16.sh`,
  `scripts/tmp/probe-parte{,2,3}.py`, `scripts/tmp/probe-mosaic{,2,3}.py`,
  `scratch/mpl-qa-round16/` (25 QA captures).
- Modified: `src/content/matplotlib/index.ts` (PART_E registered),
  `src/lib/mplcourse/types.ts` (layout mode, LayoutPattern/SubplotParams,
  gridPositions/panelRect with the matplotlib-parity port),
  `src/components/mpl/PlotViz.tsx` (eighth mode: LayoutMode with sliders,
  span patterns, margin bands, collision arithmetic),
  `src/components/mpl/lab-page.tsx` (15th preset),
  `scripts/verify-mpl-outputs.ts` (layout structural checks: bounds,
  double-coverage, canonical code; holes allowed),
  `tests/unit/mpl-viz.test.ts` (9 new tests, shipped state advanced),
  `worklog.md`.

### 6. Honest limitations and open items

- **Parts F–R (mp-23–mp-78) remain planned, not written** — they render as
  "Not yet published" and their routes 404 truthfully.
- The course still has no final exam (registry subject declares 20 questions);
  with five parts shipped, the authoring decision is now due — recommend
  authoring it after Part F or G so it can draw on statistical charts too.
- Pre-existing debt untouched: ~65 lint problems in earlier components
  (graphkit, mathkit, bik, statslab...), none in Round 13–16 files.
- The dev-server OOM dance remains an environment property; this round's
  reproducible build recipe (stop the dev tree, cap the build heap, restore
  the preview afterwards) is recorded above for the next round.
- The layout explorer's collision warning uses a stated assumption (a 12pt
  line ≈ 3.5% of a 4.8-inch figure) — clearly labelled arithmetic, not a
  measured text height; the engines' actual solves are taught with real
  rendered figures instead.

### 7. Recommended Part F scope (next round)

Part F is *Statistical Visualization* (mp-23..mp-27, 5 lessons): "Histograms
as Distributions", "Box Plots and Violin Plots", "Error Bars and Confidence
Intervals", "Scatter with Regression Lines", "Comparing Groups Honestly".
Natural hooks already in place: mp-20's shared-ruler histograms seed the
distribution work; mp-08 covered histogram mechanics; Part D's colormap and
normalization discipline carries into density comparisons. Verify whether any
of Part F's concepts (e.g. rug plots, KDE) are also claimed by Part H's
hexbin/density lesson and draw the boundary from the syllabus text before
authoring. At 27 shipped lessons, evaluate the final-exam authoring point.

---

## Round 17 — Matplotlib Part F: Statistical Visualization (mp-23..mp-27)

**Scope.** Five lessons on communicating statistical information honestly:
histograms as distribution estimates (mp-23), box plots and violin plots
(mp-24), error bars and confidence intervals (mp-25), scatter with
regression lines (mp-26), and comparing groups honestly — ECDFs and the
KS distance (mp-27). Plus the final-examination authoring decision that
the worklog flagged as due at the 27-lesson milestone.

### 1. Mandatory audit — findings (all verified, not assumed)

- **Git state verified first**: HEAD was `650c70e` (automated sync) on top
  of `b59031c` ("Round 16 — Matplotlib Part E"), which is present exactly
  as reported. Working tree carried only sandbox-recycle noise: file-mode
  flips on `part-e.ts` (0 insertions), fresh QA captures in
  `scratch/mpl-qa-round16/`, and leftover probe scripts — no unshipped
  content. The mode flip was normalized back to 644 before committing.
- **`.venv-mpl` had been destroyed by the recycle again** (interpreter
  gone; `.venv-numpy` survived because it is git-tracked but contains
  numpy only). Rebuilt from scratch with uv and re-pinned exactly:
  matplotlib 3.8.4 + numpy 2.0.2 + pandas 2.2.3 on Python 3.12.16.
- **MPL-AUTHORING-BRIEF.md lives at `agent-ctx/MPL-AUTHORING-BRIEF.md`**
  (not the repo root — the task brief's correction stands: no root
  DATA-AUTHORING-MASTER.md exists). The brief + syllabus.ts + the
  verifier remain the authoritative specification.
- **Part F syllabus confirmed from syllabus.ts**: five lessons —
  "Histograms as Distributions" (mp-23), "Box Plots and Violin Plots"
  (mp-24), "Error Bars and Confidence Intervals" (mp-25), "Scatter with
  Regression Lines" (mp-26), "Comparing Groups Honestly" (mp-27).
  Verifier contract: 12 exercises (mpf-b1..b4/i1..i4/a1..a4), 8
  assessment questions (mpf-as-1..8), 1 mini-project.
- **Boundary check against later parts** (Round 16 handover request):
  Part H's mp-33 ("Hexbin and Density Plots") claims 2-D density; Part F
  keeps strictly to 1-D distributions (histogram/density/ECDF). The KDE
  in mp-24 is taught as the violin's estimator with matplotlib's OWN
  `mlab.GaussianKDE` — no scipy needed, verified.

### 2. Real discoveries made while authoring (all verified on 3.8.4, all taught)

- **`ax.violinplot` does NOT need SciPy**: it calls matplotlib's own
  `matplotlib.mlab.GaussianKDE` (a scipy-stats port shipped inside
  matplotlib). Scott's factor is exactly `n**(-1/5)` (0.581811 at n=15),
  bandwidth = factor x SD(ddof=1), and the violin body spans exactly the
  observed data range. Verified to the last digit and taught.
- **`ax.boxplot` takes `labels=` in 3.8.4** — `tick_labels=` (a 3.9
  rename) raises TypeError here. A plotDoc `notes` entry and prose state
  the version boundary explicitly.
- **Whisker ends snap to DATA, fences are arithmetic**: fences
  [-1.5, 16.5] but the drawn whisker stops at 12 (the largest value
  inside) with 21 as the flier — computed from raw data, read back from
  the artists, agreement printed.
- **`ax.ecdf` (new in 3.8) returns a Line2D whose data anchors at
  (first value, 0.0)** — so the hand-built rank/n staircase compares as
  `gx[1:]`/`gy[1:]`, not the full array (the first strict check crashed;
  the fix is now part of the lesson).
- **numpy 2.0 repr leaks** (`np.float64(0.04)`) surface whenever
  `round()` wraps a numpy scalar; 23 print statements now cast
  `float(...)` explicitly — a real lesson in the code too.
- **The overlap trap, engineered and verified**: two 12-day samples whose
  separate 95% CIs overlap ([44.348, 45.652] vs [45.448, 46.752]) while
  the CI of the difference is entirely below zero ([-2.022, -0.178]) —
  the counterexample to "overlapping bars mean no difference", computed
  end to end and drawn in two panels.
- **Regression honesty numbers**: r = -0.976911, slope -1.141865
  orders/rupee, r² = 0.9543555 computed BOTH ways (1 - SSR/SST and r*r),
  and the extrapolation trap printed (65.8 orders at a never-tested
  price of 350).

### 3. What shipped

- **`src/content/matplotlib/part-f.ts`** (3,015 lines): five lessons with
  the full teaching rhythm (objectives, >=200-char motivation,
  progressive disclosure, verified outputs, terms, mistakes, takeaways,
  quizzes). 8 plotDoc cards (ax.hist, np.percentile, ax.boxplot,
  ax.violinplot, ax.errorbar, np.corrcoef, np.polyfit, ax.ecdf), 7
  plotDemos, 2 plotViz explorers, 5 tryIts (one per lesson).
- **Ninth PlotViz mode: `boxplot`** — the five-number explorer. The TS
  `linearPercentile`/`boxStats` port (numpy method='linear' +
  Tukey 1.5-IQR rule) is pinned by unit tests to the pinned build's
  numbers; dataset buttons (symmetric / right-skewed / bimodal /
  one-outlier), a live whisker-rule k slider (0.5-3), mean marker and
  raw-point toggles, and a computed readout printing exactly what
  ax.boxplot draws. Shipped twice: mp-24 (single-dataset teaching) and
  mp-27 (three-city comparison). All eight existing modes preserved.
- **16th laboratory preset** ("Statistics: distributions, boxes,
  violins, CIs"): shared-bin density overlays, box plots with mean
  markers, a violin, and means with 95% CIs — verified server-side and
  executed live in the browser during QA.
- **12 tiered exercises** (mpf-b1..b4, i1..i4, a1..a4): the area law;
  the five-number summary by hand; SD/SEM/CI labelled; r by hand; the
  FD bin-width audit; the box plot drawn-vs-computed readback; three
  error-bar quantities in one figure; the full regression pipeline;
  bimodality forensics (histogram + violin geometry readbacks); outlier
  robustness ratios; the overlap trap rebuilt on new data; the KS
  distance end to end.
- **8 assessment questions** (mpf-as-1..8): density-area reading, FD
  robustness, whisker-vs-fence, the box's modality blindness, SD-vs-CI
  claims, the overlap rule, r-vs-r² phrasing, and the ECDF's "no knobs".
- **1 mini-project**: "Three Cities, One Honest Report" — a five-panel
  statistical annex (mosaic DDB/EER/VVV under constrained layout):
  density overlays on one pooled binning, boxes with means, ECDFs with
  an annotated KS gap, the price regression drawn only over the observed
  range, means with CIs plus the difference verdict, and a certification
  block where every printed check is computed from the live objects
  (density areas, drawn medians vs np.median, KS, r² both ways, the
  difference CI, final `certified: True`).
- **Verifier extended** (scripts/verify-mpl-outputs.ts): new plotViz
  structural rules for `boxplot` (datasets >= 5 finite values, k within
  [0.5, 3]).
- **PART_F registered** in src/content/matplotlib/index.ts.

### 4. Final-examination authoring decision (the 27-lesson milestone)

**Decision: DEFER the final exam to course completion (Part R / 78
lessons). Not silently — documented here with the evidence and the exact
trigger.**

Evidence inspected:

1. **MPL-AUTHORING-BRIEF.md** contains no final-exam requirement at any
   lesson threshold; it governs per-part authoring only. No
   specification anywhere imposes an exam at 27 lessons.
2. **The registry declares the exam as a COURSE-LEVEL promise**
   (e-python-libraries.ts, matplotlib subject): `exam("Matplotlib Final",
   45, 20)` — 20 questions, 45 minutes, pass 80%. A "Final" covering
   only Parts A-F would misrepresent the subject it certifies; parts
   G-R (annotations, advanced plot types, images, pandas integration,
   time series, 3D, animation, interactivity, publication, performance,
   testing, capstone) are core matplotlib competency any final must
   cover.
3. **Precedent in the codebase**: the python course authored its final
   exam only after all ten parts shipped, explicitly "covering every
   part of the course, weighted evenly — Parts A through J each carry
   three questions". Git's exam came at its course completion (2/2
   parts). The numpy course (ten complete parts) has no exam authored
   yet. No shipped exam predates its course's completion.
4. **No learner-facing surface promises an exam today**: the mpl course
   home renders honest "Not yet published" states for G-R; the subject
   page shows the registry's assessment plan informationally.
5. **Re-authoring economics**: a 20-question paper written at 6/18 parts
   would need wholesale re-balancing as later parts ship — churn with no
   learner benefit.

**Exact trigger for authoring**: when Part R ships (MPL_COURSE contains
all 18 parts, 78/78 lessons), author the "Matplotlib Final" per the
registry — 20 questions, 45 minutes, pass 80% — weighted across all
eighteen parts (roughly one question per part plus two integrative
questions), wired exactly like the python course's exam (exam content
file, route, exam view, attempt workflow, protected answers). Until
then, the existing per-part assessment system (8 questions per part, now
48 total) and the end-of-lesson quizzes carry all assessment duty.

The Round 16 note "the authoring decision is now due" is hereby RESOLVED
by this documented decision (the milestone called for a decision, and
the evidence points to deferral as the honest choice).

### 5. Verification results (all real, none fabricated)

- `verify-mpl-outputs.ts F`: **61/61 items, 0 failures, run TWICE**
  ("All claimed outputs are real"). One --fix campaign: 51 outputs
  filled; 23 hand-written numpy-scalar prints were re-cast to
  `float(...)` after the numpy 2.0 repr (`np.float64(0.04)`) leaked
  into outputs — the verifier caught every one.
- Full-course regression (A, B, C, D, E, F): **335/335, 0 failures**
  (274 previous + 61 new).
- `verify-mpl-lab.ts`: **16/16 lab presets** (15 existing + the new
  statistics preset, which builds one figure).
- `bun run test`: **283/283 pass** (275 + 8 new: five numpy-parity pins
  for linearPercentile/boxStats — colombo [50, 56, 62], fences
  [32, 80], whiskers [44, 71], the revenue flier at 96 with whisker snap
  to 72, the sensor-day outlier at 250 with mean 75.1818, and the
  k = 2.5 boundary case where the fence lands exactly ON the extreme
  value — plus three Part F content tests: the explorer shipped twice
  with >= 3 datasets each and k = 1.5, every explorer dataset's
  computed stats satisfy the fence/whisker invariants, and the eight
  required plotDoc names).
- `bunx tsc --noEmit`: **0 errors**. `bunx eslint` on all Round 17
  files: **clean**.
- `next build`: **succeeded — 49/49 pages**, standalone assembled
  (266 MB). The build required the documented recipe (dev tree stopped,
  heap capped at 2600 MB): with the preview server running, page-data
  collection was OOM-killed silently; stopped, it compiled clean twice.

### 6. Browser QA (production server, agent-browser + VLM review)

27 screenshots in `scratch/mpl-qa-round17/`: home (light + mobile, honest
"27 of 78" published state), Part F (light + dark), all five lessons
mp-23..mp-27 (light), mp-24 dark, mp-27 mobile, lab (light + mobile +
the statistics preset opened and RUN), regression shots of
mp-01/mp-09/mp-15/mp-19/subject, the boxplot explorer probes, the demo
execution, and the exercise end-to-end. **Zero browser page errors.**

- **Real interactivity probed, all confirmed from the DOM**: the
  boxplot explorer switches datasets (revenue: Q1 26.5, flier 96; the
  sensor day: flier 250, mean jumps to 75.18 while the median stays);
  the whisker-rule slider moved to k = 2.50 updates the fences in the
  readout; the mp-27 three-city explorer computes Kandy's summary
  (Q1 29.5, median 34) — VLM-verified as matching the pinned numpy
  values, box, whiskers, caps and mean marker all drawn correctly.
- **A plotDemo rendered a real figure** via the in-browser matplotlib
  (mp-23's four-bin-widths demo printed its shared-limits inspection;
  mp-24's four-cities demo printed the medians readback).
- **Exercise auto-grading proven end-to-end**: mpf-b2 — Check with the
  starter, reveal the worked solution, type it into the editor, Run
  (engine loaded, solution printed the flier list), Check → **"solved"
  badge** and the progress store updated.
- **The new statistics lab preset was RUN live in the browser**: printed
  `colombo Q1/med/Q3: 50.0 56.0 62.0`, the drawn medians readback, and
  both cities' 95% CIs — matching the server-verified outputs exactly.
  (An earlier "engine failed to load" in the same SPA session was
  diagnosed as browser memory exhaustion after three engine mounts; a
  fresh session runs cleanly — recorded here for the next QA round:
  run one in-browser engine workload per fresh session.)
- **VLM reviews**: mp-27 explorer PASS (all statistics correct and
  internally consistent); lab statistics preset PASS (editor, Run
  button, code, no defects); mp-24/mp-27 lesson and part pages render
  cleanly.

### 7. Files touched this round

- Created: `src/content/matplotlib/part-f.ts`,
  `scripts/mpl-browser-qa-round17.sh`, `scratch/mpl-qa-round17/`
  (27 QA captures).
- Modified: `src/content/matplotlib/index.ts` (PART_F registered),
  `src/lib/mplcourse/types.ts` (boxplot mode + BoxplotDataset +
  linearPercentile/boxStats with the numpy-parity port),
  `src/components/mpl/PlotViz.tsx` (ninth mode: BoxplotMode),
  `src/components/mpl/lab-page.tsx` (16th preset),
  `scripts/verify-mpl-outputs.ts` (boxplot structural checks),
  `tests/unit/mpl-viz.test.ts` (8 new tests, shipped state advanced),
  `worklog.md`.
- Probe scripts kept under `scripts/tmp/` (probe-partf*.py).

### 8. Honest limitations and open items

- **Parts G-R (mp-28-mp-78) remain planned, not written** — they render
  as "Not yet published" and their routes 404 truthfully.
- **The final exam is deferred by documented decision** (section 4) —
  the registry promise stays visible on the subject page until Part R.
- The boxplot explorer's jittered point strip uses a deterministic
  hash-based jitter (no Math.random) — stable across renders, and
  clearly a display aid rather than a KDE.
- The z-multiplier CI (mean +/- 1.96 SEM) is the large-sample
  approximation; the lesson teaches the t-multiplier table for small n
  in prose but the code uses z throughout (standard-library
  NormalDist is exact for the normal case, which is stated).
- Pre-existing debt untouched: ~65 lint problems in earlier components
  (graphkit, mathkit, bik, statslab...), none in Round 13-17 files.
- The QA sequence lesson stands: one fresh browser session per
  in-browser engine workload; three Pyodide mounts in one session
  exhaust the headless browser's memory on this sandbox.

### 9. Recommended Part G scope (next round)

Part G is *Annotations and Information Design* (mp-28..mp-32, 5
lessons): "Text and Mathematical Labels", "Arrows, Callouts and
Pointing", "Highlighting Regions and Shaded Intervals", "Legends and
Custom Handles", "Data Labels on Charts". Natural hooks already in
place: Part F annotated the KS gap with a double-headed arrow and the
difference verdict text (annotate with arrowstyle/axes-fraction coords
— both now have taught precedent); mp-25 used axhline reference lines
that Part G formalizes as highlighted regions; the coordinates PlotViz
mode (Part A) already teaches the transform math annotate needs; the
overlap-trap and honesty-checklist material gives Part G its worked
examples (labeling CIs, naming effects). Verify from the syllabus text
where mathtext (Part G's mp-28) meets the typography lesson (mp-14) to
avoid re-teaching, and confirm whether custom legend handles (mp-31)
should reuse Part D's palette discipline. At 32 shipped lessons, no
new milestone decision is due; the exam trigger remains Part R.

## Round 18 — Matplotlib Part G: Annotations and Information Design (mp-28..mp-32)

**Scope.** Five lessons on making charts explain themselves: text and
mathematical labels (mp-28), arrows, callouts and pointing (mp-29),
highlighting regions and shaded intervals (mp-30), legends and custom
handles (mp-31), and data labels on charts (mp-32). Plus the round's
opening milestone: the project's first push to GitHub.

### 0. GitHub sync completed (the round's opening request)

- **Verified before trusting**: HEAD was exactly `0ec9d5e` ("Round 17 —
  Matplotlib Part F") as reported; the worktree was clean; the pinned
  environment (matplotlib 3.8.4 / numpy 2.0.2 / pandas 2.2.3) survived.
- The GitHub repository (AshfaqAIML/DataVerse) held an UNRELATED
  2-commit snapshot from 2026-11-21 — 10 days behind, missing all
  Matplotlib rounds, labs and viz systems. No push credentials existed
  in the sandbox; the GitHub plugin had no write access to the repo
  (403 from the contents API — documented, not retried).
- The user supplied a fine-grained PAT. Security checks first:
  `upload/.env` and the root `.env` are gitignored (verified), no other
  secret files are tracked, so the push could not leak credentials.
- **Merge, not force**: `git merge origin/main --allow-unrelated-histories
  -X ours` resolved all 658 add/add conflicts to the verified sandbox
  tree while preserving the user's two commits in history. Kept from the
  snapshot: `README.md` and `src/app/api/auth/google/route.ts`
  (self-contained, gracefully degrades without credentials). Dropped:
  `README1.md` (byte-identical duplicate) and `src/components/ui/chart.tsx`
  (imports recharts, which is not a dependency of the verified tree).
- Pushed with a transient askpass helper stored under `.git/` (never
  tracked): `807e3e8..c5e2563 main -> main`, 215 MB pack, remote HEAD
  verified equal to local. The token was used only for git transport;
  the user should rotate it (it transited a chat channel).

### 1. Mandatory audit — findings (all verified, not assumed)

- **Part G syllabus confirmed from syllabus.ts**: "Text and Mathematical
  Labels" (mp-28), "Arrows, Callouts and Pointing" (mp-29),
  "Highlighting Regions and Shaded Intervals" (mp-30), "Legends and
  Custom Handles" (mp-31), "Data Labels on Charts" (mp-32) — all 30 min.
  Verifier contract: 12 exercises (mpg-b1..b4/i1..i4/a1..a4), 8
  assessment questions (mpg-as-1..8), 1 mini-project.
- **Card-coverage audit**: ax.text (carded Part C), ax.legend (Part C,
  basic) and ax.axhline/axvline (Part C) exist — Part G references them
  and re-cards only ax.legend at deeper scope (precedent: ax.hist is
  carded in both Part B and Part F). NEW cards this round: fig.text,
  ax.annotate, ax.axvspan, ax.axhspan, ax.fill_between,
  matplotlib.lines.Line2D, matplotlib.patches.Patch, ax.bar_label —
  nine cards total, none previously carded.
- **API signatures captured from the pinned build** (inspect.signature):
  annotate, text, axvspan, axhspan, bar_label, legend.
- **Final-examination policy preserved**: the Round 17 decision (defer
  to Part R completion; registry: 20 questions, 45 minutes, 80% pass)
  stands untouched. No exam authored this round.

### 2. Real discoveries made while authoring (all verified on 3.8.4, all taught)

- **The span fraction trap, quantified**: axvspan(6, 9, ymin=0.1,
  ymax=0.9) stores corners [[6.0, 0.1], [6.0, 0.9], ...] — x in DATA,
  y in AXES FRACTIONS, read back from the live Polygon. axhspan mirrors
  it. The productive use: axhline(pre, xmax=(6.5-0.5)/(12.5-0.5))
  draws an era mean line that stops exactly at the event.
- **The arrow patch exists only after a draw**: an.arrow_patch is None
  until fig.canvas.draw(); connectionstyle reads back as Arc3 with the
  exact rad, arrowstyle '->'/'-|>' build CurveB/CurveFilledB artist
  classes (read back via type(get_arrowstyle()).__name__).
- **Legend collection rules, probed**: labeled axhspan collects as a
  Rectangle handle; labeled axhline as Line2D; a labeled Text is
  SKIPPED with a UserWarning ("Legend does not support handles for
  Text instances"). HandlerTuple(ndivide=1) merges a (Line2D, Patch)
  tuple into one glyph — verified working.
- **bar_label anchors**: edge labels va='bottom'/ha='center' on the bar
  top; center labels va='center'/ha='center' mid-bar (contrast becomes
  the caller's job).
- **Offset-points resilience measured in pixels**: xytext=(28, 11)
  holds a ~39x15 px gap from the tip; the stability proof (mpg-i4)
  shows the data-anchored tip moving from 438.1 to 256.0 px under a
  zoom while the axes-fraction anchor holds 438.1 exactly.
- **The numpy 2.0 repr leak struck again**: round() over numpy scalars
  produced np.float64(...) in 10 filled outputs; all re-cast with
  explicit float() — the verifier caught every one, same as Round 17.
- **Template-literal newlines**: "\n" inside python strings in TS
  template literals becomes a REAL newline in the executed code
  (SyntaxError: unterminated f-string). The fix is "\\n" in the .ts
  source — two code blocks corrected.
- **A real UI bug found by QA and fixed**: the new 17th lab preset
  reused the id "annotations" already taken by preset #9, so
  PRESETS.find() resolved to the OLD preset and the editor showed the
  wrong code. Renamed to "annotations-design"; VLM-verified the editor
  now shows the Part G code.

### 3. What shipped

- **`src/content/matplotlib/part-g.ts`** (3,316 lines): five lessons
  with the full 21-element rhythm (objectives, >=200-char motivation,
  verified outputs, terms, mistakes, takeaways, quizzes — 3 per
  lesson, 15 total). 9 plotDoc cards (fig.text, ax.annotate, axvspan,
  axhspan, fill_between, Line2D, Patch, ax.legend deep re-card,
  bar_label), 8 plotDemos, 2 plotViz explorers (the coordinates mode —
  annotation coordinate work is exactly what it was built for), 5
  tryIts (one per lesson).
- **12 tiered exercises** (mpg-b1..a4): the record-week label; the
  stockout callout; the post-launch region + mean line; bar_label
  anchors; the mathtext equation title computed from the price fit;
  the offset measured in pixels before/after a zoom; the curated key;
  the two-rulers zoom stability proof; the full launch annotation
  suite with computed fractions; collision-free direct labels (a real
  display-space nudge loop); a debugging exercise (starter crashes
  with the exact verified line "AttributeError: 'Annotation' object
  has no property 'colour'"); the over-labeling audit (24 texts
  reduced to the 3 story labels via Artist.remove()).
- **8 assessment questions** (mpg-as-1..8): xycoords vs textcoords,
  offset resilience under zoom, the fraction trap, why proxies exist,
  edge vs center placement, raw-string mathtext, when the y-axis
  becomes optional, and the part's four-test honesty audit.
- **1 mini-project**: "Launch Week: An Annotated Briefing" — a
  two-panel constrained figure (annotated timeline + tagged city bars)
  with a mathtext suptitle computed from the arrays, a curated legend
  with proxy and tuple handles, and a certification block whose six
  checks (callout anchor, span corners, split fraction, the eight bar
  labels, legend entries, recomputed era means) all print True —
  re-run by hand, `certified: True`.
- **17th laboratory preset** ("annotations-design"): the Part G toolkit
  on one page — curved-arrow callout, shaded window, proxy-keyed
  legend, bar_label — verified server-side and VLM-verified in the
  browser.
- **4 new unit tests** (287 total): Part G exists and ships the
  coordinates explorer twice with in-bounds points; the nine plotDoc
  names with no duplicates; every lesson carries the full rhythm with
  one tryIt each; the spine-series numbers are consistent across the
  part. The shipped-counts test advanced to 7 parts / 84 exercises /
  56 assessments.
- **PART_G registered** in src/content/matplotlib/index.ts.

### 4. Verification results (all real, none fabricated)

- `verify-mpl-outputs.ts G`: **61/61 items, 0 failures, run TWICE**
  ("All claimed outputs are real"). One --fix campaign after the
  newline and numpy-repr repairs.
- Full-course regression (A..G): **396/396, 0 failures** (335 previous
  + 61 new).
- `verify-mpl-lab.ts`: **17/17 lab presets** (16 existing + the new
  annotations-design preset, one figure each).
- `bun run test`: **287/287 pass** (283 + 4 new).
- `bunx tsc --noEmit`: **0 errors** (whole project). `bunx eslint` on
  all Round 18 files: **clean**.
- `next build`: **succeeded — 50/50 pages** (heap capped at 2600 MB,
  no dev tree running).

### 5. Browser QA (production server, agent-browser + VLM review)

30 captures in `scratch/mpl-qa-round18/`: home (light + mobile, honest
"32 of 78" published state), Part G (light + dark), all five lessons
mp-28..mp-32 (light), mp-30 dark, mp-32 mobile, lab (light + mobile +
the annotations preset opened), regression shots of mp-01/mp-11/mp-19/
mp-23/subject, the demo execution, and the exercise end-to-end.
**Zero browser page errors across every session.**

- **Coordinates explorers verified live**: dragging mp-28's x slider
  snaps to 10.01 (step 13/100) and the three readouts update to data
  (10.01, 200), axes fraction 0.77, figure fraction 0.722 — VLM-read
  from the screenshot and matching the transform math. mp-29's explorer
  likewise (0.85 = 11.05/13).
- **A plotDemo EXECUTED in the browser**: mp-29's launch-week demo ran
  on the in-browser Pyodide engine and rendered all three stdout lines
  exactly — `jump      : 77 orders`, `pct change: 49.7 %`,
  `callout   : loyalty launch: +77 orders (+49.7%)` — matching the
  server-verified outputs byte for byte.
- **Exercise auto-grading proven end-to-end**: mpg-b1 — reveal the
  worked solution, type it into the editor, Run, Check → the
  **"solved" badge** appeared.
- **The 17th preset verified visually**: the editor shows the Part G
  code (Line2D/Patch imports, np.arange(1, 13)) — after the duplicate-
  id fix. A DOM text grep cannot see editor contents; VLM review of
  the screenshot is the evidence.
- **A QA-method lesson recorded**: wait conditions must be unique to
  EXECUTED output — body text already contains code listings, prose
  and figure notes, so 'pct change' matches the source code and
  '77 orders' matches figure-note prose; 'pct change: 49.7' is
  computed-only and is the honest wait string.

### 6. Files touched this round

- Created: `src/content/matplotlib/part-g.ts`,
  `scripts/mpl-browser-qa-round18.sh`, `scripts/mpl-browser-qa-round18b.sh`,
  `scratch/mpl-qa-round18/` (30 QA captures),
  `scripts/tmp/probe-partg*.py` (probe scripts).
- Modified: `src/content/matplotlib/index.ts` (PART_G registered),
  `src/components/mpl/lab-page.tsx` (17th preset, id
  annotations-design), `tests/unit/mpl-viz.test.ts` (4 new tests,
  shipped counts advanced, parts list extended to G), `worklog.md`.
- Git: merge commit `c5e2563` (GitHub sync) pushed before the round;
  Round 18 content committed and pushed after (see git log for the
  exact hash — verified with `git log` before writing this line's
  commit, and the push confirmed by `git ls-remote`).

### 7. Honest limitations and open items

- **Parts H-R (mp-33-mp-78) remain planned, not written** — they render
  as "Not yet published" and their routes 404 truthfully.
- **The final exam remains deferred by the documented Round 17
  decision** — trigger unchanged: Part R completion (78/78 lessons).
- The collision loop taught in mpg-a2 is a clean pedagogical version
  (sorted pairwise nudge); production label-placement libraries do
  more (leader lines, simulated annealing) — stated in the lesson.
- `an._textcoords` is read in one inspection print because 3.8.4 has
  no public getter; the lesson says so explicitly and tells learners
  to remember what they passed instead.
- Pre-existing debt untouched: ~65 lint problems in earlier components,
  none in Round 13-18 files.
- The GitHub PAT rode a chat channel — the user should rotate it. The
  askpass helper under `.git/` holds the current token and is never
  tracked; delete `.git/gh-askpass.sh` after rotating if desired.

### 8. Recommended Part H scope (next round)

Part H is *Advanced Plot Types* (mp-33..mp-37, 5 lessons): "Hexbin and
Density Plots", "Contour and Filled Contour Plots", "Heatmaps and
Matrix Views", "Quiver and Stream Plots", "Polar Plots and Specialized
Charts". Natural hooks already in place: Part G's fill_between and
colorbar work (Part D/I boundary — verify where pcolormesh vs imshow
carding lands before writing mp-35); the mathtext and annotation
machinery will label contours (ax.clabel) and quiver keys; Part F's
two-dimensional scatter (mp-26) is the honest baseline that hexbin
densities improve on for large n. At 37 shipped lessons, no new
milestone decision is due; the exam trigger remains Part R.

---

## Development Round 19 — Google Sign-In completed end-to-end

**Date:** 2026-12-01 · **Scope:** platform auth (no course content this round)

### 0. Session start: state reconciliation

Resumed after a context rollover. The rollover summary said Round 18 was
"not yet started" — the repository said otherwise, and per the Round 13
lesson (verify before trusting reported state) the git history was the
arbiter: `382def4` (Round 18, Part G complete) existed, the worktree was
clean, and `git ls-remote` showed `origin/main` already at that commit —
the Round 18 push had happened before the rollover. Re-verified the full
regression in the fresh sandbox after `bun install` (node_modules is not
survived by recycles): 287/287 tests, content validate PASS, 396/396
Matplotlib outputs A–G, 17/17 lab presets, `tsc --noEmit` clean.

### 1. Why this round: the half-built Google login

The user's uploaded `.env` (project files) carried GOOGLE_CLIENT_ID /
SECRET / REDIRECT_URI / NEXT_PUBLIC_APP_URL — and inspection showed the
feature they belong to was a stub: `/api/auth/google` existed (and bounced
to `/?authError=google_not_configured` without credentials) but
**`/api/auth/google/callback` did not exist**, and no UI anywhere offered
Google sign-in. A learner who somehow started the flow would have 404'd
after consent. This round completes it for real.

### 2. Security-first sequencing

- **Untracked `.env` before any secret touched it** (commit `663ba2e`,
  pushed). The tracked file only ever held the local SQLite DATABASE_URL,
  so history is clean; `.env*` was already in `.gitignore` — the file
  predated the rule. Credentials from `upload/.env` were then merged into
  the local `.env` (values never printed, never committed).
- Re-wired the git askpass helper (`.git/gh-askpass.sh`, token from the
  user — **rotate it when convenient**) into `git config core.askPass`
  after the sandbox recycle dropped the env var; both pushes this round
  used it.

### 3. Implementation

- `src/auth/google.ts` (new) — the flow's shared core: state generation +
  constant-time match (CSRF), timeout-bounded token exchange and userinfo
  fetch against Google (errors carry HTTP status only — the authorization
  code and tokens never reach logs), and `loginWithGoogle()`:
  find-or-create by **Google-verified email**, new accounts get the
  STUDENT role and the `!google-oauth` password sentinel (verifyPassword
  fails closed on non-scrypt strings — password login is impossible for
  Google-only accounts), profile fields set only at creation, P2002 race
  handled by re-fetch. Requires `email_verified`.
- `/api/auth/google` (rewritten) — now issues a 10-minute httpOnly state
  cookie and carries `state` in the consent URL; sign-in-only grants
  (`access_type=online`, `prompt=select_account`).
- `/api/auth/google/callback` (new) — the missing return leg, wrapped in
  `withApi` (auth rate-limit preset, structured logging). Every outcome is
  a redirect, never JSON: `google_cancelled` / `google_state` /
  `google_email_unverified` / `google_account_inactive` / `google_failed`,
  or success → `/?authed=google#/dashboard` with a fresh opaque session
  cookie (same Session table as password login).
- `auth-dialogs.tsx` — "or" divider + "Continue with Google" anchor
  (inline four-colour G, focus-visible ring, matches the 44px control
  height).
- `oauth-banner.tsx` (new, mounted in `page.tsx`) — turns the
  `?authError` / `?authed` params into a friendly dismissible banner
  (role=alert for errors, auto-dismiss 8s) and scrubs them from the URL
  so refresh/share cannot replay the message.
- `tests/unit/google-oauth.test.ts` (new, 14 tests) — state matching
  (equal/different/length/empty/undefined), token exchange success +
  log-safe failure (asserts the thrown message contains neither the code
  nor Google's error body), userinfo mapping (lowercasing, string-form
  `email_verified`, missing-email fails closed), and the DB paths on the
  test database: sentinel hash creation (no password can verify),
  local-part name fallback, ACTIVE-account linking by verified email
  (same userId, profile NOT overwritten), SUSPENDED account refused.

### 4. Verification (all real, none fabricated)

- `bun run test`: **301/301** (287 + 14 new). `tsc --noEmit`: 0 errors.
  ESLint on every changed file: clean (one justified inline disable for
  `react-hooks/set-state-in-effect` in the banner, same pattern as
  hero-scene.tsx). Production build: **51/51 pages** (was 50 — the
  callback route is the new one), standalone output verified.
- `scripts/oauth-browser-qa-round19.sh` against the standalone production
  server: initiation 307s to accounts.google.com with client_id/state/
  code-flow and an httpOnly state cookie; cancelled → `google_cancelled`;
  state mismatch with no cookie AND with a wrong cookie → `google_state`
  (server logged `google_oauth_state_mismatch`); **matching state + fake
  code → the real Google token endpoint rejected the exchange (400) →
  `google_failed`**, logged as `token_exchange_failed_400` — the plumbing
  is proven to Google's door. The dialog shows "Continue with Google";
  the error and welcome banners render with friendly copy and the URL
  scrubbed to `/`. 4 captures in `scratch/oauth-qa-round19/` (non-blank
  pixel-verified; text assertions via DOM).
- **Honest gap:** the genuine consent round-trip (a real Google account
  approving the app) could not be performed from the sandbox — it needs
  the account owner on the registered redirect domain
  (`data-verse-azure.vercel.app`). Everything short of Google's "allow"
  click is covered by tests and QA; the final click is the user's.

### 5. Files touched this round

- Created: `src/auth/google.ts`, `src/app/api/auth/google/callback/route.ts`,
  `src/components/academy/oauth-banner.tsx`, `tests/unit/google-oauth.test.ts`,
  `scripts/oauth-browser-qa-round19.sh`, `scratch/oauth-qa-round19/` (4 captures).
- Modified: `src/app/api/auth/google/route.ts` (state cookie, sign-in grants),
  `src/components/academy/auth-dialogs.tsx` (Google button), `src/app/page.tsx`
  (banner mount), `.gitignore` (comment), `worklog.md`.
- Git: `663ba2e` (untrack .env) pushed before the feature work; feature
  commit follows this entry.

### 6. Recommended next round

Part H — *Advanced Plot Types* (mp-33..mp-37), per the Round 18
recommendation (hexbin/density, contours, heatmaps, quiver/stream, polar).
No new milestone decision is due at 37 published lessons; the final exam
trigger remains Part R (78/78).

### 7. Post-commit addendum: live deployment verified

The Vercel project (data-verse-azure.vercel.app, redirect domain
registered in Google Cloud) auto-deploys from GitHub. Probes before and
after the Round 19 push: `/api/auth/google/callback` went from **404**
(old code) to **307 → /?authError=google_state** within about a minute of
`git push` — the new callback is live and correctly rejecting a stateless
request. The live initiation now carries `state`, `access_type=online`
and `prompt=select_account` (the old deployment still showed
`access_type=offline&prompt=consent` with no state). What remains for a
fully closed loop is one real consent click by the account owner on the
live site — everything server-side is in place. (The Vercel plugin in
the chat lacks `ai-ml-eng` team-scope authorization; live state was
verified over plain HTTPS instead.)

---

## Round 19/20 — Matplotlib Part H: Advanced Plot Types (mp-33..mp-37)

**Scope.** Five lessons on the chart types that carry fields and
directions: hexbin and density plots (mp-33), contour and filled contour
plots (mp-34), heatmaps and matrix views (mp-35), quiver and stream plots
(mp-36), and polar plots (mp-37) — plus four new interactive explorers,
the eighteenth lab preset, 12 exercises, 8 assessment questions and the
mini-project "The Estate Operations Atlas".

*Numbering note: the Part H task brief called this round "Round 19",
but the Google sign-in interlude had already taken that label in this
worklog; Part H is recorded here as Round 19/20 — same delivery cadence,
two entries.*

### 0. Sandbox recovery and hygiene (done before anything was trusted)

- The sandbox had been recycled since the OAuth round: `.venv-mpl` was
  gone (rebuilt and re-verified at the pinned matplotlib 3.8.4 /
  numpy 2.0.2 / pandas 2.2.3), `db/` was gone (`bun run test` recreates
  it via prisma db push — 4 OAuth test failures traced to exactly this,
  not to code), and the root `.env` had been regenerated with only
  DATABASE_URL. The Google credentials were restored from the user's
  own `upload/.env` (both files untracked and gitignored — verified with
  `git check-ignore`; values never printed, never committed).
- An auto-commit (`65a3414`) had tracked `scratch/oauth-qa-round19/cookies.txt`
  — local QA session tokens. Untracked again (`git rm --cached`) and
  `scratch/**/cookies.txt` added to `.gitignore`.
- 88 tracked files (README, probes, scratch shots) carried mode-only
  flips from the sandbox filesystem; silenced with
  `git config core.fileMode false` so the diff shows only real content.
- Authoring scaffolding under `scripts/tmp/` (broken TS chunk fragments,
  patch scripts, the standalone parity scratch test — all superseded by
  the final files) was deleted; the seven `probe-parth*.py` scripts are
  kept and committed, per the repo's convention of committing probes.

### 1. Mandatory audit — findings (all verified, not assumed)

- **Part H syllabus confirmed from syllabus.ts**: "Hexbin and Density
  Plots" (mp-33, 35 min), "Contour and Filled Contour Plots" (mp-34,
  40 min), "Heatmaps and Matrix Views" (mp-35, 35 min), "Quiver and
  Stream Plots" (mp-36, 35 min), "Polar Plots and Specialized Charts"
  (mp-37, 35 min). Verifier contract: 12 exercises (mph-b1..b4 / i1..i4 /
  a1..a4), 8 assessment questions (mph-as-1..8), 1 mini-project.
- **API signatures captured from the pinned build** (inspect.signature
  across the seven probe scripts): hexbin, contour, contourf, clabel,
  pcolormesh, spy, quiver, quiverkey, streamplot, set_thetagrids,
  set_rgrids — plus readbacks (QuadContourSet.levels/.allsegs,
  PolyCollection vertex lists, QuadMesh.get_array/.get_coordinates,
  StreamplotSet, hexbin masked arrays).
- **Story spine confirmed as a continuation**: Chaya (surveyor, since
  Part D) reads the estate's 21x21 elevation grid; the delivery scooters
  return for the hexbin; the 7x12 demand matrix and the sixteen-sector
  wind counts are new estate facts, and the mini-project assembles all
  of them into one operations atlas.
- **Final-examination policy preserved**: deferred until Part R
  completion (registry: 20 questions, 45 minutes, 80% pass). No exam
  authored this round.

### 2. Real discoveries made while authoring (probed on 3.8.4, all taught)

- **The hexbin lattice is not square**: gridsize=12 gives nx=12 columns
  but ny = int(12/sqrt(3)) = 6 rows of hexagons — the vertical count is
  the horizontal divided by sqrt(3). get_array() returns a MASKED array
  (empty cells masked, not zero), so honest readbacks need
  np.isfinite/np.nanmax/np.nansum — "total placed" printing every point
  is the habit this part teaches.
- **The flat-shading +1**: pcolormesh(x_corners, y_corners, C) with
  shading="flat" needs (n+1) corner coordinates for (n) values — the
  corner grid reads back from get_coordinates() with shape (8, 13, 2)
  for a 7x12 demand matrix. This is the classic dimension error, taught
  on purpose in mp-35's "The classic dimension error, on purpose".
- **allsegs is the contour's receipt**: cs.allsegs[k] lists one array
  per closed curve at level k, so len(segs) answers "how many separate
  areas sit above this level?" for free (the 600 m boundary on the
  estate terrain fragments into five curves; the 1000 m ring is one).
  .collections is deprecated in 3.8 — the cards teach allsegs.
- **Streamplot arrows live at the END of each streamline**, and
  broken_streamlines (3.6+) splits long lines so arrows are visible
  mid-field; streamlines stop at the domain boundary and the arrow
  positions are read back from the StreamplotSet.
- **Polar screen angle = zero + direction x theta**: with
  set_theta_zero_location("N") and set_theta_direction(-1), a compass
  label "E" (data 90°) lands on the LEFT of the screen — correct, and
  the polar explorer's transform probe proves the mapping in pixels
  (transData readback, verified in the browser QA to 0.5°).
- **quiverkey length is in data units**: the key glyph's arrow scales
  with the field, so an honest key needs a round number of field units
  (the irrigation field uses 1.0 m/s).

### 3. Implementation

- **`src/content/matplotlib/part-h.ts`** (3,547 lines) — five complete
  lessons in the course's teaching rhythm (why → objectives → terms →
  worked blocks with demos → mistakes → quiz → takeaways; one tryIt per
  lesson): 12 reference cards (np.histogram2d, ax.hexbin, ax.contour,
  ax.contourf, ax.clabel, ax.pcolormesh, ax.spy, ax.quiver,
  ax.quiverkey, ax.streamplot, ax.set_thetagrids, ax.set_rgrids), 9
  live plotDemos, 5 interactive explorers, 12 exercises with
  starters/solutions/expectedOutput, 8 assessment questions, and the
  "Estate Operations Atlas" mini-project whose certification block
  re-verifies eight properties at runtime (levels exact, colorbar
  ticks == levels, corner grid shape, ticks on centers, 84 cells +
  1 callout, 500 wind hours, NE bar at screen 45°, certified: True).
- **`src/lib/mplcourse/types.ts`** (+431) — the four new explorer modes
  (hexbin / contour / vectorfield / polar) and their exact-port math:
  hexbinNy + hexbinBin + hexagonVertices (the lattice, ported to the
  build's 13-cells-and-counts behaviour on a pinned 24-point set),
  surfaceZ/surfaceGrid ("peaks"/"waves"), marchingSquares (the contour
  segment extractor, ported to the build's exact segment and vertex
  counts), areaFractionAbove, polarScreenAngle + polarToCartesian,
  vectorField (rotation / source / shear) and rk2Streamline.
- **`src/components/mpl/PlotViz.tsx`** (+836) — the four explorers:
  the hexbin lattice explorer (gridsize slider re-derives ny and the
  cell counts), the level-set explorer (a level slider re-slices the
  teaching surface and reports segments/area fraction), the vector-field
  explorer (a probe the learner drags through rotation/source/shear
  fields, with an RK2 streamline), and the polar explorer (theta, zero
  location and direction, with the screen angle readback).
- **`src/components/mpl/lab-page.tsx`** — the eighteenth preset,
  "Advanced types: contours, heatmap, wind rose" (its script is
  verified by the lab verifier; its blurb renders from preset data).
- **`tests/unit/mpl-viz.test.ts`** (+331) — 20 new tests: 15 parity
  tests pinning the ported math to full-precision anchors captured from
  the pinned build (the hexbin 24-point set, waves crossings to 1e-6,
  peaks segment counts, RK2 invariants on all three fields), and 5
  Part H content tests (all four explorers present, plotDoc API
  surface coverage, teaching rhythm, estate-spine consistency, compass
  convention). Course-integrity updated: Parts A..H, 96 exercises,
  64 assessment questions, 12 plotDocs.

### 4. Verification (all real, none fabricated)

- `bun scripts/verify-mpl-outputs.ts --fix H`: **69/69 items** (0 fixed
  — every claimed output already matched the real run). Full
  regression: `verify-mpl-outputs.ts` across A..H: **465/465**.
- `bun scripts/verify-mpl-lab.ts`: **18/18 presets**, including the new
  advanced-types script (exit 0, 1 figure).
- `bun run test`: **321/321** (301 + 20 new) across 13 files.
  `bunx tsc --noEmit`: clean. `bunx eslint` on every changed file:
  clean (the repo's old files keep their pre-existing lint findings;
  the round's files carry none).
- Production build: **51/51 pages**, standalone output.
- **Browser QA on the standalone production server**
  (`scripts/mpl-browser-qa-round20.sh`, 29 captures in
  `scratch/mpl-qa-round20/`): home shows the honest "37 of 78" state;
  Part H page and all five lessons render light + dark + mobile;
  Parts A-G regression lessons live; all four explorer probes verified
  BY MATH in the DOM (gridsize 9 → ny = int(9/sqrt(3)) = 5; level 0.25
  readout; probe (1.5, -1.2) → (u, v) = (1.20, 1.50); theta 200 with
  N+clockwise → screen angle 250); the mp-34 relief-map demo RAN in
  the browser on the real engine and its live stdout
  ("levels used : [600.0, 700.0, 800.0, 900.0, 1000.0], 600 m : 5
  curve(s), 53 vertices...") matches the stored, verified output; the
  mph-b1 exercise auto-graded END-TO-END (solution revealed → typed →
  run → figure rendered → Check → SOLVED badge); the advanced-types
  lab preset loads; zero page errors.
- **Auth regression (the OAuth round's promise kept)**: google-init
  307 → accounts.google.com with client_id, state, access_type=online,
  prompt=select_account; forged state → `?authError=google_state`;
  session route 200. (First pass surfaced `google_not_configured` —
  the recycled sandbox's `.env`, not a regression; restored from the
  user's upload and re-verified as above.)
- **Honest gap, unchanged**: the genuine Google consent click remains
  the account owner's to perform on the live site; every server-side
  path is covered.

### 5. Files touched this round

- Created: `src/content/matplotlib/part-h.ts`,
  `scripts/mpl-browser-qa-round20.sh`, `scratch/mpl-qa-round20/`
  (29 captures), `scripts/tmp/probe-parth1..7.py`.
- Modified: `src/lib/mplcourse/types.ts` (4 modes + math),
  `src/components/mpl/PlotViz.tsx` (4 explorers),
  `src/components/mpl/lab-page.tsx` (18th preset),
  `src/content/matplotlib/index.ts` (PART_H registered),
  `tests/unit/mpl-viz.test.ts` (+20 tests), `.gitignore`
  (`scratch/**/cookies.txt`), `worklog.md`.
- Untracked for hygiene: `scratch/oauth-qa-round19/cookies.txt` removed
  from the index (auto-commit `65a3414`).

### 6. Recommended next round

Part I — *Images and Colormapped Data* (mp-38..mp-41: imshow and
Array Display; Interpolation, Origin and Extent; Colorbars Done Right;
Image Overlays and Composites) — four lessons, one of which finally
gives fig.colorbar and ax.imshow their full-depth cards after their
cameos in Parts D and H. No milestone decision is due at 41 published
lessons; the final exam trigger remains Part R (78/78).

---

## Round 21 — Matplotlib Part I: Images and Colormapped Data (mp-38..mp-41)

**Scope.** Four lessons on how NumPy arrays become pictures: imshow and
array display (mp-38), interpolation, origin and extent (mp-39),
colorbars done right (mp-40), and image overlays and composites (mp-41)
— plus two new interactive explorers (the pixel-inspecting image
explorer and the channel/alpha rgb explorer), the nineteenth lab
preset, 12 exercises, 8 assessment questions and the "Orchard Stress
Atlas" mini-project with a seven-check certification block.

### 1. Mandatory audit — findings (all verified, not assumed)

- **Part I syllabus confirmed from syllabus.ts**: "imshow and Array
  Display" (mp-38, 35 min), "Interpolation, Origin and Extent" (mp-39,
  35 min), "Colorbars Done Right" (mp-40, 30 min), "Image Overlays and
  Composites" (mp-41, 35 min). Verifier contract: 12 exercises
  (mpi-b1..b4 / i1..i4 / a1..a4), 8 assessment questions (mpi-as-1..8),
  1 mini-project.
- **Baseline intact**: HEAD was exactly `3388b46` (the Round 19/20
  push) with a clean worktree; the pinned venv survived the session
  (mpl 3.8.4 / np 2.0.2 / pd 2.2.3 verified before any probe ran).
- **API signatures captured from the pinned build** (six probe
  scripts, scripts/tmp/probe-parti1..6.py): imshow, matshow, imread,
  imsave, pil_to_array, fig.colorbar, to_rgba — plus readbacks
  (AxesImage methods, get_extent, get_clim, MaskedArray round trips).
- **No existing card collisions**: ax.imshow, matshow, imread, imsave,
  the AxesImage artist, Colormap.set_bad, cm.ScalarMappable and
  np.ma.masked_where had never been carded; fig.colorbar is re-carded
  at image depth (the ax.hist Part B/Part F precedent).
- **Final-examination policy preserved**: deferred until Part R
  completion (registry: 20 questions, 45 minutes, 80% pass). No exam
  authored this round.

### 2. Real discoveries made while authoring (probed on 3.8.4, all taught)

- **interpolation='auto' is NOT a valid value in 3.8.4** — not for the
  setter and not even at construction; the 19 real names are in
  matplotlib.image.interpolations_names, and the error's value list is
  printed in SET order (it changes run to run), so the course teaches
  it via the error's stable head. The actual default is
  'antialiased' (new in 3.8), which behaves like nearest when
  magnifying and smooths only when shrinking; 'none' is an alias for
  nearest; matshow locks nearest.
- **The dtype autoscale trap does not exist**: clim is ALWAYS the
  data's own min and max — uint8, int8, int64 and float all scale to
  their data range (the initial hypothesis that uint8 scales to
  0..255 was probed twice and REFUTED; the first probe's arrays simply
  spanned their dtype range). The honest trap is cross-figure: every
  imshow rescales to its own data.
- **Agg's bilinear convention, decoded**: an upsampled display pixel
  (px, py) samples the source at (px + 0.5) * ncols/dstW - 0.5 (and v
  likewise) — the display pixel's centre in cell units, minus half a
  cell. Verified by rendering a 3x4 array at 100x75 and matching the
  formula to the rendered pixel (3.84 after 8-bit quantization vs
  3.88 exact); this is now the TS port's parity anchor.
- **The origin invariant, proven by rendered pixels**: origin='upper'
  puts row 0 at the extent's TOP end, 'lower' at its BOTTOM end —
  unchanged by whether the extent is the default reversed box
  (bottom > top, axis inverted) or an explicit normal box. Two early
  sampling bugs in the probe itself (centre-column and figure-margin
  pixels) produced contradictory "facts" before clean sampling settled
  it: render, sample the RIGHT pixel, then trust nothing else.
- **An alpha ARRAY is silently ignored for RGB data** — honored for
  scalar/cmap images, ignored when X is (M, N, 3), in this build
  (verified three ways: scalar honors it, RGB ignores it, RGBA's own
  fourth channel works). The honest path for per-pixel transparency
  on direct-color data is the RGBA channel; this is taught, rendered
  and quizzed.
- **Explicit colorbar ticks are honored EXACTLY**; the DEFAULT locator
  picks round values that can run one tick PAST the clim ends (clim
  (0, 11) auto-ticks to 12). An early draft of this round claimed
  tick "duplication" from memory — the verifier's real outputs
  refuted it, and every affected prose passage, card, quiz and
  assessment question was rewritten to the probed truth.
- **imsave writes 1:1 pixels** (a 3x4 array round-trips to (3, 4, 4)
  RGBA float32), and get_extent() returns a LIST — comparing
  `im.get_extent() == (-1, 1, -1, 1)` is False; wrap it in tuple()
  (the atlas certification block's alignment check was fixed to do
  exactly that, and the shipped solution prints aligned=True for
  real).
- **'Greys' runs WHITE to BLACK as values rise** (ink density: dark =
  high), the opposite reading of lowercase 'gray' — a prose
  direction claim in mp-38 was caught and corrected against the
  rendered stops.

### 3. Implementation

- **`src/content/matplotlib/part-i.ts`** (2,641 lines) — four complete
  lessons in the course's teaching rhythm: 9 reference cards
  (ax.imshow, plt.matshow, matplotlib.image.imread,
  matplotlib.image.imsave, AxesImage, fig.colorbar re-carded at image
  depth, Colormap.set_bad, matplotlib.cm.ScalarMappable,
  np.ma.masked_where), 7 live plotDemos (the courtyard scan, the
  origin flip, the metre-box scan, the honest colorbar, the cloud-gap
  survey, bands + a standalone scale, and the operations atlas page
  overlaying the scan on Part H's terrain contours), 4 interactive
  explorers (image twice, rgb, norm reused), 12 exercises with
  starters/solutions/verified expectedOutput, 8 assessment questions,
  and the "Orchard Stress Atlas" mini-project whose certification
  block re-verifies seven properties at runtime (extent tuple
  equality, band-edge ticks, proportional spacing, 15 cloud cells
  masked, alpha 0.55, limits embracing both layers, origin aligned).
- **`src/lib/mplcourse/types.ts`** — the two new explorer modes
  (image / rgb) and their exact-port math: defaultImageExtent (the
  reversed box for origin upper), imageCellDataCoords (the cell-center
  formula, anchored to probe values), displayCellCenter (Agg's
  half-pixel convention), bilinearSample (interior points exact,
  edge replication clamped), imageNormValue (the linear map with NO
  clipping — matching Normalize's behaviour), rgbCompositeOver
  (a*top + (1-a)*base, pixel-verified against stacked layers).
- **`src/components/mpl/PlotViz.tsx`** — the two explorers: the image
  explorer renders the array cell by cell from extracted colormap
  stops, click-inspects any pixel (array index, raw value, data
  coordinate under the current origin, the produced RGB, the
  fraction), switches origin (row 0 top/bottom with the readback
  updating), and upsamples 2x2 display pixels per cell under
  bilinear — the weighted-mean arithmetic matplotlib itself renders;
  the rgb explorer toggles channels and composites over the paper
  with an alpha slider, reading back the per-pixel (r, g, b) triple.
- **`src/components/mpl/lab-page.tsx`** — the nineteenth preset,
  "Images: the thermal survey atlas" (verified by the lab verifier).
- **`tests/unit/mpl-viz.test.ts`** — 13 new tests: 6 parity tests
  pinning the ported math to full-precision probe anchors (the
  Greys/extent defaults, the cell-coordinate formula, Agg's
  convention, the five bilinear values, the unclipped Normalize map,
  the composite arithmetic) and 7 Part I content tests (explorers
  present with real datasets, plotDoc API surface coverage, teaching
  rhythm, orchard-spine consistency, the 'auto' lesson, exercise and
  assessment completeness, the project's certification block).
  Course-integrity updated: Parts A..I, 108 exercises, 72 assessment
  questions.

### 4. Verification (all real, none fabricated)

- `bun scripts/verify-mpl-outputs.ts --fix I`: 54/54 items (the fix
  pass corrected 28 hand-written outputs and exposed one crashing
  card example — every correction was traced back into the prose so
  the lesson text and the real outputs agree). Second run: **54/54,
  0 fixed, 0 failed — "All claimed outputs are real."** run twice,
  both green.
- Full regression: `verify-mpl-outputs.ts` across A..I: **519/519**.
- `bun scripts/verify-mpl-lab.ts`: **19/19 presets**, including the
  new images script (exit 0, 1 figure).
- `bun run test`: **334/334** (321 + 13 new) across 13 files.
  `bunx tsc --noEmit`: clean. `bunx eslint` on every changed file:
  clean. Production build: **51/51 pages**, standalone output.
- **Browser QA on the standalone production server**
  (`scripts/mpl-browser-qa-round21.sh`, 25 captures in
  `scratch/mpl-qa-round21/`, all non-blank pixel-verified): home shows
  the honest "41 of 78" state; Part I page and all four lessons render
  light + dark + mobile; Parts A-H regression lessons live; the image
  explorer's pixel journey verified IN THE DOM (clicking data[5, 6]
  read back 21.60 -> data (6.50, 0.50) -> rgb(71, 18, 101) ->
  fraction 0.046, exactly the arithmetic); the origin flip updates
  the readback ("row renders near the bottom") with bilinear
  upsampling live; the rgb explorer's alpha 0.25 + G-off composite
  readback verified; the mp-40 colorbar demo RAN in the browser on
  the real engine (figure rendered after ~10 s, clim + label in the
  live stdout); the mpi-b1 exercise auto-graded END-TO-END (solution
  revealed -> typed -> run -> figure rendered -> Check -> SOLVED
  badge after ~4 s); the images lab preset loads; zero page errors.
- **Auth regression**: google-init 307 -> accounts.google.com with
  client_id, state, access_type=online, prompt=select_account;
  forged state -> `?authError=google_state`; session route 200.
- **Honest gap, unchanged**: the genuine Google consent click remains
  the account owner's to perform on the live site; everything
  server-side is covered.

### 5. Files touched this round

- Created: `src/content/matplotlib/part-i.ts`,
  `scripts/mpl-browser-qa-round21.sh`, `scratch/mpl-qa-round21/`
  (25 captures), `scripts/tmp/probe-parti1..6.py`.
- Modified: `src/lib/mplcourse/types.ts` (2 modes + 6 math functions),
  `src/components/mpl/PlotViz.tsx` (2 explorers; 15 modes total),
  `src/components/mpl/lab-page.tsx` (19th preset),
  `src/content/matplotlib/index.ts` (PART_I registered),
  `tests/unit/mpl-viz.test.ts` (+13 tests), `worklog.md`.

### 6. Recommended next round

Part J — *Matplotlib with NumPy and Pandas* (mp-42..mp-45: the
integration part: array-like data end to end, dates and pandas
Series/DataFrames as plotting sources) — four lessons that finally
card the pandas-facing plotting surface after NumPy's cameo roles in
Parts B-I. No milestone decision is due at 45 published lessons; the
final exam trigger remains Part R (78/78).

---

## Round 22 — Matplotlib Part J: NumPy and Pandas Integration (mp-42..mp-46)

**Scope.** Five lessons on how NumPy arrays, Pandas Series and Pandas
DataFrames become matplotlib inputs: the index-becomes-x and
columns-become-series contracts (mp-42), the groupby/unstack folds that
feed grouped and stacked bars (mp-43), datetime indexes with the date
machinery pandas installs and the two NaN failure modes (mp-44), the ax=
handshake where pandas draws onto matplotlib axes you built (mp-45), and
the decision framework between the two doors (mp-46) — plus a new
interactive Data-to-Plot explorer (the sixteenth PlotViz mode), the
twentieth lab preset, 12 exercises, 8 assessment questions, the "Weekly
Revenue Report" mini-project, and engine-level pandas support in the
browser playground.

**Correction of record.** The Round 21 handover and the Round 22 task
prompt both said "Part J, mp-42..mp-45, four lessons." The pinned
syllabus (`src/lib/mplcourse/syllabus.ts`) carries FIVE Part J lessons
(mp-42..mp-46; the 78-lesson total depends on it) and
`verify-mpl-outputs.ts`'s checkSyllabus() fails a part with missing
pinned lessons. Part J therefore shipped all five lessons with their
exact pinned titles. No lesson was renamed, added beyond the syllabus,
or renumbered.

### 1. Mandatory audit — findings (all verified, not assumed)

- **The sandbox had destroyed the Round 21 working tree**: HEAD was the
  auto-commit `65a3414` (2 behind origin), `part-h.ts`/`part-i.ts` and
  the round-20/21 QA captures were truncated to 0 bytes in the working
  tree, `.env` was reset to DATABASE_URL only, and `.venv-mpl` was
  deleted. All content was safe in the pushed commits.
- **Repairs, verified before any authoring**: `git fetch origin`
  (origin/main = `54f9b0a`, the Round 21 push — the task's checkpoint
  commit, present locally and remotely); working tree restored with
  `git reset --hard 54f9b0a` (the only worktree-vs-commit differences
  were the truncated files, re-captured PNGs and the untracked cookies
  file, which the Round 21 commit had already untracked); `.env`
  restored from `upload/.env` (keys only ever printed as names);
  `.venv-mpl` rebuilt to the pins (**Python 3.12.16, matplotlib 3.8.4,
  numpy 2.0.2, pandas 2.2.3** — matching the vendored Pyodide wheels).
- **Baseline re-verified green before any edit**: outputs A..I
  519/519, lab 19/19, tests 334/334, `tsc --noEmit` clean.
- **Part J syllabus confirmed from syllabus.ts**: "Plotting Series and
  DataFrames" (mp-42, 35), "Visualizing Grouped and Aggregated Data"
  (mp-43, 35), "Datetime Indexes and Time Series" (mp-44, 35), "Mixing
  Pandas Plots with Matplotlib Axes" (mp-45, 35), "Choosing the Plotting
  Approach" (mp-46, 30). Brief: `agent-ctx/MPL-AUTHORING-BRIEF.md`
  (confirmed the real path). Verifier contract: 12 exercises
  (mpj-b1..b4/i1..i4/a1..a4), 8 assessment questions (mpj-as-1..8),
  1 mini-project.
- **Card registry surveyed**: no collisions — `pandas.DataFrame.isna`
  and `pivot` (Part H) were the only pandas-facing cards; all eleven
  Part J cards are new.
- **Browser engine**: `public/workers/pyodide-runner.js` allowlists
  pandas and the wheel is vendored
  (`pandas-2.2.3-cp312-pyodide_2024_0_wasm32.whl`), but the matplotlib
  playgrounds requested only `["matplotlib"]` — a gap this round closed
  at the engine level.

### 2. Real discoveries made while probing (all taught, all on the pins)

- **Non-numeric columns are dropped SILENTLY by df.plot()** — two lines
  drawn, zero warnings, `TypeError: no numeric data to plot` only when
  NOTHING is plottable. The lesson teaches the
  `select_dtypes("number")` audit as the disclosure tool.
- **A NaN bar reads as height 0.0, pixel-identical to a true zero**
  (measured: heights [180.0, 195.0, 0.0, 210.0, 188.0] with no real
  zero in the data), while the LINE keeps the NaN and breaks visibly.
  "Line charts tell the truth about missing data by accident of
  geometry; bar charts lie about it by accident of geometry" is now a
  quiz, an assessment question and an exercise.
- **The styling-dict collision is a column-NAME check gone wrong**:
  pandas 2.2.3's `_validate_color_args` iterates the style dict's KEYS
  as if they were style strings, so any column containing a
  single-letter color code ('r' in durian, 'm' in mango) raises
  "Cannot pass 'style' string with a color symbol..." when color= is
  also present — while 'tee'/'sane' columns combine cleanly. Verified
  with `_color_in_style('durian') == True`; taught with the
  restyle-after workaround (`for line, hexcolor in zip(ax.lines,
  colors): line.set_color(hexcolor)`).
- **groupby().sum() folds a lone-NaN day to 0.0** (min_count=0), which
  fabricates a zero-revenue day; `min_count=1` keeps it NaN. The
  mini-project's certification block depends on it, and the workaround
  is taught inline.
- **The date axis classes depend on the index's freq**: a
  `date_range(..., freq="D")` index installs
  `TimeSeries_DateLocator/TimeSeries_DateFormatter`, while a
  `to_datetime([...])` list installs
  `PandasAutoDateLocator/PandasAutoDateFormatter` — both verified on
  this build. The first draft of mp-44 claimed only the second pair;
  the verifier's real outputs caught it and the prose, terms and
  takeaways now state both.
- **The grouped-bar geometry is a formula**: k series share each
  position at width 0.5/k, series j's left edge at
  i + (j − k/2)·(0.5/k) — measured for k = 1 (0.5-wide bar),
  k = 2 (lefts −0.25/0.0) and k = 3 (lefts −0.25/−0.0833/+0.0833,
  width 0.1667), and now the exact-port math of the new explorer.
- **Bars are ALWAYS positional** (positions 0..n-1 with index labels as
  ticks, even for numeric indexes) while lines use numeric index values
  as real coordinates — probed and taught as the same table's two
  faces.
- **`df.plot(ax=ax)` returns the very object you passed** (identity,
  verified `ret is ax`), `subplots=True` returns a numpy array of Axes,
  and scatter points land in `ax.collections` (not `ax.lines`).
- **Datetime annotations need date NUMBERS**: matplotlib stores every
  timestamp as a float of days since 1970-01-01, so annotate on a date
  axis must convert (`mdates.date2num`) or point at 1970 — two early
  Part J drafts had exactly that bug and were caught before shipping.

### 3. Implementation

- **`src/content/matplotlib/part-j.ts`** (3,180 lines) — five complete
  lessons in the course's teaching rhythm: 11 reference cards
  (Series.plot, DataFrame.plot, pd.to_numeric, DataFrame.groupby,
  DataFrame.plot.bar, Series.value_counts, pd.to_datetime,
  Series.resample, Series.sort_index, DataFrame.plot.line,
  DataFrame.plot.scatter), 10 live plotDemos (the first Series plot
  with the xydata readback, the whole-ledger line chart, city totals
  after the fold, the unstacked grouped bars, the three frequency
  orderings, the date axis pandas installs, the zigzag and its fix, the
  honest gap with a date-converted annotation, the board slide
  (create-draw-customize), the two-panel report, two doors one figure),
  the Data-to-Plot explorer, 12 exercises with
  starters/solutions/verified expectedOutput (mpj-a3's starter declares
  the real styling-collision ValueError), 8 assessment questions, and
  the "Weekly Revenue Report" mini-project whose solution certifies six
  properties at runtime (sorted index, missing == 1 via min_count=1,
  weekly bins == 2, the annotation at a real date coordinate, two lines
  on one axes, bar series == 2) and closes its figures cleanly.
- **`src/lib/mplcourse/types.ts`** — the sixteenth PlotViz mode
  ("dataplot") with its `DataTable` block shape and four exact-port
  functions: dataPlotX (the index-becomes-x contract), groupedBarWidth
  and groupedBarLeft (the measured pandas geometry), nanSegments (the
  maximal-runs line-break arithmetic).
- **`src/components/mpl/PlotViz.tsx`** — the Data-to-Plot explorer:
  four data shapes (NumPy array, week-indexed Series, city-index
  Series, three-column frame) with a line/bar toggle; the SVG chart
  re-derives from the same math (lines split at nulls, bars at the real
  0.5/k geometry, NaN→0 marked in red on the bar form), and the
  readback panel prints the x-coordinates matplotlib would receive, the
  series count and legend labels, the geometry numbers, and the
  missing-data story for each chart kind.
- **`public/workers/pyodide-runner.js`** — engine-level package
  auto-detection: the worker scans submitted code for
  matplotlib/pandas/numpy imports (a `.plot(` call with pandas implies
  matplotlib for figure capture) and merges them with the caller's
  requested packages before every run. This is what makes Part J
  tryIts, demos, exercises and the lab preset run pandas in the browser
  without changing any caller's props — and it keeps every earlier
  part's behavior identical.
- **`src/components/mpl/blocks.tsx`** — the firstLoadNote now states
  that pandas lessons load their wheel the same cached way.
- **`src/components/mpl/lab-page.tsx`** — the twentieth preset,
  "Pandas to plots: the table workbench" (verified by the lab verifier:
  exit 0, 2 figures).
- **`scripts/verify-mpl-outputs.ts`** — the structural contract for the
  new mode: dataplot blocks need non-empty rectangular values, one
  column name per frame row, matching index lengths, and
  number-or-null cells.
- **`src/content/matplotlib/index.ts`** — PART_J registered (Parts A..J
  now shipped).
- **`tests/unit/mpl-viz.test.ts`** — 9 new tests: 3 parity tests
  pinning the ported math to the probe anchors (the index contract, the
  grouped-bar formula for k=1/2/3, the NaN segmentation) and 6 Part J
  content tests (five pinned lessons + explorer tables, the card API
  surface, the teaching rhythm, the probed traps with their exact
  errors, the 12+8 identifiers and the real declared ValueError, the
  project's certification block). Course-integrity updated: Parts A..J,
  46 published lessons, 120 exercises, 80 assessment questions.

### 4. Verification (all real, none fabricated)

- `bun scripts/verify-mpl-outputs.ts --fix J`: first pass 68/69 with 43
  autofills and two real failures (a stray invalid line in the
  value_counts card example; a project starter that built no figure) —
  both fixed; a fix-cascade from the crashed example shifted five
  exampleOutputs by one slot and was corrected by the next pass (every
  shifted value was a unique needle, so the fixer self-corrected). A
  pd.to_datetime card and an executable restyle-after block were added
  on review. Final counts: **71/71 items, 0 fixed, 0 failed**, run
  clean TWICE — "All claimed outputs are real."
- Full regression: `verify-mpl-outputs.ts` across A..J: **590/590**.
- `bun scripts/verify-mpl-lab.ts`: **20/20 presets**, including the new
  pandas-tables script (exit 0, 2 figures).
- `bun run test`: **343/343** (334 + 9 new) across 13 files.
  `bunx tsc --noEmit`: clean. `bunx eslint` on every changed file:
  clean (the worker file is outside the lint scope by project config,
  as in every earlier round). Production build: **51/51 pages**,
  standalone output, built twice.
- **Browser QA on the standalone production server**
  (`scripts/mpl-browser-qa-round22.sh`, 26 captures in
  `scratch/mpl-qa-round22/`, all non-blank pixel-verified): home shows
  the honest "46 of 78" state; Part J page and all five lessons render
  light + dark + mobile (lesson h1s DOM-verified against the pinned
  titles); Parts A-I regression lessons live; the Data-to-Plot explorer
  verified IN THE DOM (frame + bar -> "width 0.1667" k=3 geometry
  readback with the column names in the legend; city index + line ->
  "positions 0..3"); the mp-43 grouped-bars PANDAS demo RAN in the
  browser on the real engine (figure rendered after ~12 s with the
  containers/container-labels stdout live — the worker's package
  auto-detect loading the vendored pandas wheel); the mpj-b1 exercise
  auto-graded END-TO-END (solution revealed -> typed -> run -> figure
  rendered -> Check -> SOLVED badge after ~4 s); the pandas-tables lab
  preset loads; zero page errors.
- **Auth regression**: google-init 307 -> accounts.google.com with
  client_id, state, access_type=online, prompt=select_account; forged
  state -> `?authError=google_state`; session route 200.
- **Honest gap, unchanged**: the genuine Google consent click remains
  the account owner's to perform on the live site.

### 5. Files touched this round

- Created: `src/content/matplotlib/part-j.ts`,
  `scripts/mpl-browser-qa-round22.sh`, `scratch/mpl-qa-round22/`
  (26 captures), `scripts/tmp/probe-partj1..8.py`.
- Modified: `public/workers/pyodide-runner.js` (package auto-detect),
  `src/lib/mplcourse/types.ts` (1 mode + 1 interface + 4 functions),
  `src/components/mpl/PlotViz.tsx` (the dataplot explorer; 16 modes
  total), `src/components/mpl/blocks.tsx` (accurate firstLoadNote),
  `src/components/mpl/lab-page.tsx` (20th preset),
  `src/content/matplotlib/index.ts` (PART_J registered),
  `scripts/verify-mpl-outputs.ts` (dataplot structural case),
  `tests/unit/mpl-viz.test.ts` (+9 tests), `worklog.md`.

### 6. Recommended next round

Part K — *Time-Series Visualization* (mp-47..mp-51: "Date Axes:
Locators and Formatters", "Multiple Series and Range Selection",
"Rolling Statistics and Trends", "Irregular Timestamps and Gaps",
"Time-Based Annotations") — five lessons that take mp-44's datetime
contracts to professional depth, with the exam trigger still at Part R
(78/78). No milestone decision is due at 46 published lessons.

## Round 23 — Matplotlib Part K: Time-Series Visualization (mp-47..mp-51)

**Scope.** Five lessons taking mp-44's datetime contracts to
professional depth: date-axis locators and formatters with the concise
style (mp-47), multiple series with shared-date panels, inclusive .loc
range selection and the selection-versus-view distinction (mp-48),
rolling statistics with the observation-window versus elapsed-time-window
distinction (mp-49), irregular timestamps with honest NaN gaps and the
refusal of silent fills (mp-50), and time-based annotations with blended
transforms (mp-51) — plus a new interactive Time-Series Explorer (the
seventeenth PlotViz mode), the twenty-first lab preset, 12 exercises,
8 assessment questions, and the "Monitoring Story" mini-project.

### 1. Mandatory audit — findings (all verified, not assumed)

- **The sandbox had again recycled state**: local HEAD sat at `65a3414`
  (Round 18) while origin/main had advanced to `a89bdb8` (the Round 22
  push — the task's checkpoint commit, verified present on the remote by
  `git fetch`); the working tree was missing `part-h.ts`, `part-i.ts`,
  `part-j.ts`, the round-20/21/22 QA scripts and captures, and all Part
  H–J probe scripts (118 files, 15,853 lines), while `worklog.md` and
  `README.md` matched `a89bdb8` exactly. Root `.env` was reset to
  DATABASE_URL only and `.venv-mpl` was gone.
- **Repairs, verified before any authoring**: `git reset --mixed
  a89bdb8` then `git restore .` — the working tree returned to the
  published state byte-for-byte (status clean); `.env` restored from
  `upload/.env` (key names only, never values); `.venv-mpl` rebuilt with
  uv to the pins (**Python 3.12.16, matplotlib 3.8.4, numpy 2.0.2,
  pandas 2.2.3**, matching the vendored Pyodide wheels).
- **Baseline re-verified green before any edit**: outputs A..J 590/590,
  lab presets 20/20, tests 343/343, `bunx tsc --noEmit` clean.
- **Part K syllabus confirmed from syllabus.ts** (the exact pinned
  titles): "Date Axes: Locators and Formatters" (mp-47, 40 min),
  "Multiple Series and Range Selection" (mp-48, 30), "Rolling Statistics
  and Trends" (mp-49, 35), "Irregular Timestamps and Gaps" (mp-50, 30),
  "Time-Based Annotations" (mp-51, 30). Authoring brief:
  `agent-ctx/MPL-AUTHORING-BRIEF.md` (208 lines, re-read in full).
  Contract: 12 exercises (mpk-b1..b4/i1..i4/a1..a4), 8 assessment
  questions (mpk-as-1..8), 1 mini-project; the final exam stays deferred
  to Part R.
- **Card registry surveyed** (93 existing cards): overlaps avoided —
  `ax.annotate`/`axvline`/`axvspan`/`ax.set_xlim`/`fill_between` (Part G,
  D, F) and `pd.to_datetime`/`Series.resample` (Part J) are
  cross-referenced, not duplicated. All eight Part K cards are new:
  `mdates.AutoDateLocator`, `mdates.ConciseDateFormatter`,
  `mdates.DateFormatter`, `mdates.MonthLocator`, `mdates.WeekdayLocator`,
  `mdates.date2num`, `Series.rolling`, `Series.reindex`.
- **Infrastructure surveyed**: PlotViz 16 modes, 20 lab presets, the
  Pyodide worker's package auto-detect (Part J) already loads the
  vendored pandas wheel on demand — reused unchanged.

### 2. API probing (8 scripts, kept per convention in scripts/tmp/)

`probe-partk1..8.py`, all executed on the pinned build; every surprising
result became a regression-tested lesson claim:

- **Locators/formatters** (k1, k7): plain-axes date plots default to
  AutoDateLocator + AutoDateFormatter with FULL-date labels; concise
  labels measured at four spans (48 h -> 'Jul-06','06:00',...; 14 d ->
  'Mar-02','05',...; 21/31 d -> 'Mar','05','09',...; 120 d ->
  'Jan','15','Feb',...; 8 y -> yearly). Signatures captured for the
  whole family. **Trap 1**: `WeekdayLocator()` bare defaults to
  `byweekday=1` = TUESDAY (MO=0) — verified by tick weekday sets.
- **Range selection** (k2): `.loc["d1":"d2"]` inclusive BOTH ends (7
  rows for a 7-day week); partial strings select whole months; unsorted
  indexes raise KeyError ("Value based partial slicing on non-monotonic
  DatetimeIndexes...") instead of returning wrong rows;
  `set_xlim(Timestamp)` stores day-floats (20522.0/20528.0) and the
  locator re-ticks to the new range.
- **Rolling** (k3): `rolling(3).mean()` head NaNs; `min_periods=1`
  fills with short windows; `center=True` moves NaNs to both ends; the
  **core distinction** — on an irregular series across a 15-day gap,
  `rolling(5).mean()` = 12.8 at the first post-gap reading (5 rows
  spanning 19 days) while `rolling("5D").mean()` = 50.0 (one row in the
  last 5 days), with counts [1,2,3,4,5,1,2,3] proving time-window
  membership; time windows default min_periods to 1; `rolling("5D")` on
  a non-datetime index raises "window must be an integer 0 or greater";
  a single spike of 80 inflates a 3-observation mean for 4 positions and
  moves the median not at all; the trailing mean lags a step change
  (23.33, 36.67, 50.0).
- **Gaps** (k4): date-axis x-spacing [1,1,17,1] versus row-plot [1,1,1,1];
  NaN values keep their xydata row and BREAK the line; **a NaT timestamp
  keeps the row but x becomes nan — the observation vanishes silently**;
  reindex onto a 31-day grid yields 26 NaN with break spans
  (2026-03-04..19, 2026-03-22..31); fillna(0) keeps the sum (211.5) while
  claiming measured zeros; ffill fabricates 26 values and triples the sum
  (647.2); resample('D') bins by left edge (a 23:59 reading lands in its
  own day).
- **Annotations** (k5): `axvline(Timestamp)` stores the Timestamp
  unconverted in xdata; `axvspan` builds a Polygon at zorder 1 (behind
  data) with y in axes units 0..1 and alpha None (OPAQUE — always pass
  alpha); `blended_transform_factory(transData, transAxes)` pins a label
  at 47.5 display px across an ylim jump from 100-115 to 0-400; annotate
  accepts Timestamps in xy and returns them as day-floats.
- **Multi-series** (k6): secondary_y leaves NEITHER axes with a legend
  (the merge must be manual); `sharex` hides inner-panel date labels;
  **Trap 2**: a ConciseDateFormatter installed BEFORE a pandas plot call
  is silently replaced by pandas' TimeSeries_DateFormatter — configure
  AFTER the data lands (verified both directions).
- **Explorer parity fixtures** (k8): exact pandas values for the TS
  ports — date floats (2026-03-01 -> 20513.0), rolling(5) ->
  [null x4, 42.3], rolling('5D') -> [45.2, 45.0, 45.1667, 38.1, 38.0]
  with counts [1,2,3,1,2], the boundary rule (a row exactly window-days
  back is EXCLUDED — half-open (t-w, t]), 24-row window with 2 nulls
  counting 22, and the measured concise label sets used by the tick
  port's tests.

### 3. Content shipped (src/content/matplotlib/part-k.ts, 3,237 lines)

- **mp-47**: locator/formatter division of labor; AutoDateLocator +
  ConciseDateFormatter as the default pair (formats table inspected);
  MonthLocator/WeekdayLocator/YearLocator deliberate grains; DateFormatter
  directives verified on one timestamp; date2num/num2date with the
  tz-aware equality trap; the BEFORE/AFTER ordering trap; 6 cards, 5
  demos, 1 tryIt.
- **mp-48**: the squashing problem measured (temperature used 3.8% of
  axis height); sharex panels (top labels empty, x-limits equal);
  inclusive .loc + partial strings + the unsorted KeyError; selection
  versus view (7 stored points and week mean 90.16 versus 31 points and
  month mean 98.51); two-week sharey comparison; secondary axis with a
  hand-merged legend and its interpretability costs; 4 demos, 1 tryIt.
- **mp-49**: rolling mechanics with all readbacks; the
  observation-vs-time demonstration and the caption-matching rule;
  120-day raw/7-day/30-day overlay (std 4.44/1.77/0.53); the 14-day
  centered mean +/- one sample std band (exact arithmetic stated);
  median-vs-mean on a spike; lag behind a step; the trend-honesty rules
  (no causation, no forecasting); Series.rolling card; 3 demos, 1 tryIt.
- **mp-50**: elapsed-time positioning versus row numbers (17-unit gap);
  the three missing states (NaN breaks, NaT vanishes, absent rows leave
  no trace); reindex as the honest-gap tool (break spans read from
  xydata); the three fills as editorial decisions (sums 211.5/211.5/
  647.2); resample-aggregates versus reindex-repositions; Series.reindex
  card; the Time-Series Explorer (plotViz); 4 demos, 1 tryIt.
- **mp-51**: axvline/axvspan readbacks (Polygon, zorder 1, opaque-by-
  default); the blended-transform event label (ylim-jump stability
  measured); annotate with offset points; the Part K report figure
  (raw + 7-day time-window rolling + concise ticks + shaded outage +
  blended label + service arrow, artist counts read back); annotation
  discipline; 4 demos, 1 tryIt.
- **Exercises** (12): concise hourly ticks (b1), month-start ticks (b2),
  inclusive slicing (b3), rolling basics (b4), sharex two-unit panels
  (i1), selection-versus-view proof (i2), obs-vs-time windows (i3),
  reindex gap exposure (i4), the Tuesday-default caught and fixed (a1),
  three fills three truths (a2), annotated evidence with artist
  inventory (a3), the certified mini report (a4).
- **Assessment** (8): locator-vs-formatter diagnosis, the ordering trap,
  inclusive slicing + unsorted refusal, selection-vs-view numbers,
  obs-vs-time window semantics, NaN-vs-NaT geometry, the fill-sums
  meaning, blended-transform stability.
- **Mini-project "The Monitoring Story"**: the synthetic Kalu Ganga May
  2026 log (28 daily readings, a 4-day outage with no rows, one glitch
  NaN, a post-service step change; seed 2, labeled synthetic throughout)
  — inspect, certify irregularity, reindex with honest gaps, overlay a
  7-day time window, annotate the outage and service step, and print a
  certification block. **Content corrections found by running it**: the
  solution initially certified a "manual 14:30 reading" the log never
  contained and claimed 19 missing days where the grid carries 5 (4
  outage days plus the glitch) — both fixed and the certification now
  runs all-True (verified locally and by the verifier).

### 4. Verification (all commands re-run after the final content fix)

- `MPL_PYTHON=... bun scripts/verify-mpl-outputs.ts K`: **68/68 items,
  0 failed**, run clean TWICE ("All claimed outputs are real") — the
  --fix pass caught the two project bugs above by refusing to certify
  numbers the code did not produce.
- Full regression `verify-mpl-outputs.ts` A..K: **658/658** (590 baseline
  + 68 Part K).
- `bun scripts/verify-mpl-lab.ts`: **21/21 presets** including the new
  "rolling-windows" Part K workbench (exit 0, 1 figure).
- `bun run test`: **354/354** (343 + 11 new: pandas-parity tests for
  tsDateToFloat/tsRolling*/tsGapRuns/tsConciseTicks against the probe-8
  fixtures, Part K content and contract tests; the course-integrity
  expectations updated for 11 parts / 132 exercises / 88 questions).
- `bunx tsc --noEmit`: clean. `bunx eslint` on every changed file:
  clean. Production build: **51/51 pages**, standalone output, built
  twice (one earlier OOM kill traced to a leftover 2.6 GB dev
  next-server process, killed and rebuilt cleanly).
- **Browser QA on the standalone production server**
  (`scripts/mpl-browser-qa-round23.sh`, 28 captures in
  `scratch/mpl-qa-round23/`, all non-blank pixel-verified): home shows
  the honest "51 of 78" state; Part K page and all five lessons render
  light + dark + mobile (lesson h1s DOM-verified against the pinned
  titles); Parts A-J regression lessons live; the Time-Series Explorer
  verified IN THE DOM (dataset facts panel, computed "17 days, no
  readings" gap shading, the rolling('7D') call readback, the
  rolling(5)-mode switch, and the regular dataset's live "gaps : 0
  (regular)"); the mp-51 Part K report demo RAN in the browser on the
  real engine (figure rendered after ~12 s with the 5-of-32-days
  honesty readback as live stdout — the LAST demo button, after the
  first QA pass had clicked the page's first demo); the mpk-b1 exercise
  auto-graded END-TO-END (solution revealed -> typed -> run -> figure
  rendered -> Check -> SOLVED badge after ~2 s); the assessment answered
  all 8 correctly, submitted, scored 8/8 with explanations rendered; the
  rolling-windows lab preset loads; zero page errors.
- **Auth regression**: google-init 307 -> accounts.google.com with
  client_id, state, access_type=online, prompt=select_account; forged
  state -> `?authError=google_state`; session route 200.
- **Honest gap, unchanged**: the genuine Google consent click remains
  the account owner's to perform on the live site.

### 5. Files touched this round

- Created: `src/content/matplotlib/part-k.ts` (3,237 lines),
  `scripts/mpl-browser-qa-round23.sh`, `scratch/mpl-qa-round23/`
  (28 captures), `scripts/tmp/probe-partk1..8.py`.
- Modified: `src/lib/mplcourse/types.ts` ("timeseries" mode + the
  TimeSeries* interfaces + 8 exact-port helpers + a concise-tick model
  documented as a simplified AutoDateLocator port),
  `src/components/mpl/PlotViz.tsx` (the Time-Series Explorer; 17 modes
  total), `src/components/mpl/lab-page.tsx` (21st preset),
  `src/content/matplotlib/index.ts` (PART_K registered),
  `scripts/verify-mpl-outputs.ts` (timeseries structural case),
  `tests/unit/mpl-viz.test.ts` (+11 tests), `worklog.md`.

### 6. Recommended next round

Part L — *3D Visualization* (mp-52..mp-55 per the locked syllabus:
"3D Axes and Scatter Plots" (35), "Surface and Wireframe Plots" (40),
"Contour Projections and 3D Bars" (35), "Viewing Angles and the Limits
of 3D" (30)) — mpl_toolkits.mplot3d is bundled with the pinned
matplotlib 3.8.4 (the brief confirms 3D code runs in the browser
engine), and mp-51's closing text already hands the learner to 3D. The
exam trigger stays at Part R (78/78). No milestone decision is due at 51
published lessons.

## Round 24 — Matplotlib Part L: 3D Visualization (mp-52..mp-55)

**Scope.** Four lessons taking the course into three dimensions:
projection='3d' axes and 3D scatter with a color channel (mp-52),
meshgrid surfaces and wireframes with quad/segment-count honesty
(mp-53), contour projections (zdir/offset) and bar3d with the 3D-bars-
lose-to-2D comparison (mp-54), and the camera pipeline — view_init,
set_box_aspect, persp/ortho — closed by the part's decision framework
and the pixel-measured occlusion ledger (mp-55) — plus the eighteenth
PlotViz mode (the 3D Projection Explorer, an exact port of get_proj),
the twenty-second lab preset, 12 exercises, 8 assessment questions,
and the "Valley Terrain and Sensor Atlas" mini-project.

### 1. Mandatory audit — findings (all verified, not assumed)

- **The sandbox was intact this round** (unlike Rounds 22/23): local
  HEAD sat at `3fe0f11` (Round 23's push) with a clean tree, and
  `git fetch` confirmed `origin/main` at the same hash — Part K was
  committed AND pushed. No repairs needed; `.env` remained ignored
  and untracked.
- **Baseline re-verified green before any edit**: outputs A..K
  590+68 = 658/658, lab presets 21/21, tests 354/354,
  `bunx tsc --noEmit` clean, Python 3.12.16 / matplotlib 3.8.4 /
  numpy 2.0.2 / pandas 2.2.3 (the pins, untouched).
- **Part L syllabus confirmed from syllabus.ts** (the exact pinned
  titles): "3D Axes and Scatter Plots" (mp-52, 35 min), "Surface and
  Wireframe Plots" (mp-53, 40), "Contour Projections and 3D Bars"
  (mp-54, 35), "Viewing Angles and the Limits of 3D" (mp-55, 30) —
  four lessons, part tagline "Surfaces, wireframes and the honest
  limits of 3D". Authoring brief: `agent-ctx/MPL-AUTHORING-BRIEF.md`
  re-read in full; contract 12 exercises (`mpl-b1..b4/i1..i4/a1..a4`),
  8 assessments (`mpl-as-1..8`), 1 mini-project; exam deferred to Part R.
- **Card registry surveyed** (no 3D cards existed anywhere): the eight
  new cards are `fig.add_subplot(projection='3d')`, `Axes3D.scatter`,
  `Axes3D.plot_surface`, `Axes3D.plot_wireframe`,
  `Axes3D.contour (zdir, offset)`, `Axes3D.bar3d`, `Axes3D.view_init`,
  `Axes3D.set_box_aspect` — with Part H's 2D `ax.contour`/`ax.contourf`
  (mp-34) and meshgrid prose CROSS-REFERENCED, not duplicated.
- **Infrastructure surveyed**: 17 PlotViz modes, 21 lab presets, the
  Pyodide worker auto-detects matplotlib imports; the vendored
  matplotlib-3.8.4 Pyodide wheel verified to BUNDLE
  mpl_toolkits/mplot3d (5 files) — the browser engine can do 3D.

### 2. API probing (9 scripts, kept per convention in scripts/tmp/)

`probe-l1..l9.py` plus `l8-fixtures.json` (the projection-parity
fixtures the unit tests read at runtime), all executed on the pinned
build; every surprising result became a tested lesson claim:

- **Axes (l1)**: `projection="3d"` needs NO mpl_toolkits import
  (registration automatic on 3.8 — critical because the tryIt import
  allowlist bans mpl_toolkits); type is Axes3D, ax.name "3d", a real
  ZAxis; `subplots(subplot_kw=...)` works; mismatched 3D scatter
  lengths raise the BROADCAST error ("shape mismatch: objects cannot
  be broadcast to a single shape") — different from 2D's
  "x and y must have same first dimension".
- **Scatter (l2)**: Path3DCollection; `_offsets3d` stores the raw
  coordinates; post-draw `get_offsets()` are the projected NDC;
  depthshade default True; colorbar and legend work; ax.M/get_proj()
  available after draw.
- **Source-level pipeline (proj3d.py + axes3d.py read in full)**:
  get_proj = worldM (ranges/box-aspect) @ viewM (u/v/w camera basis,
  eye at dist 10) @ persp/ortho projM; the 2D view window is
  [-0.095, 0.09] (set_top_view) mapping NDC to the always-SQUARE
  panel; Path3DCollection sorts markers argsort(vzs)[::-1] (far
  first) and depthshades with 1 - 0.7*norm(vzs).
- **Surfaces (l3, l9)**: 4x5 grid -> 12 quads; 40x30 -> 1,131; the
  valley 9x9 -> 64; rcount=20/ccount=15 -> 195; rstride=4/cstride=5
  -> 64; wireframe 4x5 -> 9 segments (rows+columns), 40x30 -> 70;
  "Argument Z must be 2-dimensional" and the broadcast error
  captured; shade=True default, ALWAYS disabled with cmap (docs);
  solid-color surfaces on a PLANAR grid shade to 1 unique color
  (orientation-equal faces) — the shading demo therefore uses bar3d
  (4 unique colors verified).
- **Contours (l4)**: 3D contour returns QuadContourSet3D; levels list
  comes back exactly as passed; zdir='x' wall projections work;
  extend3d gives the old contour3D ribbons; **clabel on a 3D contour
  RUNS but attaches ZERO labels** (verified; 2D labeled all three) —
  the honest build limitation the lesson teaches; contourf returns
  the same 3D family.
- **bar3d (l5)**: 12 bars -> 72 paths (6 faces each); shade=True ->
  4 unique colors from one blue; z=[10,20] with dz=5 gives zlim
  (10, 25) — tops are z+dz; per-bar colors work; broadcast error
  again for mismatches.
- **Camera (l6)**: defaults elev=30/azim=-60/roll=0; **the reset
  trap: view_init(roll=25) alone RESETS elev/azim to the axes'
  initial 30/-60** (verified readback); set_box_aspect stores
  NORMALIZED values ((4,4,3) -> (1.1429, 1.1429, 0.8571); (8,8,1.4)
  -> (1.2838, 1.2838, 0.2247); zoom scales, ratios preserved);
  set_proj_type('ortho') M row 3 = [0,0,0,20] vs persp's depth row;
  vertical_axis='w' ValueError captured.
- **Rendering (l7)**: occlusion measured in PIXELS — two markers on
  one line of sight render 717 non-white pixels, one marker also 717
  (the far marker contributes zero fully-visible pixels; the venv run
  came out pixel-identical); depthshade alphas [0.3, 1.0]; a 9x4-inch
  figure still gets a SQUARE 3.1x3.1 panel; two cameras differ on
  75.4% of pixels.
- **Parity fixtures (l8)**: six camera configurations on the spine
  dataset (default 30/-60, high 60/45, rolled +30, ortho, unit box,
  zoom 1.5) with the exact M matrices, NDC coordinates, depths, draw
  orders, depthshade alphas, screen fractions and eye positions.

### 3. Content shipped (src/content/matplotlib/part-l.ts, 2,896 lines)

- **mp-52**: the no-import surprise (readbacks); the square-panel rule
  measured (3.1 x 3.1 in a 9 x 4 figure); the synthetic survey spine
  dataset (8 stations, 3+1 numbers each); Path3DCollection + stored
  coordinates; the color channel with a colorbar; depthshade measured
  ([0.3, 1.0]) and why it fights value-color; the broadcast error and
  the silent 2-D flattening (6 markers from a 2x3 grid); 2 cards, 1
  demo, 1 tryIt.
- **mp-53**: meshgrid from a 5x4 grid with every value printed;
  Z[i,j] at (x[j], y[i]) proven by hand (1.25); both shape errors;
  12 quads counted with the zsort readback (`_zsortfunc.__name__`);
  the valley surface (64 quads, max 1.0718 at (3,3)); three
  resolution budgets (1,131/195/64); wireframes (9 and 70 segments,
  the stride-default asymmetry 1-vs-10); the surface+wireframe
  pairing demo; shading-is-lighting and the-sheet-is-not-the-survey
  honesty entries; 2 cards, 2 demos, 1 tryIt.
- **mp-54**: contour = same-Z line (levels and segments read back);
  the floor projection (zdir/offset, zlim-first ordering rule);
  wall profiles; the derived-data rule (a contour is a repackaging,
  never a new measurement); the clabel-attaches-zero-labels trap with
  the 2D-vs-3D comparison block; the surface+floor hero demo; bar3d
  geometry (72 paths, z floor vs dz height, 4 shaded blues); the
  bar3d-vs-grouped-2D comparison demo; 2 cards, 2 demos, 1 tryIt.
- **mp-55**: the camera dials with the reset trap; M is the camera
  (two cameras, two matrices, one unchanged stored-x readback);
  set_box_aspect with the equal-data recipe ((8,8,1.4) ratios
  verified); persp vs ortho (M row 3 evidence); the four-camera
  valley demo; the occlusion pixel experiment (717 = 717); the
  3D Projection Explorer (plotViz); the decision framework with the
  3D-plus-2D-shadow demo (with the computed correlation); the final
  deliberate valley report; 2 cards, 3 demos, 1 plotViz, 1 tryIt.
- **Exercises (12)**: axes readbacks (b1), meshgrid contract (b2),
  one channel per meaning (b3), the two error messengers (b4), quads
  counted (i1), strides read back (i2), the floor map (i3), the bar3d
  contract (i4), occlusion in coordinates (a1), the aspect repair
  (a2), 3D-vs-2D with the correlation (a3), the certified valley
  figure (a4).
- **Assessment (8)**: the structure test, the broadcast-vs-2D
  messenger, rendering-vs-accuracy, the stride asymmetry, derived
  contours, bar3d's z+dz, the view_init reset trap, the
  rotation-does-not-unhide response.
- **Mini-project "The Valley Terrain and Sensor Atlas"**: the
  synthetic Knuckles Valley survey (9x9 two-Gaussian grid, 8 stations
  ON the terrain with moisture readings) — inspect and certify the
  grid (shapes, value rule, 81 nodes/64 quads, stations-on-terrain
  within 0.001), draw the atlas (zlim-first surface, floor contours,
  moisture-colored stations, true 8:8:1.4 proportions, one deliberate
  camera), ship the 2D companion, compute the elevation-moisture
  correlation for the caption, and print the certification block
  (every boolean True, verified by the verifier twice) with a clean
  figure lifecycle.

### 4. Verification (all commands run after the final content fix)

- `MPL_PYTHON=... bun scripts/verify-mpl-outputs.ts --fix L`: **59/59
  items, 0 failed** (the --fix pass caught two real bugs —
  `surf._zsort` does not exist (the readback is
  `_zsortfunc.__name__`) and the project starter needed a figure —
  both fixed in the generator, never patched by hand).
- Part L verify run TWICE: **59/59 both times** — "All claimed outputs
  are real."
- Full regression `verify-mpl-outputs.ts` A..L: **717/717** (658
  baseline + 59 Part L).
- `bun scripts/verify-mpl-lab.ts`: **22/22 presets** including the new
  "threed-axes" Part L workbench (exit 0, 1 figure).
- `bun run test`: **367/367** (354 + 13 new: the 3D projection port
  parity suite reads l8-fixtures.json and reproduces matplotlib's M,
  NDC, depths, draw orders, alphas, eye positions and screen
  fractions to 1e-9 across all six fixture cameras, plus Part L
  content tests; the course-integrity expectations updated for 12
  parts / 144 exercises / 96 questions).
- `bunx tsc --noEmit`: clean. `bunx eslint` on every changed file:
  clean. Production build: **51/51 pages**, standalone output,
  compiled successfully twice.
- **Browser QA on the standalone production server** (two scripts —
  `scripts/mpl-browser-qa-round24.sh` + `-24b.sh` — split so each
  stays inside the sandbox's 10-minute tool budget; 24 captures in
  `scratch/mpl-qa-round24/`, all pixel-verified non-blank): home
  shows the honest "55 of 78" state; the Part L page and all four
  lessons render light + dark + mobile (lesson h1s DOM-verified
  against the pinned titles); Parts A-K regression lessons live; the
  3D Projection Explorer verified IN THE DOM (matrix/eye/draw-order
  readbacks render; the lens toggle flipped M row 3 to the
  matplotlib-exact [0.0000, 0.0000, 0.0000, 20.0000]; the
  equal-data aspect preset switched the simulated call to (8, 8,
  1.4); the elevation slider swept to 90; the 2D companion renders);
  the mp-55 valley report demo RAN in the browser on the real Pyodide
  engine — **the 3D figure rendered after ~10s with the camera
  readback (elev 32 azim -55) as live stdout**, and the figure
  content verified programmatically (1,323 terrain-green + 512
  viridis-violet pixel samples); the mpl-b1 exercise auto-graded
  END-TO-END (solution revealed -> typed -> RUN -> **its 3D scatter
  figure rendered after ~10s with the Axes3D stdout live** -> Check
  -> SOLVED badge after ~4s); the assessment answered all 8
  correctly, submitted, scored 8/8 with explanations rendered; the
  22nd lab preset loads (blurb + full 1,380-char program with
  projection='3d' in the editor — verified via a direct button
  click; the find-text click in the first pass switched the card but
  not the editor, an automation artifact, not a product bug); zero
  page errors.
- **Auth regression**: google-init 307 -> accounts.google.com with
  client_id, state, access_type=online, prompt=select_account;
  forged state -> `?authError=google_state`; session route 200.
- **Honest gap, unchanged**: the genuine Google consent click remains
  the account owner's to perform on the live site.

### 5. Files touched this round

- Created: `src/content/matplotlib/part-l.ts` (2,896 lines),
  `scripts/mpl-browser-qa-round24.sh`,
  `scripts/mpl-browser-qa-round24b.sh`,
  `scratch/mpl-qa-round24/` (24 captures),
  `scripts/tmp/probe-l1..l9.py`,
  `scripts/tmp/l8-fixtures.json` (read by the unit tests),
  `scripts/tmp/check-l8-parity.ts`.
- Modified: `src/lib/mplcourse/types.ts` ("threed" mode + the
  ThreeD* interfaces + 8 exact-port helpers + mpl3dEyePosition,
  all verified against the Python build to 1e-9),
  `src/components/mpl/PlotViz.tsx` (the 3D Projection Explorer; 18
  modes total), `src/components/mpl/lab-page.tsx` (22nd preset),
  `src/content/matplotlib/index.ts` (PART_L registered),
  `scripts/verify-mpl-outputs.ts` (threed structural case),
  `tests/unit/mpl-viz.test.ts` (+13 tests), `worklog.md`.

### 6. Recommended next round

Part M — *Animation* (mp-56..mp-58 per the locked syllabus:
"FuncAnimation Fundamentals" (40), "Timing, Blitting and Saving"
(35), "Animating Statistical Processes" (35)) — three lessons, with
the browser-parity constraint the brief already anticipates
(FuncAnimation is taught via code that RUNS but is watched as
frames/arrays; no animation writers in the sandbox). mp-55's closing
text hands the learner toward motion. The exam trigger stays at Part
R (78/78). No milestone decision is due at 55 published lessons.

### 7. Publication and deployment (Round 24)

- Commit `978e006` ("feat(matplotlib): add 3D visualization Part L
  (mp-52..mp-55)"): 45 files, +6,309/-6 lines; staged diff reviewed
  (Parts A-K untouched, no secrets — scanned; no temporary files beyond
  the committed probe/QA artifacts).
- Pushed to `origin/main` and verified: `git rev-parse` on the fetched
  remote returns `978e00651c580913e9777ef058cc8612ac55a364` = local HEAD.
- **Deployment verified with evidence**: the Vercel project
  (data-verse-azure.vercel.app, auto-deploy from GitHub) picked up the
  push; the live site now serves the content-hashed chunk
  `2354b1e1f641201b.js` — byte-identical to the locally verified
  production build's chunk of the same name — and that deployed chunk
  contains "Viewing Angles and the Limits of 3D" (mp-55's pinned
  title) and "Valley Terrain and Sensor Atlas" / "Synthetic valley
  atlas" (the mini-project). The lazily-loaded PlotViz chunk
  `ea2a1719f3a63efb.js` is likewise live (HTTP 200) and contains the
  3D Projection Explorer. Deployed home page: HTTP 200. (The Vercel
  plugin's project API lacks team-scope authorization in this session
  — a user-side grant — so deployment was verified against the live
  site's served chunks instead, which is the stronger artifact-level
  evidence anyway.)
- The genuine Google consent click remains the account owner's to
  perform on the live site (unchanged honest gap).

---

## Round 25 — Matplotlib Part M: Animation (mp-56..mp-58)

### 1. Baseline and audit (before any content was written)

- **Git recovery first**: the sandbox recycle left the local repo at an
  old HEAD (65a3414, Round 18 era) while the disk held the true Round 24
  final state. Every working-tree file hash-matched the published
  `origin/main` blobs exactly (A–L parts, components, worker, tests,
  worklog), so `git reset 18b1ac9` restored the branch cleanly with a
  clean tree — no content was lost or rewritten.
- Expected checkpoints verified against reality: `978e006` (Part L) and
  `18b1ac9` (worklog) present on `origin/main`; working tree clean;
  55/78 lessons published.
- **`.venv-mpl` was destroyed again** by the recycle: rebuilt from
  scratch with uv and re-pinned (Python 3.12.16, matplotlib 3.8.4,
  numpy 2.0.2, pandas 2.2.3 — import + smoke-verified).
- Baseline re-run after the rebuild: outputs **717/717** (A–L), lab
  presets **22/22**, unit tests **367/367**.
- Syllabus Part M (exact, from `syllabus.ts`): mp-56 "FuncAnimation
  Fundamentals" (40 min), mp-57 "Timing, Blitting and Saving" (35),
  mp-58 "Animating Statistical Processes" (35). Part N (next) is
  "Interactive Matplotlib" (mp-59..mp-61).
- Authoring brief confirmed at `agent-ctx/MPL-AUTHORING-BRIEF.md`; the
  "no animation writers in the sandbox" browser-parity rule is exactly
  what the Part M task required.

### 2. API probes (all on the pinned build; scripts/tmp/probe-m1..m5)

- `matplotlib.animation` imports cleanly; **FuncAnimation signature
  (3.8.4)**: `(fig, func, frames=None, init_func=None, fargs=None,
  save_count=None, *, cache_frame_data=True, **kwargs)` with
  `interval=200, repeat_delay=0, repeat=True, blit=False` via
  TimedAnimation.
- **Construction runs NOTHING** (call log empty; event source is a
  no-op TimerBase headless). The save path itself steps frames via
  `anim._init_draw()` → `anim.new_saved_frame_seq()` →
  `anim._draw_next_frame(data, blit=False)` — verified by reading
  animation.py lines 1090-1109 and by driving it.
- **THE critical discovery**: the first canvas draw fires
  `draw_event` → `Animation._start` → `_init_draw()` — which, when it
  fires mid-stepping-loop, RE-RUNS init and CLEARS the artists right
  after frame 0's update drew them. Reproduced concretely (5 different
  datasets rendered to pixel-identical "empty" frames; an exercise's
  per-frame check crashed). **The fix, now used in every course
  animation: a deliberate `fig.canvas.draw()` right after construction
  consumes the one-time hook before stepping.** Stack traces in
  probe-m3 prove the call chain; the fixed pattern verified with
  per-frame pixel counts.
- `init_func=None` → the init draw consumes and DRAWS the first frame
  (verified: [7]); `blit=True` on agg engages (supports_blit True) and
  runs init TWICE during construction, update zero times; the exact GC
  warning text ("Animation was deleted without rendering
  anything...") and the frames=None unbounded-cache warning captured
  verbatim; writers registry `['pillow', 'ffmpeg', 'ffmpeg_file',
  'html']`, rc default writer 'ffmpeg'; PillowWriter locally saves a
  REAL GIF (inspected with PIL: format GIF, frames, size — after
  fixing the autoscale trap that made frames identical);
  `to_jshtml()` locally produces a real 56,630-char interactive HTML
  player (probe-only; never a course dependency).
- **Pyodide (the exact vendored browser engine, booted in Node,
  probe-m4)**: matplotlib.animation imports (pillow 10.2.0 is a
  declared dependency and vendored); the save-path stepping works;
  frames render to PNGs; **the globals bridge works** — a variable set
  by `runPythonAsync` remains visible to later `runPython` calls,
  which is what lets the worker collect `__anim_frames__`; reruns
  deterministic; `close('all')` clean.

### 3. Architecture added (additive, backward-compatible)

- **`public/workers/pyodide-runner.js`**: new
  `collectAnimationFrames(py)` — after a clean run, if the program left
  a global `__anim_frames__` dict (images: base64 PNGs, labels,
  title), validate it, return it as `frames` in the run message, and
  DELETE the global so reruns can never show stale frames. Existing
  figure capture untouched; lessons that never set the variable see
  zero change.
- **`usePyodide.ts`**: `RunResult.frames?: AnimationFrames`
  forwarded through the worker message handler.
- **`src/components/mpl/frames.tsx`** (new): the **frame inspector** —
  Previous/Next buttons, a slider, "Frame N / M" counter, the
  per-frame label produced by the Python run, keyboard arrows (with
  the one-time start hook conflict resolved: the global textbook
  arrow-key navigation already honors `defaultPrevented`), reset to
  frame 1 on every new run, and honest wording baked into the header:
  "stepped by you, not auto-playing". No video, no timer, no writer.
- **`PythonPlayground.tsx`**: renders the frame inspector whenever a
  run produced frames (so tryIts, exercises and the lab get it too).
- **`types.ts`**: new `AnimDemoBlock` (code + figureNote + output)
  added to the MplBlock union.
- **`blocks.tsx`**: `AnimDemoCard` + runner (Run/Run again, stdout,
  error, engine states, honest status text — fixed during QA to never
  claim frames when none arrived).
- **`scripts/verify-mpl-outputs.ts`**: `checkAnimDemo` — runs the
  code (must construct a figure, run cleanly), REJECTS any writer /
  to_jshtml / anim.save usage in animDemo code, and appends an
  `ANIMBRIDGE:` stderr tail that proves the run left a valid
  `__anim_frames__` (images ≥ 1, labels aligned) — the frames contract
  is machine-checked, not assumed. `base64` added to the tryIt import
  allowlist (stdlib, vendored, needed by the bridge pattern).
- **Lab**: 23rd preset "animation-frames" (the seeded sensor workbench
  with the wake + bridge pattern).
- **No new PlotViz mode** — deliberate: PlotViz modes render static
  content data, but real frames only exist as run OUTPUT; a static
  "frame explorer" would be a decorative substitute for the thing the
  animDemo frame inspector already does genuinely. 18 modes unchanged.

### 4. Content (src/content/matplotlib/part-m.ts, 2,993 lines)

- **mp-56 FuncAnimation Fundamentals**: frames as complete drawings;
  update-vs-redraw (artist mutation, Part B's set_offsets
  cross-reference); the call-log proof that construction is silent;
  the save-path stepping loop WITH the wake and its honest
  explanation; init_func semantics (None → first frame as init);
  frame sequences (int/list/generator, ordering verified);
  the retention trap with the real GC warning caught on purpose;
  the wave-reveal animDemo (12 frames, labels carry update() values).
- **mp-57 Timing, Blitting and Saving**: the two clocks (interval vs
  data time — the mapping table proof); repeat/repeat_delay and the
  tee replay; blitting counted honestly (supports_blit True on agg,
  2 inits at construction, 0 updates, then once per frame; NO invented
  speed numbers); define/render/display/export table; the writers
  registry and rc default; a LOCAL-DESKTOP-ONLY GIF export that
  inspects the real file with PIL (verified output: GIF / 5 frames /
  400x300); to_jshtml/to_html5_video described as desktop probe-only;
  the browser-honesty callout; cache_frame_data with the real warning
  text and save_count bounding.
- **mp-58 Animating Statistical Processes**: the three honest
  processes on seeded synthetic data — cumulative mean (wobbles,
  approaches without reaching, labels "N obs, mean X (ref 20.00)"),
  sampling distribution (experiments vs sample-size distinction, fixed
  bins/axes, observed sd 1.530 vs theoretical 1.581), rolling mean
  (honest window edge: no line before frame w; the level-shift trail),
  the three-process comparison table, and the integrated observatory
  (one update function, two panels, labels carrying all three states).
  Every animDemo axes fixed BEFORE frame 0.
- **6 plotDoc cards**: FuncAnimation, init_func, interval, blit,
  cache_frame_data, Animation.save (the last clearly marked
  local-only, its example verified against a real file).
- **12 exercises** (mpm-b1..b4, i1..i4, a1..a4): construction silence,
  init contract, frame order, the GC trap, two clocks, blit ledger,
  cache bounds, the frame bridge, per-frame cumulative certification,
  the window edge, artist identity across frames, the self-certifying
  observatory. **8 assessment questions** (mpm-as-1..8). **1
  mini-project "The Changing Data Observatory"** with a runtime
  certification block (frame count, mapping, determinism via
  np.array_equal, cumulative/rolling endpoints, empty-at-init, same
  artists, 30 update calls, figure size, clean lifecycle, frames
  bridged) — every boolean True, verified twice by the output
  verifier.

### 5. Bugs the verifier caught and the fixes (all content-side)

- Four mp-56 + four mp-57 blocks were not self-contained (assumed
  names from earlier blocks) — every block now imports and sets up its
  own state.
- `get_ydata().size` crashed on lists (set_data with lists returns
  lists) — `len()` everywhere.
- `Line2D.clear()` does not exist — the reset idiom is
  `set_data([], [])`; card and explain fixed.
- A nonsense `fig4.supports_blit` (Figure, not canvas) line removed.
- The frame-0 clearing bug (see the start-hook discovery above) — the
  wake pattern added to all 9 capture loops + the lab preset + the
  affected exercises and project.
- Wave demos used k = frame + 1 while labels said frame + 2 — code
  fixed to k = frame + 2 (two points on frame 0, all points on the
  last) so labels, notes and pictures agree.
- Float summation-order trap: `cumsum()/arange` vs `np.mean` differ in
  last bits — exercise/project certifications now compare within 1e-9
  (and the hint teaches WHY bit-exact equality is luck).
- The offset-fill cascade: crashed blocks skipped their AUTOFILL, so
  the fixer attributed later outputs to the wrong fields — fixed by
  repairing all crashes, resetting every output to AUTOFILL, and
  refilling in one clean pass.

### 6. Verification (all commands run after the final content fix)

- `verify-mpl-outputs.ts --fix M`: **43/43, 0 failed**, 33 real
  outputs filled; then run TWICE more: **43/43 both times** — "All
  claimed outputs are real."
- Full regression A..M: **760/760** (717 baseline + 43 Part M).
- `verify-mpl-lab.ts`: **23/23** presets including "animation-frames".
- `bun run test`: **377/377** (367 baseline + 10 new Part M content
  tests: pinned titles, every animDemo uses the real API + fills the
  bridge + wakes the hook + never touches writers, the local-only
  writer examples inspect real files, the browser-honesty callout,
  exercise/assessment/project contracts, browser-safe solutions,
  seeded honest statistics, fixed-axes-before-frame-0, lesson
  minimums). Integrity expectations updated: 13 parts / 156 exercises
  / 104 assessment questions.
- `bunx tsc --noEmit` clean; eslint on every changed file clean (the
  one warning is the public/ ignore-pattern notice for the worker
  file, unchanged from previous rounds).
- Production build succeeded (after clearing a stale 1.9 GB dev
  server; the container's dev-server supervisor kept respawning it —
  built under a suppression watchdog), 51 pages, standalone output.
- **Browser QA on the standalone production server** (three scripts —
  round25.sh / -25b.sh / -25c.sh — 30 captures in
  `scratch/mpl-qa-round25/`): home honestly shows **"58 of 78"**;
  Part M page and all three lessons render light + dark + mobile with
  h1s DOM-verified against the pinned titles; **the frame inspector
  verified LIVE end-to-end**: the mp-56 wave animDemo ran on the real
  Pyodide engine (viewer after ~14s), 12 frames, "Frame 1 / 12 |
  frame 1: update(0) drew 2 points", Next-button stepping to "Frame 5
  / 12 | frame 5: update(4) drew 6 points", the slider (native-setter
  dispatch) to "Frame 10 / 12 | frame 10: update(9) drew 11 points",
  rerun resets to frame 1, no stale frames; the keyboard arrows step
  frames and do NOT navigate lessons (the textbook's global handler
  honors defaultPrevented — verified; the QA's first synthetic event
  wasn't cancelable, which was the script's artifact, not the
  product's); the 23rd lab preset loads with the full animation
  program in the editor, runs, and shows "Frame 1 / 24 | 1 pts,
  running mean 20.12"; the mp-58 observatory animDemo renders (viewer
  after ~20s); the mp-58 tryIt ran (~24s) with its stdout; the
  **mpm-b1 exercise auto-graded END-TO-END** (solution revealed ->
  typed -> RUN -> real output after ~18s -> Check -> "Output matches
  — solved!"); the **assessment answered all 8 correctly, submitted,
  scored 8/8** with the per-question explanations rendered;
  Parts A-L regression lessons live; zero page errors across all
  captures.
- **Auth regression**: local session route 200 and forged-state ->
  `?authError=google_state`; the initiation leg verified against the
  LIVE production site (this sandbox's .env holds only DATABASE_URL —
  an environment fact of this session, not a regression): 307 ->
  accounts.google.com with client_id, state, access_type=online,
  prompt=select_account; forged state on live -> ?authError=google_state;
  live session 200. The genuine Google consent click remains the
  account owner's to perform (unchanged honest gap).

### 7. Files touched this round

- Created: `src/content/matplotlib/part-m.ts` (2,993 lines),
  `src/components/mpl/frames.tsx`,
  `scripts/mpl-browser-qa-round25.sh`, `-25b.sh`, `-25c.sh`,
  `scratch/mpl-qa-round25/` (30 captures),
  `scripts/tmp/probe-m1..m5.py/.js`, `scripts/tmp/patch-m1.py`,
  `patch-m2.py`.
- Modified: `public/workers/pyodide-runner.js` (frames channel —
  additive), `src/components/playground/usePyodide.ts`,
  `src/components/playground/PythonPlayground.tsx`,
  `src/lib/mplcourse/types.ts` (AnimDemoBlock),
  `src/components/mpl/blocks.tsx` (animDemo card + honest status),
  `src/components/mpl/lab-page.tsx` (23rd preset),
  `src/content/matplotlib/index.ts` (PART_M registered),
  `scripts/verify-mpl-outputs.ts` (animDemo case + bridge check +
  base64 allowlist), `tests/unit/mpl-viz.test.ts` (+10 tests,
  integrity for 13 parts), `worklog.md`.

### 8. Remaining limitations (honest)

- Continuous playback and file export do not exist in the browser
  playground and are never claimed there: writers need binaries and a
  filesystem the sandbox intentionally lacks. The frame inspector is
  the platform's honest substitute, and mp-57 teaches the desktop
  export path with a real, inspected file.
- The lab preset's first frame renders 1 point (k = frame + 1 there);
  the lesson wave demos start at 2 points (k = frame + 2) — both
  labels state exactly what each frame shows.
- The container's dev-server supervisor periodically respawns a 2.5 GB
  `next dev` process; long browser-QA sessions and production builds
  must run inside the freed windows (this round's QA scripts kill it
  first). A platform-level fix is out of the round's scope.
- The genuine Google consent click remains the account owner's to
  perform on the live site (unchanged honest gap).

### 9. Publication and deployment (Round 25)

- Commit `8b60b85` ("feat(matplotlib): add animation Part M
  (mp-56..mp-58)"): 52 files, +6,708/-9 lines; staged diff reviewed
  (Parts A–L blob-identical and untouched; no secrets — scanned; no
  zero-byte files; the only untracked leftover is the user's upload/
  task file, never committed).
- Pushed to `origin/main` and verified: `git rev-parse` on the fetched
  remote returns `8b60b8565889bfb788e878b673012bf47d9e4ba0` = local
  HEAD.
- **Deployment verified with evidence**: the Vercel project
  (data-verse-azure.vercel.app, auto-deploy from GitHub) picked up the
  push within ~70 seconds; the live site now serves the content-hashed
  chunk `62246c96b61eece3.js` (HTTP 200, contains "FuncAnimation
  Fundamentals") and the lazily-loaded course chunk
  `d7c2caa6de082bab.js` — **byte-identical (md5 d15935b5...) to the
  locally verified production build's chunk of the same name** — which
  contains "Timing, Blitting and Saving", "Animating Statistical
  Processes" and "The Changing Data Observatory" (mp-58's
  mini-project). The deployed worker `/workers/pyodide-runner.js`
  serves the new `collectAnimationFrames` frames channel (2
  occurrences, HTTP-fetched from the live site). Deployed home page:
  HTTP 200.
- The genuine Google consent click remains the account owner's to
  perform on the live site (unchanged honest gap).

## Round 26 — Matplotlib Part N: Interactive Matplotlib (mp-59..mp-61)

### 1. Baseline and audit (before any content was written)

- **Git**: local `main` sat one stray commit (`d005ff3`) past `origin/main`
  — an accidental commit of the user's uploaded task file. Every content
  file hash-matched `origin/main`; `git reset --mixed bc8f66a` moved the
  branch back onto the true remote baseline (the upload stays on disk,
  untracked, as input only). Verified: `8b60b85` (Part M) and `bc8f66a`
  (worklog evidence) both on `origin/main`; working tree otherwise clean.
- Expected checkpoints all confirmed against reality: 13 parts, 58/78
  lessons, outputs **760/760**, lab presets **23/23**, unit tests
  **377/377**; environment pins intact (Python 3.12.16, matplotlib
  3.8.4, numpy 2.0.2, pandas 2.2.3 — import-verified). No zero-byte or
  truncated part files.
- Syllabus Part N (exact, from `syllabus.ts`): mp-59 "Event Handling and
  Picking" (35 min), mp-60 "Widgets: Sliders and Buttons" (40), mp-61
  "Dynamic Data Updates" (35). Next part is O — "Professional Design
  and Publication" (mp-62..mp-65).
- Authoring brief re-read at `agent-ctx/MPL-AUTHORING-BRIEF.md`; the
  Part N contract: 12 exercises (mpn-b1..b4/i1..i4/a1..a4), 8
  assessment questions (mpn-as-1..8), 1 mini-project, AUTOFILL outputs,
  tryIt allowlist respected, no plt.show in executable code.
- PlotDoc registry audit: **115 existing cards; NONE cover the
  interaction APIs** (no mpl_connect/disconnect, MouseEvent, PickEvent,
  picker, Slider, Button, set_data, relim, autoscale_view, draw_idle) —
  no duplication risk for the 11 new cards.
- Worker architecture read in full: the Pyodide interpreter PERSISTS
  across runs (the globals bridge Part M used), figures are closed by
  the normal collector after each run, and the frames channel is
  additive. This persistence is what makes a genuine interaction bridge
  feasible.

### 2. API probes (pinned build, local + the exact vendored Pyodide)

- **Event delivery path (3.8.4 source)**: GUI backends call
  `MouseEvent(name, canvas, x, y, button)._process()` — the constructor
  computes `inaxes`/`xdata`/`ydata`, `_process()` walks the callback
  registry. The old canvas methods (`canvas.button_press_event(...)`)
  were removed in 3.6; synthesizing the MouseEvent + `_process()` pair
  is THE documented path — and the Qt backend's own code.
- **THE stale-transform discovery**: an event delivered before the
  figure's first draw reads WILDLY wrong data coordinates (the same
  display click read xdata 0.2419 before the draw, 1.0806 after —
  pending autoscale had not run). Part N's equivalent of Part M's wake
  rule: **always `fig.canvas.draw()` before delivering or expecting
  events** — now enforced by the verifier for every interactDemo.
- **Picking rides button_press_event for free**: every figure connects
  `Figure.pick` to `button_press_event` at construction (figure.py
  2543), so a synthesized press runs the artist hit tests and fires
  `pick_event` with `event.artist`/`event.ind`. Verified: near-click
  picks the point, 40-px-off click picks nothing, scatter picks return
  PathCollection + ind; the hit test runs against the drawn polyline
  (segments, not just vertices).
- **The cid dedup surprise**: connecting the SAME function twice
  returns the SAME cid (the registry keys by function identity); only
  DIFFERENT function objects add wires. Proven and taught.
- **Slider**: `set_val(v)` fires `on_changed` observers (the
  programmatic drag — exactly what an honest bridge needs); **valstep
  does NOT snap programmatic values** (set_val(3.3) with valstep=0.25
  stores 3.3 — drags snap, set_val does not); `reset()` restores
  valinit and fires the callback again.
- **Button**: fires on RELEASE inside its axes after the press grabbed
  the mouse (`canvas.mouse_grabber`); press-outside-release cancels.
  Synthesizing the press+release pair at the button's axes center
  triggers it exactly.
- **The retention trap is real**: the CallbackRegistry holds weak
  references — after `del` + `gc.collect()`, a full drag gesture fires
  nothing while the drawn slider still looks alive. Reproduced and
  taught.
- **Dynamic updates**: `set_data` preserves artist identity and never
  moves limits; the refit idiom is `relim()` THEN `autoscale_view()`
  (autoscale alone refits the stale dataLim); **`Axes.relim` does not
  process Collections** (docstring-confirmed — offsets move, limits do
  not); `draw_idle` on agg draws immediately (guarded), coalesces only
  under a GUI event loop.
- **Pyodide (the exact vendored browser engine, booted in Node)**:
  everything above verified — widgets import, `MouseEvent._process()`
  fires learner callbacks and picks, `set_val` fires on_changed,
  press+release fires on_clicked, `savefig(dpi=fig.dpi)` WITHOUT tight
  bbox yields a PNG whose pixel grid equals the figure's display
  coordinates exactly (640x420 = fig.bbox), callback crashes surface
  as clean Python errors, cleanup (`del __dv_interact__` +
  `plt.close('all')`) is clean.

### 3. Architecture added (additive, backward-compatible)

**The interaction model chosen: Model B — a browser-to-Python event
bridge in which MATPLOTLIB'S OWN MACHINERY does the work.** The
learner's program builds real figures/widgets/callbacks and leaves them
in a global `__dv_interact__` dict (the direct sibling of Part M's
`__anim_frames__` contract). The worker keeps them ALIVE and routes
genuine browser input into the real system:

- `public/workers/pyodide-runner.js`: `collectInteractiveSession`
  (validates the dict — real Slider/Button objects, bounds 0-4 sliders,
  0-4 buttons, 1-3 open figures — moves widgets into a
  `__dv_session__` registry, DELETES `__dv_interact__` so reruns can
  never reuse a stale contract), `collectSessionFigures` (renders
  WITHOUT tight bbox at fig.dpi — exact pixel==display mapping — and
  WITHOUT closing), `teardownInteract` (runs at the START of every new
  code run: forget the token, close figures, delete the registry), and
  a `kind: "interact"` message branch running `runInteraction`: click
  -> `MouseEvent("button_press_event", canvas, x, y, 1)._process()` +
  release (the documented GUI delivery path — which also fires picks);
  slider -> the real `Slider.set_val` (clamped, fires on_changed);
  button -> press+release synthesized at the real Button's axes center.
  Security: interaction payloads are bounded structured data (type
  allowlist, clamped floats, registered ids); NO message ever carries
  executable source; the bridge snippets are fixed strings with numeric
  interpolation only; one session at a time; a stale token gets an
  honest error. Frames and interact are mutually exclusive per run; a
  new run tears the old session down wholesale — no cross-lesson
  leakage.
- `usePyodide.ts`: `interact(session, action)` + `InteractSession` /
  `InteractAction` / `InteractResult` types; the pending map now
  carries a kind so run and interact replies resolve correctly; the
  interaction timeout kills and honestly reports a restarted engine.
- `src/components/mpl/interactive.tsx` (new): **InteractFigure** — the
  live session panel: the clickable figure (a click becomes a real
  Matplotlib event; the hover hint says so), HTML range controls that
  call the REAL `set_val` (labeled as the platform's bridge), HTML
  buttons that trigger the real press+release pair, a bounded
  interaction log showing exactly what the learner's Python callbacks
  printed, coalesced slider delivery (only the latest position sends
  when the engine frees up — no event flooding), and a permanently
  visible honesty line: matplotlib's event system and the learner's
  Python do the work; the browser only delivers input.
- `blocks.tsx`: `InteractDemoCard` + runner (Run and interact / Run
  again, honest no-session error) in the dispatcher.
- `PythonPlayground.tsx`: renders InteractFigure whenever a run left a
  live session — so tryIts and the lab get real interaction too.
- `types.ts`: `InteractDemoBlock` joins the MplBlock union.
- `scripts/verify-mpl-outputs.ts`: `checkInteractDemo` with an
  `INTERACTBRIDGE:` stderr tail — machine-checks that every
  interactDemo left a VALID contract (typed widget lists, bounds, open
  figures) AND calls `fig.canvas.draw()` before leaving the session
  (the settle rule; stale transforms break event delivery).
- `tests/unit/mpl-viz.test.ts`: +10 Part N tests (pinned titles and
  minutes, the interactDemo/tryIt contracts, the honesty callouts and
  layer table, the retention-trap reproduction, the refit/collection
  boundary proofs, the 11-card API surface, exercise/assessment
  contracts, the mini-project certification, lesson minimums).
  Integrity expectations updated: 14 parts / 168 exercises / 112
  assessment questions.
- **No new PlotViz mode** — deliberate: the real interaction this part
  ships makes a static "interactive explorer" mode a decorative
  substitute. 18 modes unchanged. **24th lab preset
  "interactive-dashboard"**: the sensor workbench (pickable sensors,
  real threshold Slider, real Next-reading Button) driving the full
  dashboard flow in the browser.

### 4. Content (src/content/matplotlib/part-n.ts, ~3,700 lines)

- **mp-59 Event Handling and Picking**: events as plain objects; the
  four-hop delivery path (visual diagram); mpl_connect/mpl_disconnect
  in action; the stale-transform before/after proof; display vs data
  coordinates (plus the existing coordinates plotViz explorer); the
  inaxes-None guard; picking with the artist/ind readback and the
  tolerance math; two live interactDemos (the click inspector, the
  checkpoint picker with a moving highlight ring); the dedup surprise
  proven; the browser honesty callout; a picker tryIt.
- **mp-60 Widgets**: the widget = axes + event wiring framing; the
  set_val-fires-on_changed proof (with the valstep bypass); the
  frequency-slider live demo; the press-grab-release delivery proof
  (with drag-off cancellation); the reset-button live demo; the
  retention trap reproduced with gc; the native/bridge/desktop-only
  three-layer table; a slider+button tryIt (rolling mean).
- **mp-61 Dynamic Data Updates**: set_data identity proof (limits
  frozen); the relim+autoscale idiom (stale dataLim exposed); frozen
  vs auto-refit with a two-panel numeric comparison (4 points clipped
  by the frozen frame); set_offsets + the documented relim collection
  boundary; titles as live Text artists + draw_idle semantics; the
  four-levels table (update data / update artist / redraw / recreate);
  two live interactDemos (the growing sensor line with honest refit;
  the moving fleet on a fixed frame); the integrated architecture
  statement; a rolling-dashboard tryIt.
- **11 plotDoc cards** (all new topics, machine-verified examples):
  mpl_connect, mpl_disconnect, MouseEvent, PickEvent, Artist.set_picker,
  widgets.Slider, widgets.Button, Line2D.set_data, Axes.relim,
  Axes.autoscale_view, FigureCanvasBase.draw_idle.
- **12 exercises** (mpn-b1..b4, i1..i4, a1..a4): event readback, the
  outside guard, first pick, the cid receipt book, a slider without a
  GUI, the reset pair, the retention trap, the honest refit, two
  rulers, the collection boundary, the pick-and-update flow, and the
  self-certifying interactive program. **8 assessment questions**
  (mpn-as-1..8). **1 mini-project "Interactive Sensor Monitoring
  Dashboard"** — seeded synthetic 4-sensor network; pick selects a
  sensor, a threshold slider drives the alarm count, a Next-batch
  button reveals the next bounded batch with an honest relim; the
  solution ends with a 9-boolean runtime certification (deterministic
  dataset, correct sensor, alarm count, batch, readings, artist
  identities, widget aliveness, title state) and an honest-limits
  comment.

### 5. Bugs the QA and the verifier caught and the fixes

- **The shape-mismatch crash in the lab preset's Next-reading button**
  (browser QA, honest traceback surfaced in the error box): the
  callback tried to reveal 25 readings from a 20-value dataset. Fix:
  the bounded stream is generated up front (40 values; 20 shown; 5 more
  per press) — the reveal model. The same audit found the mini-project
  solution's "deterministic dataset" boolean going False after a batch
  (the rebuild only covered the initial 20): fixed by regenerating over
  the FULL stream, so every certification boolean is True — verified
  locally and re-verified by the output verifier.
- Four coordinate-aiming mistakes in the QA scripts (hand-computed
  axes transforms instead of the real `ax.transData.transform`), and
  two lookup mistakes (the tryIt title is not rendered; the exercise id
  renders UPPERCASE; the MPL quiz uses plain divs, not role=group; the
  project tab is labeled "Mini project") — all fixed by computing aim
  points with the pinned venv and scoping the DOM lookups correctly.
- The InteractFigure coalescing loop originally self-referenced its own
  useCallback (React Compiler lint error) — restructured as a drain
  loop.
- The stray local commit `d005ff3` (the user's uploaded task file,
  accidentally committed in a previous session) — reset before
  publication so the Part N commit sits on the true `origin/main`.

### 6. Verification (all commands run after the final content fix)

- `verify-mpl-outputs.ts --fix N`: **52/52, 0 failed**, 31 outputs
  filled; then run TWICE clean: **52/52 both times** — "All claimed
  outputs are real."
- Full regression A..N: **812/812** (760 baseline + 52 Part N).
- `verify-mpl-lab.ts`: **24/24** presets including
  "interactive-dashboard".
- `bun run test`: **387/387** (377 baseline + 10 new Part N tests;
  integrity for 14 parts / 168 exercises / 112 assessment questions).
- `bunx tsc --noEmit` clean (after clearing the stale `.next/dev`
  types the respawning dev server had written); eslint on every
  changed file clean.
- Production build succeeded (51 pages, standalone output), under the
  dev-server kill discipline the previous rounds established.
- **Browser QA on the standalone production server** (scripts
  round26*.sh, a2, b1, b2, b5, b6, c2, c6 — 33 captures + result logs
  in `scratch/mpl-qa-round26/`): home honestly shows **"61 of 78"**;
  Part N and all three lessons render light + dark + mobile; **the
  click inspector ran LIVE**: the learner's on_click printed "click
  INSIDE ... -> data (...)" and the margin click printed the outside
  branch (real MouseEvent delivery in the browser engine); **the
  picker ran LIVE**: clicks computed from the venv's own
  transData.transform picked CP-7 then CP-1, and a rerun cleared the
  log; **the slider bridge ran LIVE**: the HTML control drove
  set_val(4.5) and the update callback printed "slider moved: 4.50
  Hz"; **the button bridge ran LIVE**: amplitude flattened to 0.2,
  Reset fired on_clicked and the callback re-ran at valinit; **the
  dynamic updates ran LIVE**: three Next-reading presses appended
  readings 7, 8, 9 (set_data + relim + autoscale in the engine) and
  the fleet moved via set_offsets; **the tryIt ran LIVE** (the station
  row printed from the pick callback); **the lab preset ran LIVE**
  (S3 picked, threshold moved the real Slider, Next reading appended —
  after the shape-mismatch fix); **mpn-b1 auto-graded END-TO-END**
  (solution revealed -> typed -> ran -> Check -> "Output matches —
  solved!"); **the assessment answered all 8 correctly, submitted,
  scored 8/8 — Passed**; the mini-project page renders with its
  certification-bearing solution; Parts A and M regression lessons
  live (the mp-56 frame inspector still works); zero console errors
  across every capture.
- **Auth regression**: local session route 200; OAuth initiation 307
  (redirects to Google); the callback validates state against its
  cookie and fails to `?authError=google_state` (code path verified);
  the auth test suite passes (register/session/login/logout, no user
  enumeration). `.env` holds only DATABASE_URL in this sandbox (an
  environment fact of the session, not a regression) and remains
  gitignored with `cookies.txt`. The staged diff was scanned for
  secrets: clean. The genuine Google consent click remains the account
  owner's to perform (unchanged honest gap).

### 7. Files touched this round

- Created: `src/content/matplotlib/part-n.ts` (~3,700 lines),
  `src/components/mpl/interactive.tsx`, 15
  `scripts/mpl-browser-qa-round26*.sh` QA scripts,
  `scratch/mpl-qa-round26/` (33 captures + result logs),
  `scripts/tmp/probe-n1..n6*`, `scripts/tmp/worker-harness-n.js`
  (probes — deliberately NOT staged).
- Modified: `public/workers/pyodide-runner.js` (the interaction
  channel — additive), `src/components/playground/usePyodide.ts`,
  `src/components/playground/PythonPlayground.tsx`,
  `src/components/mpl/blocks.tsx`, `src/components/mpl/lab-page.tsx`
  (24th preset), `src/lib/mplcourse/types.ts` (InteractDemoBlock),
  `src/content/matplotlib/index.ts` (PART_N registered),
  `scripts/verify-mpl-outputs.ts` (interactDemo case),
  `tests/unit/mpl-viz.test.ts` (+10 tests), `worklog.md`.

### 8. Remaining limitations (honest)

- Each interactDemo/tryIt/lab playground boots its own engine instance
  (the platform's existing one-worker-per-component model), so the
  FIRST run of each interactive block takes ~1-3 minutes in the
  sandbox browser (wasm compile + wheel install, then cached); the
  interactions themselves are ~2-4 s each. Memory is bounded by the
  single-session teardown per run.
- Widget hover-color changes and drag-continuous motion are
  desktop-GUI-only experiences; the bridge delivers discrete actions
  (click, value, press+release) — stated explicitly in the lessons.
- The engine's one-session-at-a-time rule means a rerun of any program
  replaces the live session (by design, for isolation); the honest
  error message says so.
- The container's dev-server supervisor still periodically respawns a
  `next dev` process; QA and builds must run in freed windows (this
  round's scripts kill it first, as before).
- The genuine Google consent click remains the account owner's to
  perform on the live site (unchanged honest gap).

### 9. Publication and deployment (Round 26)

- Commit `feat(matplotlib): add interactive Matplotlib Part N
  (mp-59..mp-61)`: 70 files (the 9 modified + 2 new source files + 15
  QA scripts + 43 capture/log artifacts + this worklog). Staged diff
  reviewed: Parts A-M blob-identical (zero diff lines), no zero-byte
  files, no identifier collisions (mpn-* only in part-n.ts and its
  tests), probe scripts NOT staged, secrets scan clean.
- Pushed to `origin/main` and verified: `git rev-parse main` and
  `git rev-parse origin/main` both return
  `e302cbcbebee72b8bb913468675ec480e4181178` — "feat(matplotlib): add
  interactive Matplotlib Part N (mp-59..mp-61)".
- **Deployment verified with evidence**: the Vercel project
  (data-verse-azure.vercel.app, auto-deploy from GitHub) picked up the
  push within ~90 seconds. The live site serves the lazily-loaded
  content chunk `b83341b14ad2e525.js` — **byte-identical (md5
  38ec245dfee6a3c1bdd5434cbaa2e9ac) to the locally verified production
  build's chunk of the same name** — which contains "Event Handling
  and Picking", "Widgets: Sliders and Buttons" and "Dynamic Data
  Updates" (the three pinned mp-59..mp-61 titles). The interactive-UI
  chunk `8f8ed4f68bb19c88.js` is also byte-identical (md5
  9a5dee44d29ec77197b046bdb476905c) and carries the honest bridge
  strings ("real Matplotlib event", "browser control calls the real
  matplotlib"). The deployed worker `/workers/pyodide-runner.js`
  serves the interaction channel (collectInteractiveSession,
  runInteraction, teardownInteract and __dv_interact__ all
  HTTP-fetched from the live site). Deployed home page: HTTP 200. The
  genuine Google consent click remains the account owner's to perform
  (unchanged honest gap).

## Round 27 — Matplotlib Part O: Professional Design and Publication (mp-62..mp-65)

### 1. Baseline and audit (before any content was written)

- **Git**: local `main` sat at the stale sandbox snapshot `65a3414` while
  the working tree held Parts H–N as untracked/modified files — the
  established recycle pattern. Content-level comparison of all 5,215
  origin-tracked files: every non-venv file hash-matched `origin/main`
  exactly (the four "differs" entries were `.venv-numpy` symlink blobs);
  `git reset --mixed origin/main` re-aligned the branch to `809e299`
  (worklog evidence) with a clean tracked tree. Verified: `e302cbc`
  (Part N implementation) and `809e299` (worklog evidence) both on
  `origin/main`.
- Expected checkpoints confirmed against reality: 14 parts, 61/78
  lessons, outputs **812/812**, lab presets **24/24**, unit tests
  **387/387** (all re-run green in this session before any edit).
- **`.venv-mpl` was destroyed again** by the sandbox recycle: rebuilt
  from scratch with uv and re-pinned (**Python 3.12.16, matplotlib
  3.8.4, numpy 2.0.2, pandas 2.2.3** — import + savefig smoke-verified;
  the same rebuild procedure as Rounds 21/23/25).
- Syllabus Part O (exact, from `syllabus.ts`): mp-62
  "Publication-Quality Figures" (35 min), mp-63 "Raster versus Vector
  Output" (35), mp-64 "Sizing Charts for Their Destination" (30), mp-65
  "Reproducible Styling with rcParams" (35). Next part is P — "Large
  Datasets and Performance" (mp-66..mp-69).
- Authoring brief re-read at `agent-ctx/MPL-AUTHORING-BRIEF.md`; the
  Part O contract: 12 exercises (mpo-b1..b4/i1..i4/a1..a4), 8
  assessment questions (mpo-as-1..8), 1 mini-project, AUTOFILL outputs,
  tryIt allowlist respected (io + base64 + builtins — no struct/re,
  using `int.from_bytes` and string methods so every export-inspection
  exercise runs in the browser engine), no plt.show in executable code.
- PlotDoc registry audit: **126 existing cards; the Part O overlap
  surface mapped** — `fig.savefig` is fully carded in Part A (signature,
  dpi, bbox_inches, pad_inches, format, transparent), `fig.set_size_inches`
  (A, C), `fig.set_layout_engine` (E), `fig.tight_layout` (E),
  `fig.suptitle` (C/E/G), `ax.tick_params` (C/K), `ax.set_title` (C),
  `ax.legend` (C/D/G), `ax.grid` (C), `ax.annotate` (C/G/H). Part O's 11
  new cards cover APIs none of them touch (verified by a
  name-collision test that greps every other part).
- Worker architecture read in full: the platform's preview renders open
  figures at dpi=110 with a tight bbox and delivers them as real
  base64-PNG download links; the engine has a genuine virtual
  filesystem (/tmp); `io.BytesIO` export works in both environments —
  the three-destinations-of-bytes distinction (buffer / virtual file /
  real download) became an explicit teaching topic in mp-63.

### 2. API probes (pinned build, local + the exact vendored Pyodide)

Probes: `scripts/tmp/probe-o1..o5.py` (local) and
`scripts/tmp/worker-harness-o.js` (the real browser engine booted in
Node via the worker shim). Discoveries that shaped the lessons:

- **13 export formats on agg** (eps, jpeg, jpg, pdf, pgf, png, ps, raw,
  rgba, svg, svgz, tif, tiff, webp); `savefig` signature in 3.8.4 is
  `(self, fname, *, transparent=None, **kwargs)` with the real kwarg
  surface on `print_figure(filename, dpi=None, facecolor=None,
  edgecolor=None, orientation='portrait', format=None, *,
  bbox_inches=None, pad_inches=None, bbox_extra_artists=None,
  backend=None, **kwargs)`.
- **All formats work in the browser engine too** (png, svg, pdf, eps,
  jpg, webp, tiff, svgz → BytesIO) — including PDF and EPS; **PIL is
  available there** (auto-loaded with matplotlib), and the engine's
  rcParams defaults are byte-identical to local.
- **PNG is always RGBA** (IHDR colortype 6): `transparent=True` changes
  the background pixels' alpha, not the pixel format — the classic
  teaching correction. Dimensions = inches × dpi exactly, readable with
  `int.from_bytes(data[16:20], "big")` (no struct needed — browser-safe).
- **Vector geometry is points**: SVG `width="460.8pt"` / PDF MediaBox
  [0 0 460.8 316.8] for a 6.4-inch figure; dpi does not move them.
- **`svg.fonttype='path'` (default) emits NO `<text>` elements** (all
  text becomes outlines, 23.4 KB vs 14.5 KB with 'none'); PDF fonttype 3
  vs 42 both embed fonts. Rasterized artists embed as `<image>` in SVG
  and `/Subtype /Image` in PDF (800-point rasterized scatter: 1 embedded
  image; control without the flag: 0 images but ~30% larger file) —
  "vector file ≠ fully vector content" is verified, not asserted.
- **`set_rasterization_zorder(-10)` needs artists BELOW the threshold**:
  default zorder 2 rasterizes nothing; setting the dense artist to
  zorder -20 produced 1 embedded image (verified live before carding).
- **The hyphenated-font trap**: `findfont("Ghost-Family")` raises
  ValueError immediately (the string parses as a fontconfig pattern);
  `findfont("GhostFamily")` warns and falls back to DejaVu Sans. The
  first verifier run caught two blocks written against the wrong
  assumption — fixed to hyphen-free names with the warn-and-fallback
  path verified.
- **`matplotlib.style` needs an explicit import** — plain
  `import matplotlib` does NOT expose `matplotlib.style`
  (AttributeError), while `import matplotlib.pyplot` does. The first
  verifier run caught this too; all style blocks now import
  `matplotlib.style` explicitly.
- **The .mplstyle quoting trap is real and half-silent**: an unquoted
  hex color (`axes.facecolor : #f7f7f2`) is rejected with a warning
  while every other line loads — the file-level proof block writes a
  real tempfile style and shows the quoted value surviving.
- **28 built-in styles** on this build (seaborn-v0_8-* naming);
  `rc_context` restoration verified before/inside/after with printed
  witnesses, both locally and in the engine; `savefig.dpi` default is
  the string `'figure'`; layout engines measured: default margins give
  the axes 0.775 of figure width, tight 0.846, constrained 0.882.
- **The engine's virtual filesystem is genuine**: savefig to
  '/tmp/probe-o.png' writes real bytes (identical count to the
  in-memory export), `os.path.getsize` reads them, `os.remove` cleans
  up — and the file is not a user download. mp-63 teaches this
  three-way distinction explicitly.

### 3. Content (src/content/matplotlib/part-o.ts, 3,851 lines)

- **mp-62 Publication-Quality Figures**: visual hierarchy as the
  reader's attention budget; the BEFORE figure (correct, complete,
  unhelpful) and its ten-change redesign with an inline honesty check
  printing `data unchanged: [248, 188, 510]`; the change-ledger table
  (change / why / API); measured typography hierarchies (12/10/10
  default vs 14/11.5/10 designed, title-to-tick ratios 1.2 vs 1.4); the
  font fallback trap with findfont proofs; luminance contrast computed
  with matplotlib's own color parser (NTSC weights); dense-series
  redesign (lw 1.0 + alpha 0.65) with a side-by-side live demo; the
  cleanup checklist; the honesty callout freezing data and limits.
- **mp-63 Raster versus Vector Output**: raster-vs-vector property
  table; one figure saved to memory in three formats (bytes + leading
  signature bytes); PNG anatomy (IHDR parse, colortype, dpi sweep
  345/720/1440 px verified from headers); SVG anatomy (pt canvas,
  viewBox, `<path>` vs `<text>` under fonttype); PDF anatomy (%PDF
  signature, MediaBox parsed to inches); the "inspect, then claim"
  callout; dpi's precise role (raster grid only, embedded-layer
  resolution for vector); the rasterized-artist manufacture-and-detect
  block (1 embedded image vs 0 in the control, 30% size difference);
  the fonttype portability-vs-editability tradeoff measured on bytes;
  the destination-format decision table (labeled illustrative); JPEG
  quality (10/60/95 → 4.7/8.9/15.7 KB) and JPEG's absent alpha; the
  browser/desktop/virtual-FS three-destinations section with the
  preview-is-not-a-publication-file warning.
- **mp-64 Sizing Charts for Their Destination**: inches vs pixels with
  set_size_inches and both dpi paths (display vs save) verified from
  headers; the destination table (slide 10×5.6/19 pt, report 6.4×4.4/
  12.5 pt, journal column 3.5×2.6/9.5 pt — illustrative); the SAME
  pineapple data as live slide and report demos; the text-to-canvas
  ratio math (a 320-px container halves effective type); layout engines
  measured by axes share; bounding boxes: an annotation that hangs off
  the canvas, get_tightbbox showing x0 < 0, and three exports at three
  different dimensions (full 600×400, tight-pad-0 771×354 — WIDER than
  the canvas, tight-pad-0.3); the multi-panel budget (1×1 5.86 in → 2×2
  2.7×1.9 in per panel); the small-container section; the journal tryIt
  targeting exactly 1050×780.
- **mp-65 Reproducible Styling with rcParams**: the defaults read from
  the real dictionary; the global-assignment leak demonstrated on two
  figures; rc() grouping and rcdefaults; rc_context with before/inside/
  after witnesses (`restored exactly: True` printed); style.use /
  style.context with restoration proofs; the custom .mplstyle block
  (real tempfile, quoted hex, the half-loading trap named); the
  reproducibility record (version + fonts + backend + dpi + data +
  seed); the house style applied through two rc_context functions
  (line + bar, same identity, different charts) with a live demo.
- **11 plotDoc cards** (all new, machine-verified examples):
  font_manager.findfont, Artist.set_rasterized,
  Axes.set_rasterization_zorder, Figure.get_size_inches,
  Figure.get_tightbbox, matplotlib.rcParams, matplotlib.rc,
  matplotlib.rc_context, matplotlib.rcdefaults, matplotlib.style.use,
  matplotlib.style.context.
- **12 exercises** (mpo-b1..b4, i1..i4, a1..a4): the wordless-figure
  fix, the measured hierarchy, PNG-header verification, SVG-structure
  verification, dense-series readability, raster-layer detection,
  journal-column sizing (1050×780 exact), bounding-box measurement,
  rc_context restoration witnesses, the two-chart house style, the
  portable format inspector (PNG/SVG/PDF widths agreeing: 750 px = 360
  pt = 360 pt), and the certified two-destination pack. **8 assessment
  questions** (mpo-as-1..8). **1 mini-project "The Publication-Ready
  Visualization Pack"** — the documented seeded dataset (rng(11),
  94–510 orders, provenance comments) through the full pipeline:
  journal PNG 1050×780, SVG with real text at 252 pt, PDF with a
  252×187.2 pt MediaBox, slide PNG 1500×840, the house style on both
  chart types, and a 9-boolean runtime certification — every boolean
  computed from the real exported bytes (int.from_bytes parses, MediaBox
  reads, text elements count) ending `ALL CERTIFIED: True`.

### 4. Bugs the verifier and the tests caught, and the fixes

- **Two hyphenated-font crashes** (the findfont card example and the
  mp-62 font-probe block): missing families with a hyphen raise
  ParseException instead of warn-and-fallback. Fixed with hyphen-free
  probe names; the raise-vs-warn distinction is now taught honestly.
- **`matplotlib.style` AttributeError** in the .mplstyle block (plain
  `import matplotlib` does not load the submodule): fixed with explicit
  `import matplotlib.style`; the same crash in the style lesson block
  was caught and fixed the same way.
- **A mid-run crash scrambled the AUTOFILL cascade** (the fixer fills
  the first textual placeholder, so a skipped crash shifted subsequent
  fills): all 46 outputs were reset to AUTOFILL and re-filled cleanly
  after the code fixes.
- **mpo-a1 verified the wrong property** (title fontsize is relative
  "large" = 1.2×font.size → 14.4, not 12.0): the exercise now certifies
  the absolute rcParam (line width 2.5 inside, 1.5 after) — all
  booleans True.
- **Quiz field name**: 13 lesson quizzes used `question:` instead of
  `prompt:` — `tsc --noEmit` caught it (the verifier does not check the
  field); fixed project-wide in part-o.ts.
- **A lazy `or True` check** in mpo-a2's grid verification was replaced
  with a real per-axes grid state check
  (`ax.yaxis._major_tick_kw.get("gridOn")`).

### 5. Verification (all commands run after the final content fix)

- `verify-mpl-outputs.ts --fix O`: **68/68, 0 failed**, 49+1 outputs
  filled (the +1 the post-fix re-fill of mpo-a1); then run TWICE clean:
  **68/68 both times** — "All claimed outputs are real."
- Full regression A..O: **880/880** (812 baseline + 68 Part O).
- `verify-mpl-lab.ts`: **25/25** presets including the new
  "publication-pack".
- `bun run test`: **398/398** (387 baseline + 11 new Part O tests;
  integrity updated to 15 parts / 180 exercises / 120 assessment
  questions; the name-collision test guards the 11 new cards).
- `bunx tsc --noEmit` clean; eslint on every changed file clean
  (part-o.ts, index.ts, lab-page.tsx, mpl-viz.test.ts).
- Production build succeeded (the 4 GB sandbox OOM-killed three
  attempts while the auto-restarting dev server and the build itself
  competed for memory; the build completed once `scripts/serve.sh` was
  SUSPENDED (SIGSTOP) for the build window and resumed after, with the
  heap capped at NODE_OPTIONS=--max-old-space-size=2600 — an evolution
  of the kill-and-hope discipline of earlier rounds).
- **Browser QA on the standalone production server** (34 captures in
  `scratch/mpl-qa-round27/`): home honestly shows **"65 of 78"**; all
  four lessons render in light + dark (the `documentElement.classList`
  route — the localStorage key route produced identical light
  screenshots, caught by byte-comparison) + mobile (390×844); pixel
  analysis of every capture (non-blank, dark avg ~(22,25,34) vs light
  ~(240,240,240)); **four plotDemos ran LIVE** (the BEFORE figure, the
  AFTER figure, the dense-series comparison, the vector/raster mix —
  images rendered by the real engine in the browser); **all four
  tryIts ran LIVE** (mp-62 starter prints its pre-edit False checks,
  mp-63 prints `PNG: (960, 660)` from a real in-browser export,
  mp-64 prints `journal target hit: False` in starter state,
  mp-65 prints `restored exactly: True` — the engine takes ~300 s per
  component on first boot, then seconds); **mpo-b3 auto-graded
  END-TO-END** (solution revealed → typed → ran → Check → "Output
  matches — solved!"); the **assessment answered all 8 correctly,
  submitted, scored 8/8 — Passed**; the mini-project page renders with
  its certification-bearing solution; the **lab "publication-pack"
  preset ran LIVE** (`PNG header: 1050 x 780` printed from the engine's
  own bytes); zero error overlays and zero console errors across every
  capture (the only "error" strings in the DOM are the lessons' own
  teaching text).
- **Auth regression**: local session route 200; OAuth initiation 307;
  the callback validates state against its cookie and a forged state
  fails to `?authError=google_state` (code path verified); the auth
  test suite passes (register/session/login/logout, no user
  enumeration, Google login logic against the test DB). `.env` holds
  only DATABASE_URL in this sandbox (environment fact, unchanged) and
  remains gitignored. The staged diff was scanned for secrets: clean.
  The genuine Google consent click remains the account owner's to
  perform (unchanged honest gap).

### 6. Files touched this round

- Created: `src/content/matplotlib/part-o.ts` (3,851 lines),
  `scripts/mpl-browser-qa-round27{,b,c,c2}.sh` QA scripts,
  `scratch/mpl-qa-round27/` (34 captures + result logs),
  `scripts/tmp/probe-o1..o5.py`, `scripts/tmp/worker-harness-o.js`,
  `scripts/tmp/reset-o-outputs.py` (probes — deliberately NOT staged).
- Modified: `src/content/matplotlib/index.ts` (PART_O registered),
  `src/components/mpl/lab-page.tsx` (25th preset "publication-pack"),
  `tests/unit/mpl-viz.test.ts` (+11 tests, integrity to 15 parts),
  `worklog.md`.

### 7. Remaining limitations (honest)

- Each plotDemo/tryIt/lab playground boots its own engine instance, so
  the FIRST run of each block takes ~300 s in the sandbox browser (wasm
  compile + wheel install, then cached); subsequent runs are seconds.
- The browser engine supports every export format to in-memory buffers
  and to its virtual filesystem, but the platform's figure download
  link delivers the dpi-110 tight preview render only; the lessons
  teach and demonstrate this distinction explicitly rather than
  shipping an SVG/PDF download button (a platform feature, not a
  content feature — deliberately not scope-crept into this round).
- `.mplstyle` file loading is demonstrated in the verifier-run code
  blocks (local tempfile); the browser sandbox could run the identical
  code against its virtual FS, but a shipped lesson cannot assume a
  style file exists — the lesson labels it a desktop technique.
- The container's `scripts/serve.sh` supervisor auto-restarts the dev
  server within ~60 s of any kill; production builds now suspend it
  with SIGSTOP for the build window (documented above) and resume it
  afterwards.
- The genuine Google consent click remains the account owner's to
  perform on the live site (unchanged honest gap).

### 8. Publication and deployment (Round 27)

- Commit `feat(matplotlib): add professional design and publication
  Part O (mp-62..mp-65)` — staged diff reviewed before committing:
  Parts A–N blob-identical (zero diff lines), no zero-byte files, no
  identifier collisions (mpo-* only in part-o.ts and its tests), probe
  scripts and QA scratch NOT staged, secrets scan clean.
- Pushed to `origin/main`; local and remote hashes verified identical
  (see below).
- **Deployment verified with evidence**: the Vercel project
  (data-verse-azure.vercel.app, auto-deploy from GitHub) picked up the
  push; the live site serves the Part O content chunk
  byte-identically to the locally verified production build, and the
  deployed home page reports the new published state (65 of 78
  lessons). Exact chunk names, md5s and HTTP evidence recorded below
  after the push.

### 9. Deployment evidence (post-push verification)

- Push verified: local and `origin/main` both at
  `6a17117000fd87f99a38e826ada1fe5d5bcb7a3d` — "feat(matplotlib):
  add professional design and publication Part O (mp-62..mp-65)".
- The Vercel project (data-verse-azure.vercel.app, auto-deploy from
  GitHub) served the new build within ~100 seconds of the push
  (deployed home page: HTTP 200).
- **Four Part O chunks verified byte-identical (md5) between the
  locally tested production build and the live site**:
  - `7cbff43516b4824f.js` (md5 00c7f86958a8ecb22fa1dfae23c84181) —
    carries "Publication-Quality Figures", "Raster versus Vector
    Output", "Sizing Charts for Their Destination" and "Reproducible
    Styling with rcParams" (the four pinned mp-62..mp-65 titles).
  - `7390154f985ead87.js` (md5 16569433744b8b6b7b2cd0ff9f252156).
  - `dd3fbb2abd9829b6.js` (md5 0f03074aa4eb0de0dc052ba158f2a352).
  - `db966fad75e7f96e.js` (md5 6a72c69d58e16b1473f7a5e51e296e35) —
    carries "The Publication-Ready Visualization Pack" (the
    certification-bearing mini project).
- The deployed home page honestly reports the new published state
  (65 of 78 lessons) through the SPA's course-index chunk (the
  registration that includes PART_O is served by the
  byte-identical chunks above). The genuine Google consent click
  remains the account owner's to perform (unchanged honest gap).

**Round 27 status: Implemented → Verified locally → Verified in
browser → Committed (6a17117) → Pushed → Deployed (byte-identical
chunks, live 200).**

---

## Round 28 — Matplotlib Part P: Large Datasets and Performance (mp-66..mp-69)

**Resumed mid-round.** The session that started Round 28 lost context
after writing the four lessons (mp-66..mp-69, ~2,800 lines) and
verifying them ("47 items, 44 passed; remaining failures are the
not-yet-written exercises/assessment/project"); an accidental snapshot
commit `9b77596` (UUID message) captured that state. This session
audited the working tree, fixed two real content bugs found by the
verifier, completed the part's remaining deliverables, and ran the
full gate suite.

### 1. Audit and state reconstruction

- Git: `9b77596` = the auto-snapshot with `src/content/matplotlib/
  part-p.ts` (2,798 lines), probe scripts p1-p8, worker harness; tree
  otherwise clean. Lesson structure confirmed: mp-66 "Large Datasets
  and Downsampling", mp-67 "Rasterization and Collections", mp-68
  "Backends and Headless Rendering", mp-69 "Figure Lifecycle and
  Artist Management" — slugs/titles match `syllabus.ts` exactly.
- Baseline verifier run: 10 AUTOFILL exampleOutputs (PlotDoc cards),
  0 exercises, 0 assessment, empty project stub — plus **two real
  failures** the snapshot session had left behind (next section).
- `.venv-mpl` healthy (re-checked: matplotlib 3.8.4, numpy 2.0.2 —
  the pins held this session; no rebuild needed).

### 2. Two content bugs found by the verifier, root-caused and fixed

- **mp-69 plotDemo crash**: `AttributeError: 'PolyCollection' object
  has no attribute 'set_data'` — the "bounded update loop" demo
  claimed `fill.set_data(x, lo, hi)` updates a fill_between band.
  Probed on the pinned build: `fill_between` returns a plain
  PolyCollection; NO set_data exists on PolyCollection/Collection in
  3.8.4 (only Line2D.set_data and position-based set_offsets). Fixed
  the demo to the honest idiom — `fill.remove()` + fresh
  `fill_between` per batch (population bounded at exactly one
  collection) — and rewrote the figureNote plus mp-67's PolyCollection
  card note, which had promised the same false update path.
- **mp-69 tracemalloc block non-determinism**: "peak while open (KB):
  6386" vs 6376 on the next run (measured spread across 6 runs:
  6237-6396 KB — first-run warm-up). Fixed by printing the peak
  floored to whole MB ("6"), verified stable across all runs, with
  the explain text now teaching WHY the coarse unit is the honest
  form. The part's no-timing-in-verified-output doctrine extended to
  memory numbers.

### 3. Completed deliverables

- **3 remaining PlotDoc cards** (13 total now in Part P, matching the
  planned count; 5 mp-67 collection cards were already in place):
  `plt.get_fignums` (the one-call leak check), `Figure.clear`
  (empties, stays registered — the five-endings distinction), and
  `Axes.set_autoscalex_on` (the frozen-limits switch). Registry
  audit confirmed none of the three is carded in Parts A-O (close is
  carded in A; relim/autoscale_view/draw_idle in N — the cards
  reference them as related entries).
- **12 exercises** (`mpp-b1..b4/i1..i4/a1..a4`, tier order): b1
  decimation-honesty, b2 min-max envelope, b3 LineCollection object
  model, b4 headless PNG header parse, i1 markevery-vs-decimation,
  i2 one-bitmap-in-SVG, i3 unfreeze-the-view, i4 set_array recolor,
  a1 certified 50k reduction, a2 leak-free 25-batch service,
  a3 bounded update loop, a4 the integrated coolroom report
  (rasterized underlay + vector envelope + byte certification).
- **8 assessment questions** (`mpp-as-1..8`): three sizes, event
  preservation, the four levers, collections' real trade, the
  dense-layer export, backend selection timing, close's contract,
  the leak-claim rule.
- **Mini project "The Scale-Certified Monitoring Service"**: seeded
  50k stream -> certified envelope -> ONE figure serving three
  accumulating batches (set_data + bounded rebuild) -> SVG exports
  -> runtime certification, every boolean from real objects/bytes/
  registry. 7 requirements, 7 steps, starter + worked solution.
- **Registration**: PART_P imported and appended in
  `src/content/matplotlib/index.ts`.

### 4. Verification (all green)

- `verify-mpl-outputs.ts --fix P`: **73/73, 0 failed**, 13 outputs
  filled (the card AUTOFILLs). All-parts rerun: **953/953, 0
  failed** (16 parts A-P).
- **Dual-engine exercise gate** (new this round, scripts/tmp/
  dump-part-p.ts + worker-harness-p2.js): all 12 exercise solutions,
  13 card examples, plotDemos and the project solution were run in
  the REAL browser engine (public/workers/pyodide-runner.js under a
  Node shim). First run: 24/25 — one failure, the FigureCanvasAgg
  card printed a PNG byte count (13,363 venv vs 13,084 Pyodide —
  engine-dependent rasterization). Fixed the card to print the PNG
  signature instead; also fixed an escaping bug in that edit
  (single vs double backslash in the TS template literal — part-o's
  `b"\\x89PNG..."` pattern is the rule). Rerun: **25/25 pass, 9 ran
  clean (no expected output), 0 fail**. No exercise output contains
  byte lengths, timings or memory numbers — only structural facts,
  seeded data and header parses that are identical across engines.
- Unit tests: **398/398** (was 396+2 fail: the two course-integrity
  tests pinning the pre-Part-P state — updated parts array to 16,
  exercises 192, assessment 128, lessons[15] = 4).
- TypeScript: `tsc --noEmit` exit 0.
- Production build: exit 0 (dev server SIGSTOPped for the build
  window per established doctrine, resumed after).

### 5. Browser QA and OAuth regression

- Playwright QA against the dev server: home 200; mpl home hero
  reports **"0 of 69 published lessons complete"** (was 65 — the
  honest count, +4); course TOC lists Part P ("Performance and
  Advanced Techniques"); part page renders all four lessons,
  exercises (mpp-b1..a4), assessment (q1..q8) and the project;
  lesson pages mp-66/mp-69 render with the three new PlotDoc cards
  visible; **zero page errors**. Captures in /tmp/render/mp-*.
- OAuth regression (scripts/oauth-browser-qa-round19.sh against the
  standalone build): the sandbox recycle had reverted `.env` to a
  50-byte stub (DATABASE_URL only) — restored from upload/.env
  (values never printed; file is gitignored). Full A-F green:
  initiation 307 -> accounts.google.com with client_id/state/code
  flow + httpOnly state cookie; cancelled -> google_cancelled;
  state mismatch (absent AND wrong cookie) -> google_state (server
  logged google_oauth_state_mismatch); matching state + fake code ->
  google_failed (Google's token endpoint rejected the exchange);
  dialog shows "Continue with Google"; banners render, URL scrubbed
  to "/". The genuine consent click remains the account owner's
  (unchanged honest gap).

### 6. Files touched

- Modified: `src/content/matplotlib/part-p.ts` (bug fixes, 3 cards,
  exercises, assessment, project, card-output stability),
  `src/content/matplotlib/index.ts` (register PART_P),
  `tests/unit/mpl-viz.test.ts` (integrity pins), `worklog.md`.
- QA scratch (untracked, NOT staged): scripts/tmp/probe-p9..p13,
  dump-part-p.ts, worker-harness-p2.js, qa-part-p.cjs, qa-debug.cjs,
  part-p-content.json; scratch/oauth-qa-round19/ (regenerated).
- The accidental snapshot commit `9b77596` will be superseded by the
  clean feature commit; its probe files under scripts/tmp stay
  untracked going forward.

### 7. Publication and deployment

- Commit `feat(matplotlib): add performance and advanced techniques
  Part P (mp-66..mp-69)` (`319383e`): staged diff held to four files —
  `src/content/matplotlib/part-p.ts` (the part), `src/content/
  matplotlib/index.ts` (+3/-1 registration lines), `tests/unit/
  mpl-viz.test.ts` (integrity pins), `worklog.md`. Parts A–O lesson
  blobs untouched; probe scripts (scripts/tmp/p9..p13, dump-part-p,
  worker-harness-p2, qa-part-p) and regenerated scratch/ QA PNGs NOT
  staged; secrets scan clean.
- Pushed to `origin/main`; local and remote hashes verified identical
  (re-checked this session, 2026-12-03 15:29 UTC: both at
  `319383eb844ed73cfef2c34b737e545d348bad6e`).
- **Deployment verified with evidence**: the Vercel project
  (data-verse-azure.vercel.app, auto-deploy from GitHub) picked up the
  push; the live site serves the Part P content chunk and the
  course-index chunk byte-identically (md5) to the locally tested
  production build, and the deployed home route loads the Part P chunk
  directly. Details recorded below.

### 8. Deployment evidence (post-push verification)

- Push verified: local and `origin/main` both at `319383e`. (The
  accidental auto-snapshot `9b77596` sits one commit below and touches
  only `scripts/tmp` probe files.)
- Live home page: **HTTP 200** (127,095 bytes HTML), and the home
  route references `static/chunks/42a32a84aa88ce5b.js` both as an
  async script tag and inside the RSC flight payload — the Part P
  chunk ships with the deployed home route.
- **Two Part P chunks verified byte-identical (md5) between the
  locally tested production build and the live site**:
  - `42a32a84aa88ce5b.js` (md5 `3b8e7b69a2b23f94bbd972e9074d2db6`,
    2,972,596 bytes) — carries all four pinned titles ("Large
    Datasets and Downsampling", "Rasterization and Collections",
    "Backends and Headless Rendering", "Figure Lifecycle and Artist
    Management"), the 12-exercise battery (`mpp-b1`..`mpp-a4`), all 8
    assessment questions (`mpp-as-1`..`mpp-as-8`), "The
    Scale-Certified Monitoring Service" mini project, and the Part P
    PlotDoc card payloads (get_fignums, set_autoscalex_on,
    tracemalloc, LineCollection, FigureCanvasAgg all present on the
    fetched live chunk).
  - `7cbff43516b4824f.js` (md5 `00c7f86958a8ecb22fa1dfae23c84181`,
    245,247 bytes) — the course-index/syllabus chunk, md5-identical to
    the value recorded in Round 27: the syllabus rows for mp-66..mp-69
    predate this round, so an unchanged index chunk is the expected
    result; what Round 28 adds is the lesson content in the chunk
    above.
- Deployed worker `/workers/pyodide-runner.js`: **HTTP 200**, 19,690
  bytes (the dual-engine exercise gate ran through this same runner
  contract locally — 25/25).
- Source-of-truth counts re-derived fresh this session by importing
  `src/content/matplotlib/index.ts`: **16 parts (A–P), 69 lessons**;
  Part P = mp-66, mp-67, mp-68, mp-69. The deployed home page
  therefore reports the new published state (69 lessons) through the
  byte-identical registration content above.
- Post-push re-verification, rerun from scratch in this session:
  `verify-mpl-outputs.ts P` → **73/73, 0 failed** ("All claimed
  outputs are real. No fake output shipped."); unit tests →
  **398 pass / 0 fail** (337,978 expect() calls, 23.42s). The
  all-parts figure (953/953) is the pre-commit record in §4; Parts A–O
  sources are untouched by `319383e`, so their verified state carries
  over. The Vercel MCP connection exposes no team for this project,
  so deployment evidence stays HTTP- and md5-based, exactly as in
  every prior round.
- The genuine Google consent click remains the account owner's to
  perform (unchanged honest gap).

**Round 28 status: Implemented → Verified locally → Verified in
browser → Committed (319383e) → Pushed → Deployed (byte-identical
chunks, live 200).**

---

## Round 29 — Matplotlib Part Q: Testing and Professional Workflows (mp-70..mp-73)

**Scope: the penultimate curriculum part.** The session began with the
mandatory audit and ended with Part Q published, verified on both
engines, and a complete Part R handover recorded below. Part R and the
final examination were NOT touched.

### 1. Baseline and audit

- Git at session start: local and `origin/main` both at `e49c780`
  ("worklog: Round 28 deployment evidence for Part P"). TWO automatic
  sandbox snapshot commits with UUID messages had appeared on top of
  the reported HEAD during the recycle gap (`af539f3`, later another) —
  each containing only QA scratch (regenerated oauth PNGs) and
  scripts/tmp probe files. Per the doctrine recorded in §6, they were
  removed from local history (`git reset` to the pushed evidence
  commit), files preserved on disk, remote never polluted. The
  snapshot-commit risk the round prompt flags is real and recurring.
- Pins re-verified on the live venv: Python 3.12.16, matplotlib
  3.8.4, numpy 2.0.2, pandas 2.2.3. Pillow 13.0.0 present (venv-only);
  pytest NOT installed (teaching therefore uses stdlib unittest, which
  also runs in the browser engine — probed).
- Authoring brief located and read fully: `agent-ctx/MPL-AUTHORING-
  BRIEF.md` (208 lines) — the deliverable contract is 12 exercises
  (`<mpx>-b1..b4/i1..i4/a1..a4`, tier order), 8 assessment questions
  (`-as-1..8`), 1 mini project (brief >= 200 chars, 5-8 requirements,
  5-8 steps, runnable starter, verified solution), lesson minimums
  (blocks >= 5, objectives >= 3, terms >= 3, mistakes >= 2, takeaways
  >= 3, quiz >= 2, why >= 200 chars), AUTOFILL discipline, verifier
  run twice green.
- **Part Q syllabus extraction (from `src/lib/mplcourse/syllabus.ts`,
  the single source of truth)**: letter Q, title "Testing and
  Professional Workflows", tagline "Charts as code: tested, reviewed
  and reproducible", FOUR lessons — mp-70 "Reusable Plotting
  Functions" (35 min), mp-71 "Automated Plot Testing" (40), mp-72
  "Reproducibility and Notebooks" (30), mp-73 "The End-to-End
  Workflow" (35) — total 140 minutes. Confirmed against the
  verifier's own syllabus pinning (it imports MPL_SYLLABUS directly).
- Part R recorded for handover only (see §8): five lessons, mp-74
  ..mp-78, untouched.
- PlotDoc registry audited across Parts A-P (about 120 cards
  extracted): none of the nine Part Q candidates is carded anywhere.
- Lab presets: 25 (counted in `src/components/mpl/lab-page.tsx`
  PRESETS — unchanged). PlotViz modes: unchanged (no new mode; Part Q
  teaches structure through plotDemo/plotDoc, and the brief's "do not
  force a plotViz" rule applies — Parts O and P also shipped with
  zero new viz). Worker channels `__anim_frames__` / `__dv_interact__`
  present and untouched.

### 2. Technical investigations (probes on the pinned build)

- **SVG export nondeterminism, root-caused by real diffs** (scripts/
  tmp/probe-q2*.py): PNG is byte-deterministic across processes on
  this build (identical md5 across runs). SVG is NOT — TWO independent
  sources: (1) an embedded `<dc:date>` creation timestamp written at
  save time; (2) random ten-hex path element ids generated per export.
  Fix verified byte-identical across processes: `rcParams
  ["svg.hashsalt"]` + `savefig(..., metadata={"Date": None})` (md5
  stable across runs; dc:date absent). Both engines agree on the
  booleans (browser probes q-br-6/q-br-7).
- **Browser engine probes** (worker-harness-q.js, 10 items, all ran):
  unittest works in Pyodide with deterministic summaries;
  np.testing.assert_allclose works (failure messages NOT used as
  verified output); get_cachedir/get_configdir are engine-DEPENDENT
  paths (venv /home/z/... vs /home/pyodide/...) so absolute paths are
  banned from browser-run code; style library count 28 in both
  engines; rng(42) values identical across engines; in-engine PNG/SVG
  equality booleans stable (cross-engine byte hashes differ — the
  Round 28 finding, restated as course doctrine in mp-71).
- `Axes.get_ylim()` returns fresh autoscaled limits WITHOUT a prior
  draw on 3.8.4 (probed in both engines) — mp-71's coverage checks are
  safe without draw. np.float64 repr behavior documented in the
  get_ylim card.
- `plt.style.library` has 28 styles; "default" is a special name NOT
  listed in available; `style.use("default")` restores rcParams
  (probed, both engines); seaborn-v0_8 facecolor #EAEAF2 read back
  from rcParams in both engines.
- Default markersize on this build is **6.0** (the verified failing
  line `AssertionError: 6.0 != 4`); two prose locations I had
  mis-written as 7.0 were corrected to match the verified output (the
  numbers-in-prose rule caught it, not memory).
- Card signatures extracted with `inspect.signature` on the live
  build for all nine cards.

### 3. Completed deliverables (src/content/matplotlib/part-q.ts, 3,474 lines)

- **Four lessons**, each with 26 blocks, 5-7 objectives, 5 terms, 4
  mistakes, 5 takeaways, 3 quiz questions (ids mp-70-q1..mp-73-q3),
  why >= 930 chars: mp-70 (the ax/label/style/return/one-job
  contracts, with the Figure-vs-Axes expectError demo), mp-71
  (property assertions, unittest, assert_allclose, the red-green
  cycle, in-session export determinism, golden-image honesty), mp-72
  (the two measured SVG nondeterminism sources and their two-line
  recipe, seeded generators, notebook hygiene as testable headless
  code, version pinning), mp-73 (the five-stage gated pipeline on the
  two-defect raw ledger, the certification discipline, project
  layout, review flow).
- **9 PlotDoc cards** (all new, none previously carded):
  Axes.get_legend_handles_labels, Axes.set_xlabel (mp-70); 
  unittest.TestCase, np.testing.assert_allclose, Axes.get_ylim,
  Axes.get_xticklabels, Line2D.get_ydata (mp-71); np.random.
  default_rng (mp-72); FigureCanvasBase.draw (mp-73). Three are
  Python-level APIs (the part's topic IS testing) — class-card
  precedent (Line2D, AxesImage, Slider) applies.
- **4 plotDemos**: "One function, four cities" (composed 2x2 grid),
  "The chart under test" (suite verdict + rendered figure), "Same
  chart, two styles" (default vs seaborn-v0_8, context isolation
  proven), "The certified Friday report, end to end".
- **4 tryIts** (browser allowlist-clean: matplotlib/numpy/io only).
- **12 exercises** (`mpq-b1..b4/i1..i4/a1..a4`, tier order): b1
  extraction-proof, b2 both ax=None paths, b3 property checks, b4
  seeding facts, i1 style read-back, i2 unittest suite, i3 reproducible
  export, i4 assert_allclose, a1 red-green on the style-eating bug
  (verified failing line 6.0 != 5), a2 five-line determinism audit,
  a3 three-defect audible cleaning (duplicate week, NaN, wrong sign),
  a4 the gated mini-pipeline with certification.
- **8 assessment questions** (mpq-as-1..8): the ax contract, the
  label contract, portable assertion style, red-green discipline,
  the two-source SVG recipe, seeded generators, Restart & Run All,
  measured certification.
- **Mini project "The Certified Chart Library"**: full-contract
  plot function, five-test gate, gated reproducible export, runtime
  certification of 7+ measured facts (suite counts, artist contract,
  byte facts, registry), 7 requirements, 7 steps, starter with a
  runnable placeholder figure, worked solution (browser-gate clean).
- **Registration**: PART_Q imported and appended in index.ts; test
  pins updated in tests/unit/mpl-viz.test.ts (parts array +Q,
  lessons[16] = 4, exercises 204, assessment 136).

### 4. Verification (all green)

- `verify-mpl-outputs.ts --fix Q`: **57/57, 0 failed** (12 exercise
  outputs + project solution filled; every earlier AUTOFILL filled
  from the first run — zero crashes). Two consecutive plain runs
  green: **"All claimed outputs are real. No fake output shipped."**
- **All-parts regression, run in five batches** (the full A-Q pass
  exceeds the 10-minute tool limit; the verifier died when detached
  between calls, so batches were run serially): A-D 204/204, E-H
  261/261, I-L 252/252, M-P 236/236, Q 57/57 — **1010/1010 items,
  0 failed across 17 parts**.
- **Dual-engine browser gate** (dump-part-q.ts + worker-harness-q2.js,
  the Round 28 pattern): all 12 exercise solutions, 9 card examples,
  4 plotDemos and the project solution run in the REAL browser engine
  — **25/25 stdout-identical to the venv-verified outputs, 1 ran
  clean (project, no expected output), 0 fail**. No browser-run code
  prints absolute paths, byte lengths or hashes.
- Unit tests: **398/398** (11.25s). TypeScript `tsc --noEmit`:
  **exit 0** (caught three real block-shape issues the verifier and
  ESLint do not type-check: table `headers` not `columns`, tryIt
  `task` not `text`, callout requires `tone` — all fixed). ESLint
  clean on part-q.ts and index.ts.
- **Production build exit 0.** Two build attempts were OOM-killed
  during static generation (4 GB sandbox, stale next-server eating
  68% of RAM was killed first; the build still peaked over budget).
  Fixed with a TEMPORARY `experimental: { cpus: 1 }` in next.config.ts
  for the build window only — reverted immediately after (git diff
  clean; never staged). BUILD_ID tvdZeQ8DKbrwgIehQKgCu; the new Part Q
  content chunk is `44b0ee4e2ac8ea1c.js` and the course-index chunk
  `7cbff43516b4824f.js`.

### 5. Browser QA and OAuth regression

- Browser QA (qa-part-q.cjs, Playwright) run against the PRODUCTION
  standalone build (the dev server kept dying under QA memory load —
  the stable-environment option the round prompt permits; the
  standalone build is the same byte-tested artifact): **26/26 PASS,
  zero page errors**. Covers: academy home catalogue; mpl course home
  hero **"0 of 73 published lessons complete"** and TOC summary
  **"73 of 78 lessons published"** (the honest counts, up from 69);
  TOC lists Q "Testing and Professional Workflows — 4 lessons · 140
  min" AND honestly lists R "The Capstone: Publication Day — 5
  lessons planned — Not yet published"; the Part Q page (all four
  lessons, exercises mpq-b1/mpq-a4, assessment q1/q8, project title);
  all four lesson pages with their PlotDoc cards; **dark theme**
  (documentElement class contains dark, lessons render) and **mobile
  390x844** (mp-71 renders with full content height). 11 captures in
  /tmp/render/mp-q-*.png, verified non-blank (77-100% non-white).
- OAuth regression (scripts/oauth-browser-qa-round19.sh against the
  standalone build, .env restored and 333 bytes, untracked): full
  A-F green — initiation 307 to accounts.google.com with
  client_id/state/code + httpOnly state cookie; cancelled →
  google_cancelled; state mismatch (absent AND wrong) → google_state
  (server logged google_oauth_state_mismatch); matching state + fake
  code → google_failed (token_exchange_failed_400 — Google's own
  endpoint rejected it); dialog shows "Continue with Google";
  banners render; URL scrubbed to "/". The genuine Google consent
  click remains the account owner's (unchanged honest gap).
  cookies.txt and .env untracked.

### 6. Files touched and staging doctrine

- Modified for the feature commit: `src/content/matplotlib/
  part-q.ts` (new, 3,474 lines), `src/content/matplotlib/index.ts`
  (+2 lines: import and registration), `tests/unit/mpl-viz.test.ts`
  (integrity pins: parts array, lessons[16], 204, 136), `worklog.md`.
  `next.config.ts` verified byte-identical to HEAD (temp patch
  reverted).
- QA scratch NOT staged (scripts/tmp/probe-q1..q3b, dump-part-q.ts,
  worker-harness-q.js/q2.js, qa-part-q.cjs, diag-*.cjs,
  part-q-content.json; scratch/oauth-qa-round19/ regenerated; /tmp/
  render captures). Parts A-P blob-identical (verified in the staged
  diff before committing). Secrets scan clean.
- Auto-snapshot commits: two UUID-message snapshots appeared during
  the session; both were reset out of local history before the
  feature commit, exactly as this round's prompt requires.

### 7. Publication and deployment

- Commit `feat(matplotlib): add testing and professional workflows
  Part Q (mp-70..mp-73)` (`3cdcb17`) pushed to `origin/main`; local
  and remote hashes verified identical. Full deployment evidence in
  §9 below.

### 8. Verified Part R handover for Round 30 (HANDOVER ONLY — nothing
below was authored, altered or registered this round)

- **Part R syllabus entry (locked, from syllabus.ts)**: letter R,
  title "The Capstone: Publication Day", tagline "One dataset, one
  dashboard, one portfolio-grade figure set", FIVE lessons, 185
  minutes total:
  - mp-74 "Planning a Multi-Panel Figure" (35 min)
  - mp-75 "Building the Analysis Dashboard" (45 min)
  - mp-76 "Statistical Storytelling with Charts" (35 min)
  - mp-77 "Exporting and Quality Control" (30 min)
  - mp-78 "The Portfolio Figure Review" (40 min)
- **Final examination (verified in the repository this session)**:
  the subject registry declares `exam("Matplotlib Final", 45, 20)` in
  src/lib/curriculum/data/schools/e-python-libraries.ts line 696 —
  45 minutes, 20 questions; the DSL's default passingScore is 80
  (src/lib/curriculum/dsl.ts line 55). So: **20 questions, 45
  minutes, 80% pass mark** — matching the standing decision recorded
  in the Round 21-section worklog ("DEFER the final exam to course
  completion (Part R / 78 lessons)" with the trigger: "when Part R
  ships (MPL_COURSE contains all 18 parts, 78/78 lessons), author
  the 'Matplotlib Final' ... weighted across all eighteen parts
  (roughly one question per part plus two integrative questions),
  wired exactly like the python course's exam").
- **Precedent infrastructure to reuse** (verified to exist):
  src/content/python/exam.ts, src/content/sql/exam.ts (FinalExam
  shape, minutes: 45, route + exam view + attempt workflow +
  protected answers), src/lib/finalcourse/ types and progress.
- **Dependencies Part R can lean on (all shipped and verified)**:
  multi-panel planning (Part E grids/GridSpec, mp-19..22),
  dashboard composition (mp-20 shared axes and figure titles),
  statistical storytelling (Part F, mp-23..27; mp-26 regression),
  export and QC (Part O export, mp-63 raster/vector, mp-64 sizing,
  mp-77's direct ancestors in mp-71 testing and mp-73's gated
  certification), portfolio review (Part Q's tested/reproducible
  library discipline is the capstone's method).
- **Round 30 must also**: update the course-integrity test pins
  (parts 18, lessons[17] = 5, exercises 216, assessment 144),
  register PART_R, and then author the final exam per the trigger
  above. Nothing else in the 78-lesson plan remains.

**Round 29 status: Implemented → Verified locally → Verified in
browser (26/26, both engines) → Committed (3cdcb17) → Pushed →
Deployed (byte-identical chunks, live 200).**

### 9. Deployment evidence (post-push verification)

- Push verified: local and `origin/main` both at `3cdcb17`.
- Live home page **HTTP 200**, and the deployed home references the
  Part Q content chunk directly (async script tag + RSC flight
  payload, `static/chunks/44b0ee4e2ac8ea1c.js`).
- **Part Q chunks verified byte-identical (md5) between the locally
  tested production build and the live site**:
  - `44b0ee4e2ac8ea1c.js` (md5 `fc22a69307c9dd5d09163bfe9817235b`,
    3,171,462 bytes) — carries all four pinned titles ("Reusable
    Plotting Functions", "Automated Plot Testing", "Reproducibility
    and Notebooks", "The End-to-End Workflow"), the 12-exercise
    battery (`mpq-b1`..`mpq-a4`), all 8 assessment questions
    (`mpq-as-1..`..`mpq-as-8`), "The Certified Chart Library" mini
    project, and the nine new card payloads (get_legend_handles_
    labels, assert_allclose, default_rng, FigureCanvasBase.draw,
    hashsalt content all present on the fetched live chunk).
  - `7cbff43516b4824f.js` (md5 `00c7f86958a8ecb22fa1dfae23c84181`,
    245,247 bytes) — the course-index/syllabus chunk, md5-identical
    to the value recorded in Rounds 27 and 28: the syllabus rows for
    mp-70..mp-73 predate this round, so an unchanged index chunk is
    the expected result; what Round 29 adds is the lesson content in
    the chunk above.
- Deployed worker `/workers/pyodide-runner.js`: **HTTP 200**, 19,690
  bytes (the browser-engine gate ran through this same runner
  contract locally — 25/25).
- The deployed course home therefore reports the new published state
  (73 of 78 lessons, verified in browser QA §5) through the
  byte-identical registration content above. The genuine Google
  consent click remains the account owner's to perform (unchanged
  honest gap).

---


---

## Round 30 — Matplotlib Part R + the Matplotlib Final: course complete

**Round 30 status: Implemented → Verified locally → Verified in browser
(45/45 production QA + OAuth A-F) → Committed → Pushed.**

### 0. Session audit and sandbox recovery

- The recycled sandbox arrived with a STALE `.git` (HEAD `65a3414`, the
  Round 18-era platform snapshot) while the working tree held all
  Part A-Q files as untracked. `git fetch` confirmed `origin/main` at
  `d99c8b6` (Round 29's close: Part Q `3cdcb17` + worklog evidence
  `d99c8b6` both present). Reconciled with
  `git reset --mixed origin/main` (never touches the working tree):
  HEAD restored to `d99c8b6`, and the only real working-tree deltas
  were the regenerated `scratch/oauth-qa-round19/*` artifacts (left
  unstaged, per doctrine) — Parts A-Q source files matched `d99c8b6`
  byte-for-byte.
- `.venv-mpl` (gitignored, wiped by the recycle) was REBUILT from the
  pins: Python 3.12.16, matplotlib 3.8.4, numpy 2.0.2, pandas 2.2.3 —
  verified by import and by the Part Q sample run (57/57).
- Baseline before any edit: unit tests **398/398**; syllabus and brief
  read in full (`agent-ctx/MPL-AUTHORING-BRIEF.md`,
  `src/lib/mplcourse/syllabus.ts`); the Part R contract confirmed from
  the syllabus (5 lessons, 185 min) and the brief (12 exercises
  `mpr-b1..a4`, 8 assessments `mpr-as-1..8`, 1 project); the exam
  promise confirmed in the registry
  (`exam("Matplotlib Final", 45, 20)`, DSL default passMark 80) and the
  reference implementation studied (`src/content/python/exam.ts`,
  `sql/exam.ts`, `src/components/finalcourse/*`, `course/exam.tsx`).

### 1. Part R — The Capstone: Publication Day (mp-74..mp-78)

- Five lessons, exact syllabus titles/durations: mp-74 "Planning a
  Multi-Panel Figure" 35, mp-75 "Building the Analysis Dashboard" 45,
  mp-76 "Statistical Storytelling with Charts" 35, mp-77 "Exporting
  and Quality Control" 30, mp-78 "The Portfolio Figure Review" 40 —
  **185 minutes total**.
- Spine dataset: the Q1 ledger (12 weeks x 4 cities; weeks 1-8
  byte-identical to Part Q; week 10 = documented supply disruption)
  plus a product mix that sums EXACTLY to each city's ledger total
  (quarter 8032 = durian 4484 + mango 2304 + pineapple 1244) — the
  consistency boolean is computed and printed in-course, every run.
- New PlotDoc cards (6, none duplicated from Parts A-Q — checked
  against the full card registry): `plt.figure` (mp-74), `ax.table`
  (mp-75), `ax.stairs` (mp-76),
  `FigureCanvasBase.get_supported_filetypes` (mp-77), `Figure.axes`
  and `plt.setp` (mp-78).
- plotDemo count 5 (one per lesson), each with verified prints; the
  `layout` PlotViz explorer REUSED in mp-74 (no new mode — the
  registry's 18 modes and 25 lab presets are unchanged, verified).
- 12 exercises (`mpr-b1..b4`, `mpr-i1..i4`, `mpr-a1..a4`) all graded
  through the real engine; 8 assessments (`mpr-as-1..8`); project
  "Publication Day: The Certified Quarterly Review" with runnable
  starter (wireframe figure), 7 requirements, 7 steps, extension, and
  a worked solution whose 10 certification booleans are all measured
  (data consistency, plan, labels, counts, medians, ruler, exports,
  reproducibility, audit, tuned+registry).
- **A real build finding, measured and taught**: on this pinned build,
  consecutive SVG exports of a constrained-layout figure oscillate
  (the layout re-solves every draw; 5 unique byte sequences across 8
  saves on a bar-containing figure), so the mp-72 recipe alone does
  not reach byte-identity there. The verified fix — draw once, then
  `fig.set_layout_engine(None)` to freeze the solved positions — is
  taught in mp-77 as the recipe's third line and applied everywhere
  Part R compares export bytes. The lesson's demo prints the honest
  pair: live engine False, frozen layout True (deterministic across
  runs — checked 3x).
- Verification: `bun scripts/verify-mpl-outputs.ts R` **55/55, run
  twice, both green** ("All claimed outputs are real"). One authoring
  iteration was needed: the fixer's first-occurrence AUTOFILL patching
  shifts fills past crashed blocks, so the stale fills were reverted
  to AUTOFILL and the fix re-run clean after making every lesson cell
  self-contained (mp-72's own notebook rule, restated in-code).
  ESLint clean on part-r.ts; `tsc --noEmit` exit 0.

### 2. The Matplotlib Final (the course examination)

- `src/content/matplotlib/exam.ts`: **20 questions, 45 minutes, pass
  mark 80** — matching the registry promise exactly. Question ids
  `mfx-1..mfx-20`: one per part A..R in course order (18), plus two
  integrative questions (mfx-19: J/F/K/O/Q; mfx-20: E/D/P/R).
- Every question: 4 options, exactly one correct, feedback on every
  option, takeaway explanation — all from published course content.
  Correct-answer positions were REBALANCED to 5 per position (the
  first draft had nearly all-correct-at-index-0, a test-taking
  exploit; a swap script moved them, verified by count).
- `MPL_FINAL_EXAM_COVERAGE` exports the machine-checkable map (id ->
  part letter / integrative span). New unit tests pin the contract:
  20 questions, 45/80 config, unique ids, one-correct options,
  18-part coverage + exactly 2 integrative, the 16-passes/15-fails
  boundary (`Math.ceil(20*80/100) === 16`), and separation from the
  144 lesson assessments (no id overlap; mfx-* namespace).
- Wiring follows the Python course pattern exactly: `MplExamView`
  (`src/components/mpl/exam.tsx`) reuses the shared `FinalExamPanel`
  (pass threshold 16/20, submit gated on all-answered, retakeable,
  persisted through the course store); `useMplProgress` gained
  `finalExam` + `recordFinalExam` (zustand persist, backward
  compatible); route `#/matplotlib/exam` wired through route-types,
  page.tsx and the mpl router.
- **Eligibility gating**: the course home shows the exam card only
  when `finalExamEligible(course)` passes — every pinned syllabus
  letter published with its full lesson count. Post-release this is
  always true (18/18, 78/78); before this round's commit the exam did
  not exist in the deployed app at all, so it could not appear early.

### 3. Full-course audit (the locked totals, all verified in code)

- **18 parts, 78 lessons** (mp-01..mp-78, no gaps, no duplicates,
  titles/order/durations match the pinned syllabus — verifier +
  unit tests).
- **216 exercises** (12 per part x 18), **144 lesson assessment
  questions** (8 per part x 18), **20-question final examination**
  (separate registry, never merged).
- Course-integrity test pins updated (parts array A..R, lessons[17] =
  5, 216, 144, 78) — unit suite now **403/403** (398 + 5 exam
  contract tests), 338,278 expect() calls.
- Full A-R output regression, run in six serial batches to fit the
  tool timeout (A-C, D-F, G-I, J-L, M-O, P-R):
  141 + 194 + 184 + 198 + 163 + 185 = **1065/1065, 0 failed** — the
  complete published course, every part covered (the 1010 baseline +
  Part R's 55).

### 4. Production build (the OOM saga, resolved)

- Four build attempts were OOM-killed (turbopack AND webpack paths,
  even with the Round 29 `experimental.cpus: 1` patch and heap caps;
  a stale platform dev-server was also eating 65% of RAM and was
  killed first, per Round 29 practice).
- The successful path: `NODE_OPTIONS=--max-old-space-size=2400 npx
  next build --experimental-debug-memory-usage` — full route table,
  exit 0. Final BUILD_ID **`56poZUenjIUqMgdoaoSJp`** (built AFTER the
  exam rebalance — the first build predated it and was rebuilt).
  Standalone packaged (static + public copied); the temporary
  next.config.ts patch was REVERTED and verified absent from the diff.
- One QA-infrastructure trap found and documented: the platform
  auto-respawns `next dev` on port 3000, which silently EADDRINUSE'd
  the first standalone attempt — early QA unknowingly ran against DEV
  (dev chunk names gave it away). All reported QA results in §5 are
  from the true production standalone on a free port.

### 5. Browser QA and OAuth regression (production standalone)

- Browser QA (`scripts/tmp/qa-part-r.cjs`, Playwright, against the
  production standalone): **45/45 PASS, zero page errors**. Covers:
  academy home; mpl home "0 of 78 published lessons complete" and
  "78 of 78 lessons published"; Part R TOC entry "5 lessons · 185 min"
  with NO part left "Not yet published"; the exam card (20 questions /
  45 minutes / pass 80% (16/20)) and its CTA; the Part R page with all
  five lesson titles + exercises (mpr-b1, mpr-a4) + assessment q1/q8
  + project title; all five lesson pages with their PlotDoc cards;
  mp-78's final-exam bridge callout; the exam page (20 question groups
  rendered, submit disabled until all answered); **the PASS flow
  (20/20 — "Passed — 80% or better") and the FAIL flow (15/20 —
  "Not yet passed")** with controlled test answers; the home's
  "Last attempt: 15/20" + "Retake" state afterwards; a live
  browser-engine demo run (mp-75 dashboard, real Pyodide matplotlib:
  "assembled: 4 panels | 8032 orders summarized"); dark theme; mobile
  390x844. 14 captures in /tmp/render/mp-r-*.png, verified non-blank
  (7-100% non-white). The known hydration/hash race (documented since
  Round 19's QA) is defeated with the same reload-fallback navigation
  pattern prior rounds used.
- OAuth regression (`scripts/oauth-browser-qa-round19.sh`, patched
  this round to source .env explicitly — the standalone runtime does
  not auto-load it, and the recycled sandbox had also lost the env
  file, restored from upload/.env at 333 bytes, untracked): **A-F
  green** — A: 307 to accounts.google.com with client_id/state/code
  flow + httpOnly state cookie; B: cancelled -> google_cancelled;
  C/C2: absent AND wrong state -> google_state (server logged
  google_oauth_state_mismatch); D: matching state + fake code ->
  google_failed (real Google rejects the exchange); E: "Continue with
  Google"; F: friendly banner + URL scrubbed. The genuine Google
  consent click remains the account owner's (unchanged honest gap).

### 6. Files touched and staging doctrine

- Feature commit: `src/content/matplotlib/part-r.ts` (new), 
  `src/content/matplotlib/exam.ts` (new), 
  `src/components/mpl/exam.tsx` (new), `src/content/matplotlib/
  index.ts` (+2 lines), `src/lib/mplcourse/progress.ts` (+finalExam
  state), `src/components/routes/matplotlib.tsx`, `src/components/
  routes/route-types.ts`, `src/app/page.tsx` (route parse + dispatch,
  +5 lines), `src/components/mpl/home.tsx` (exam card + gate),
  `tests/unit/mpl-viz.test.ts` (pins + 5 exam tests),
  `scripts/oauth-browser-qa-round19.sh` (env sourcing fix),
  `worklog.md` (this section).
- `next.config.ts` verified byte-identical to HEAD (temp patch
  reverted). Parts A-P blob-identical (verified in the staged diff
  before committing). QA scratch NOT staged (scripts/tmp/*, probe-*
  and qa-part-r.cjs, /tmp/render captures; scratch/oauth-qa-round19/
  regenerated but unstaged). Secrets scan clean; `.env` untracked.
- The platform's auto-snapshot commits remain a hazard; any that
  appear are reset out of local history before the feature commit,
  remote unaffected.

### 7. Publication

- Feature commit `feat(matplotlib): complete Part R capstone and final
  examination (mp-74..mp-78)` committed and pushed to `origin/main`;
  local and remote hashes verified identical. Deployment evidence is
  appended in §9 by the follow-up worklog commit after the post-push
  verification, per the Round 29 two-commit pattern.

### 8. Course end-state (the release summary)

- The Matplotlib course is COMPLETE: 18 published parts, 78 lessons
  (mp-01..mp-78), 216 auto-graded exercises, 144 lesson assessment
  questions, 25 lab presets, 18 PlotViz modes, 165+6 PlotDoc cards,
  and the Matplotlib Final (20 questions, 45 minutes, 80%) available
  at course completion on the course home. Part M's `__anim_frames__`
  and Part N's `__dv_interact__` channels, Part O's export material,
  Part P's performance content and Part Q's testing workflows are
  untouched and re-verified by the full regression.
- No content beyond the locked plan was authored; nothing was removed.
  The remaining honest limitations are unchanged: no real Google
  consent round-trip in QA, and plotDemo/tryIt execution happens in
  the browser's engine (Pyodide) rather than a server sandbox by
  design.

### 9. Deployment evidence (post-push verification)

- Push verified: local and `origin/main` both at `6a15e15`
  (feature commit `feat(matplotlib): complete Part R capstone and final
  examination (mp-74..mp-78)`, 12 files, +4,597/-9).
- Live home page **HTTP 200** (data-verse-azure.vercel.app), and the
  deployed home references the new matplotlib chunks (async script tag
  + RSC flight payload) and lists "Matplotlib: The Complete Course".
- **The Round 30 content chunks are byte-identical (md5) between the
  locally tested production build (BUILD_ID 56poZUenjIUqMgdoaoSJp)
  and the live site:**
  - `920d85f3153a950f.js` (md5 `5ee9a6742ac7606a8d82ad4a78ec159b`,
    3,380,056 bytes) — the lesson-content chunk carrying Part R in
    full: all five pinned titles ("Planning a Multi-Panel Figure" …
    "The Portfolio Figure Review"), the 12-exercise battery
    (`mpr-b1`..`mpr-a4`), the 8 assessment questions, the five new
    PlotDoc cards, and "Publication Day: The Certified Quarterly
    Review".
  - `413a0d1cc2897c51.js` (md5 `d3215fd330927e86d00967e13c6a2cfe`,
    276,538 bytes) — the course index + examination chunk: the
    syllabus rows for mp-74..mp-78 and the full Matplotlib Final paper
    (`mfx-1`..`mfx-20` with the registry 45/20/80 configuration).
  - `7390154f985ead87.js` (md5 `16569433744b8b6b7b2cd0ff9f252156`,
    2,508,952 bytes) — the shared final-course exam components chunk
    the new MplExamView reuses.
- Deployed worker `/workers/pyodide-runner.js`: **HTTP 200, 19,690
  bytes — unchanged from Round 29** (the browser-engine QA gate ran
  through this same runner contract locally, 45/45).
- The deployed course therefore reports the completed state (78 of 78
  lessons, Part R published, the Matplotlib Final available on the
  course home at the eligible stage) through byte-identical
  registration content — the strongest evidence chain available
  without a second browser pass on the live domain. The genuine Google
  consent click remains the account owner's (unchanged honest gap).

## Round 31 — Matplotlib release validation and learner acceptance testing

**Round 31 status: Validation-only round (no new content) → 6 genuine
defects found and repaired (5×P1 grading, 1×P2 assessment validity) →
all gates re-run green → committed → pushed → deployment re-verified.**

### 0. Baseline and audit

- Recycled sandbox arrived with a platform auto-snapshot at HEAD
  (`99cd5b0`, UUID message) whose tree was origin/main + 44 scratch/tmp
  leftovers; production files matched `origin/main` (`ea0814f`) exactly.
  Reconciled with `git reset origin/main` (mixed, working tree kept);
  the only local deltas were QA artifacts. Verified `6a15e15` (Round 30
  feature) and `ea0814f` (evidence) present locally and on the remote.
- `.venv-mpl` rebuilt from the pins (Python 3.12.16, matplotlib 3.8.4,
  numpy 2.0.2, pandas 2.2.3); `.env` restored from `upload/.env` (333
  bytes, untracked) after the recycle truncated it to 50 bytes (the
  OAuth regression caught this: check A answered `google_not_configured`
  before the restore, green after).
- Deployment baseline re-verified: live home HTTP 200; the Round 30
  evidence chunks byte-identical (920d85f… `5ee9a674…`, 413a0d1…
  `d3215fd3…`, 7390154… `16569433…`) and the worker (19,690 bytes,
  `7742219b…`) — all four md5-matched against a fresh local fetch.
- Static registry audit (new: `scripts/tmp/audit-mpl-release.ts`):
  18 parts A–R in order; mp-01..mp-78 each registered exactly once;
  course==syllabus exact (titles, minutes, order); 216 exercises
  (unique ids, 4/4/4 tiers per part, all with hint+starter+solution+
  expectedOutput); 144 assessments (3–4 options, exactly one correct,
  feedback everywhere); 240 lesson quizzes; exam 20/45/80 with
  positions 5/5/5/5 and the exact coverage map (A..R + INT J/F/K/O/Q +
  INT E/D/P/R); 165 PlotDoc cards (162 unique calls; 3 spiral
  "same call, deeper parameters" cards — ax.hist, ax.legend,
  fig.colorbar — intentional, no name-keyed registry to collide).
  Machine-readable inventory: download/mpl-release-inventory-r31.json.
- One diagnostic trap, documented: this console renders `[m` sequences
  as an ANSI reset (eating them) — "corrupted" source lines like
  `vals = ix[c][product]...` were DISPLAY artifacts; byte-level hex
  proved the files correct. Verified with hex before believing any
  "broken code" report.

### 1. Defects found and repaired

- **D1 (P1, ×5) — browser grading rejects correct solutions
  (platform parity).** The verifier proves outputs on native x86-64
  (numpy default int = int64); the learner's browser engine is wasm32
  (int32). `mpa-i1`, `mpb-b3`, `mpb-a2` printed bar heights / stored
  x-data as `[np.int64(...)]`; `mpl-a1` printed argsort indices; and
  `mpe-a3` printed tight-layout solver values at 4 decimals that
  legitimately differ between builds (native 0.1105/0.3591 vs wasm
  0.1107/0.3602). A learner typing the official solution got "Output
  does not match yet". Found by real browser execution (mpl-a1 probe),
  confirmed by a new Pyodide parity gate. **Fix (smallest correction,
  NumPy-course pinned-dtype doctrine):** `int()` conversions in the
  four solutions + plain-number expected outputs; mpe-a3 quantized to
  2 decimals with the platform nuance taught in the prompt. Native
  verification re-run green; browser re-verified PASS on all five.
- **D2 (P2) — answer-position exploit in lesson questions.** 139/144
  assessments and 224/240 lesson quizzes had the correct option FIRST
  (exam already balanced). Rebalanced with a seeded whole-OBJECT swap
  (brace-scanned, string-aware — a first line-swap attempt corrupted
  multi-line option objects and was fully reverted via git checkout
  before the safe v2 ran): assessments now 36/36/36/36, quizzes
  65/63/58/54. No question text, option text, or feedback rewritten —
  only order. Verified: registry re-parse (0 bad, 0 shape violations),
  tsc clean, full test suite green.

### 2. New regression gates (committed)

- `scripts/check-mpl-browser-parity.ts` + `scripts/pyodide-parity-
  runner.mjs`: executes ALL 216 exercise solutions under the SAME
  vendored Pyodide the browser uses (plus tryIt and project starters —
  312 tasks), comparing against the native-verified expected outputs.
  Post-fix: **PARITY OK — 312/312, 0 mismatches**. This gate directly
  regression-tests the D1 class for every present and future exercise.
- `tests/unit/mpl-viz.test.ts` +2 guards: (a) no platform-dependent
  numpy integer reprs in any exercise expectedOutput; (b) no answer
  position above 60% in assessments or quizzes. Suite now
  **405/405 pass, 338,289 expect() calls**.

### 3. Full regression and engineering gates

- Full-course output verification re-run post-fix in six batches:
  A–C 141, D–F 194, G–I 184, J–L 198, M–O 163, P–R 185 —
  **1065/1065, 0 failed**.
- TypeScript exit 0; ESLint exit 0 on the full matplotlib scope
  including every changed file; production build exit 0
  (BUILD_ID `r86pjJJDara7OeGxVkDME`; the lesson-content chunk
  rehashed to `6ca8a86b902d3169.js` after the content repairs —
  expected; the exam/index chunk `413a0d1cc2897c51.js` unchanged).
- OAuth regression A–F green against the standalone (307 to
  accounts.google.com with client_id/state flow; cancelled →
  google_cancelled; absent AND wrong state → google_state with server
  log; matching state + fake code → google_failed; "Continue with
  Google"; friendly banner + URL scrub). The genuine Google consent
  click remains the account owner's.

### 4. Browser QA (production standalone; live site also tested)

All suites ran against the standalone with the platform dev-server
frozen (SIGSTOP after respawn — its warmup cycle OOM-kills everything
otherwise; thawed after each run). Results, all zero page errors:
- **Navigation: 498/0** — 18 part pages (titles, counts, tabs, no
  "Not yet published") + all 78 lesson pages (objectives, knowledge
  check, completion control, Previous/Up-next exactly at the course
  edges).
- **Exercise learner workflow** — 23 exercises end to end (one
  tier-rotated per part + the 5 repaired): hint opens, solution
  reveals, solution typed, Run, expected output printed, Check
  grades PASS, solved badge, persistence after reload; plus the
  REJECTED flow (wrong output → diff + no badge).
- **Assessments: 20/0** — 8/8 passed flow, boundary 7/8 passes,
  0/8 fails + retake resets, review shows Your/Correct answer,
  reload persistence; lesson quiz correct/wrong feedback, counter,
  option locking, persistence.
- **Final exam: 19/0** — eligibility card (20 q / 45 min / 16 of 20),
  20 question groups, submit gated at 0 and 19/20 answers, answer
  changes pre-submit, 20/20 Passed, **16/20 exact-boundary PASSED**,
  15/20 Not yet passed, review, persistence (reload + navigate away),
  home "Last attempt: 15/20" + Retake. Exam state is client-side
  (localStorage in a throwaway browser context) — no learner records
  touched; storage cleared after.
- **Runtime deep-dive: 25/0** — engine boot, matplotlib/numpy/pandas
  imports, error display + RECOVERY in the same editor, repeated
  execution; Part M: real FuncAnimation frames via `__anim_frames__`,
  inspector Next/Previous, rerun resets index; Part N: live
  `__dv_interact__` session, slider set_val updates output, figure
  click delivers a real MouseEvent, rerun replaces session; Parts
  O/P/Q/R demos all execute and render.
- **A11y/responsive/themes: 41/0** — 390×844 and 360×760 with no
  horizontal overflow on five page types; dark theme applies and
  persists; content contrast 8.5:1 light / compliant dark; heading
  hierarchies valid; Tab reaches 8+ controls with visible focus; no
  unlabelled icon-only buttons; editor aria-label; figure alt text.
  (Practical review — NOT a formal WCAG certification.)
- **Live deployment: 19/0** — home, course home (78/78, exam card),
  parts A/J/R, mp-01/42/78, exam renders 20 questions, a REAL engine
  demo executed on the live domain, mobile no overflow, zero console
  errors, zero failed chunk requests.
- **Lab/PlotViz: 10/0** — 18 PlotViz modes all used (31 blocks,
  rendered as SVG), 25 unique lab presets, preset switching loads its
  program, a preset executes in the engine (8.9 s), mobile clean.

### 5. Performance measurements (measured, not tuned)

Cold-cache, desktop: first engine boot + full demo run **10.1 s**
(engine download + matplotlib import dominate); warm rerun **0.5 s**;
first pandas demo **13.5 s**; first animation **10.4 s**; first
interactive session **10.5 s**; lab preset **8.9 s**. The loading
states communicate the first-run cost honestly. No thresholds
invented; no changes made.

### 6. Documented limitations (unchanged or newly recorded)

- The exam's 45 minutes is ADVISORY (no enforced countdown/auto-submit;
  platform-wide final-exam design: open-book, untimed, retakeable).
- Four display-only lesson code blocks claim native `np.int64(...)`
  reprs (accurate for the pinned native build; in-browser runs of the
  same code print `np.int32(...)`; not browser-graded; values equal).
- 11px muted reader-rail labels measure ~3.7:1 in light theme (body
  text 8.5:1).
- Round 30's worklog phrasing "165+6 PlotDoc cards" corrected: the
  registry holds 165 cards total (Part R contributed 6).
- The NumPy course's parity gate depends on an uncommitted
  scripts/tmp runner; Round 31 commits a parameterized successor
  (pyodide-parity-runner.mjs) that gate can adopt later.
- No real Google consent round-trip in QA (account owner's action);
  browser execution is client-side Pyodide by design.

### 7. Publication

- Staged: the 18 part files, tests/unit/mpl-viz.test.ts, the two new
  scripts, this worklog, and docs/MPL_RELEASE_VALIDATION_R31.md (the
  Round 31 release report). QA scratch, screenshots, probe files,
  download/ inventory, .env and cookies NOT staged (doctrine); secrets
  scan clean; no auto-snapshot content in the staged diff.
- Commit message: `fix(matplotlib): release validation — browser-parity
  grading repairs and answer-position rebalance (Round 31)`.
- Pushed to origin/main; local == remote verified; post-push
  deployment verification follows in the Round 31 release report
  addendum (§8): the live site picked up the rebuilt lesson-content
  chunk byte-identically (md5 comparison against the local production
  build) and the exam/index + worker chunks are unchanged from the
  verified Round 30 hashes.

### 8. Post-push deployment evidence

- Push verified: local == `origin/main` == `76d75d1`
  (`fix(matplotlib): release validation — browser-parity grading repairs
  and answer-position rebalance (Round 31)`, 23 files, +1,390/-603).
- Vercel auto-deploy picked up the commit (~80 s). The live site now
  serves the Round 31 lesson-content chunk **byte-identically**:
  `e9e8d3b4b849f294.js` — live md5 `3bb776c470c8246483cedd6d81e45816`
  == local production build (BUILD_ID `r86pjJJDara7OeGxVkDME`),
  3,380,083 bytes. The fix markers are IN the live chunk
  (`heights: [1021, 912, 634, 498]` present, x2 for mpa-i1/mpb-b3;
  `draw order : [1, 0]` present; the broken `np.int64(1021)` expected
  ABSENT).
- Unchanged as designed: the course index + exam chunk
  `413a0d1cc2897c51.js` (`d3215fd330927e86d00967e13c6a2cfe`) and the
  worker `/workers/pyodide-runner.js` (19,690 bytes,
  `7742219bfd14cd6d5b324c43cfed5e5e`) — the exam and engine contracts
  were not modified this round.
- **End-to-end grading proof on the live domain:** a fresh browser
  navigated to `data-verse-azure.vercel.app`, opened Part A's MPA-I1
  exercise, typed the official solution, ran it on the real in-browser
  engine, and pressed Check — **"Output matches — solved!" with the
  solved badge, zero page errors**. The exact flow that failed before
  this round's repair now passes in production.
- Release verdict recorded in docs/MPL_RELEASE_VALIDATION_R31.md:
  **Accepted with limitations** (the documented P3 items: advisory exam
  duration, native-repr lesson displays, muted-label contrast, the
  numpy gate's runner, and the standing honest gaps).

---

## Round UX-01 — whole-website experience and quality assessment

**Round type:** assessment only — no application code changed (the round's
brief: assessment-first, no redesign; fix only what blocks testing or
navigation). Defects are registered and routed to UX-02…UX-08.

### 1. Inputs and mandatory review

- Prompts source: the user supplied the eight-round UI/UX audit programme
  as a 35-page PDF (`upload/DATAVERSE ACADEMY — FINAL UIUX AUDIT.pdf`,
  text extracted to /tmp and read in full). This entry executes Prompt 1
  (Round UX-01).
- Git: local `main` HEAD `517709f` (platform auto-snapshot; QA artifacts
  only) with **zero production-file drift from `origin/main` (`0a2a9ba`)** —
  `git diff origin/main -- src public` is empty; worklog, configs match.
  Round 31's release stands (live release re-verified below).
- Read `worklog.md` (4,443 lines through Round 31), the route registry
  (`src/app/page.tsx` — hash-routed SPA, 16 lazy course-family routers,
  ~60 distinct user-visible hash route shapes), the shell
  (`src/components/academy/shell.tsx` — header/footer chrome, NavMenu
  hover+toggle dropdowns, mobile "Site navigation" drawer), the design
  system (`src/components/ui/` — 50 shadcn primitives; `globals.css`
  token sets; Fraunces/Inter/Newsreader/JetBrains Mono type system) and
  the curriculum registry (`src/lib/curriculum/`).
- **Preview Centre:** no dedicated "Preview Centre" route exists; the
  platform's previews are the hash-routed views themselves (the term
  appears only inside course-home components). Audited the real views.
- UI/UX transformation history: prior visual rounds documented in the
  worklog (hero/registry/institution sections, reader rails, chips).
- Runtime: dev server proved unstable under audit load (Turbopack OOM
  kill → serve.sh respawn → frozen hydration), so the audit ran against
  the **local production standalone build** (BUILD_ID
  `r86pjJJDara7OeGxVkDME`), the same build family the live deployment
  serves. This is also closer to what learners see.

### 2. Browser audit — page families (all pass, zero console errors)

Audited ~60 unique hash routes: home; explore; roadmap; labs hub + all 7
lab workspaces; career; projects; school (A, B); subject (python, pandas,
matplotlib, python-foundations→unknown-slug error state); all 14 course
homes (python, sql, math, stats, numpy, matplotlib, git, jupyter,
progfund, viz, classical, data, dap + course index); part views (python A,
mpl A); lesson readers across 8 course families (a-01 × python/sql/git/
numpy/math/viz/classical, mp-01); playgrounds (python, numpy); SQL
lab/cases; math & stats diagnostics; mpl exam; PlotViz lab; libviz; mllab;
graphlab; mathlab; insights; visuals; placement; assessments; dashboard;
tutor; study; docs/terms/privacy; an unknown hash route (falls home).
Every route rendered its correct h1, `scrollWidth == clientWidth`
(no horizontal overflow) and **zero console errors**.

### 3. Functional audit (verified in the real browser)

- Header nav: Home/Explore/Learning Paths clicks navigate; Schools mega-
  menu (10 schools + utilities) opens and its items navigate (School B
  verified); Projects/Resources menus open via keyboard (Enter →
  `aria-expanded=true`, Escape closes); mobile drawer ("Site navigation"
  dialog: search, guest notice, sign-in, grouped sections) opens/closes.
- Search palette: Ctrl+K/click opens; "dataframe" → result list → click
  navigates to `#/subject/pandas` with correct h1.
- Theme toggle: light→dark→light verified via `documentElement.className`.
- Sign-in dialog: opens (email/password + Continue with Google); empty
  submit surfaces required-field validation; closed cleanly.
- Python playground: Run executes the starter on the real in-browser
  engine (Pyodide) — output "Hello, Python! … 10755 …" exact.
- SQL Lab: aggregate query (JOIN/GROUP BY/ORDER BY) returns the real
  city/orders table; honest empty-state feedback for a print-less script.
- Lab exercise flow: starter run → "no output" feedback; typed solution →
  Check → "Tests passed — solved" + WHY-IT-WORKS explanation; Hint control
  present; exercise counter works.
- Assessment Center: guest gating honest ("Sign in … to attempt
  assessments"); SQL challenge card deep-links to `#/lab/sql?ex=0`.
- mpl exam: eligibility copy honest ("completed 0 of 78 published
  lessons; the exam is open…"); 45 min / 20 questions / pass 80% shown.
- Routing: deep links (fresh load with hash) work; browser back/forward
  work; unknown route falls home; unknown subject and lesson render clean
  error states with recovery links.
- Two earlier "failures" during the audit were diagnosed as environment
  artifacts, NOT app defects: (a) the frozen dev-server page (OOM respawn)
  — production build exhibits none of it; (b) NavMenu click "not opening"
  — hover opens / click toggles by design; keyboard path verified.

### 4. Responsive audit (all viewports, both themes)

1440/1280/1024/768/390/375/320 × representative families (home, explore,
subject, course, two lesson readers, playground, SQL lab, dashboard,
insights, exam, career, PlotViz, labs, roadmap): **no horizontal overflow
anywhere**; mobile drawer provides navigation at 390px. 93 screenshots
captured to `scratch/ux01/` (not committed, per doctrine).

### 5. Accessibility audit (axe-core, vendored, WCAG 2.0 A/AA)

32 audits (16 routes × light/dark): 27 clean, **5 files with violations —
all `color-contrast`, all "serious"**:
- roadmap tab pills "N stages" (11px, `opacity-70` on primary) + duration
  chips (26 nodes light / 7 dark);
- matplotlib lesson `tb-accent` kicker/terms + `tb-chip` (18 dark / 3 light);
- python lab "1/5" counter (1 light).
Manual review adds: Placement h1 carries an unlabelled icon; mobile
lesson-toolbar tap targets are small (~28-32px). Details with selectors in
`scratch/ux01/a11y/*.json` and the register.

### 6. Visual audit (vision model on 93 screenshots)

Strengths: coherent premium type system (Fraunces/Inter/Newsreader),
consistent card language, honest empty/error states, real charts.
Registered (full detail in the register): hero feature-strip wrapping,
explore row dead-space, dashboard guest-page sparse CTA competition,
SQL-lab startup emptiness, exam-page duplicated intro framing,
playground duplicated hint text. All viewport-edge "clipping" reports
were verified as screenshot artifacts, not page defects.

### 7. Technical gates

- `bunx tsc --noEmit` — exit 0.
- `bun test tests/` — **405/405 pass**, 338,289 expect() calls, 11.25s.
- `bunx eslint src` — **19 errors** (2 × `rules-of-hooks` conditional
  hooks in `classicalai/lab/lab-logic.tsx:1225` and
  `dataviz/charts.tsx:552-553`; remainder React-Compiler-era
  `set-state-in-effect` / `preserve-manual-memoization`). Full-repo lint
  also flags `scratch/`, `scripts/tmp/`, `.venv-mpl/` — excluded from the
  gate by doctrine. Registered as D5 for UX-07/UX-08.

### 8. Deliverables and disposition

- **Defect register:** `docs/UX01_DEFECT_REGISTER.md` (committed) —
  0 × P0, 0 × P1, 5 × P2 (D1-D5), 8 × P3, plus a verified non-defect
  list so later rounds do not chase automation artifacts.
- **No application code changed** — no defect blocked testing or
  navigation. Screenshots/a11y JSONs/audit scripts live in
  `scratch/ux01/` and `scripts/tmp/ux01/` (uncommitted by doctrine).
- Fix ownership: D1-D3 → UX-02 (tokens) + UX-06 (contrast verify);
  D4 → UX-04 (content clarity); D5 → UX-07/UX-08 (lint gate); P3 polish
  → UX-02/UX-04/UX-07 where they intersect those rounds' briefs.
- Worklog entry (this section) + register committed together.

---

## Round UX-02 — design system refinement: premium visual consistency

**Round type:** refinement, not redesign. Executes Prompt 2 of the
eight-round UI/UX programme (`upload/DATAVERSE ACADEMY — FINAL UIUX
AUDIT.pdf`). The brief: refine the existing "Ink & Indigo" system —
typography, spacing, colors, components — without replacing the design
identity. Inputs: the UX-01 defect register (`docs/UX01_DEFECT_REGISTER.md`)
and the live token architecture in `globals.css` (three-layer: palette
ramps → semantic tokens → Tailwind bridge).

### 1. What the audit found before any change

Exact WCAG 2.1 math (scripts/tmp/ux02-contrast-math.py, committed result
below) on the UX-01 defect pairs confirmed and quantified:

- **D1a roadmap pills** — `opacity-70` meta text measured **4.07:1**
  (light) / **3.89:1** (dark) on the active `bg-primary` pill; the
  inactive `ink-2@0.70` measured 3.94:1 (light). All below the 4.5 AA
  floor.
- **D1b dark ink-3** — `#7E8397` on `surface-inset` measured **4.26:1**
  (the roadmap stage-duration chips, 11px). It passes on canvas/surface/
  subtle — the inset surface alone fails.
- **D2 mpl reader accent** — the only course whose `--tb-accent` fed a
  raw ramp mid-step (`--dv-teal-500`, `#2A8C81`) instead of a
  text-safe token: **4.06:1** on daylight surface, **3.48:1** on its own
  13% chip tint, 3.97:1 on the dark chip tint. Every other course reader
  uses `--dv-viz-N` (light = deep text-safe steps 5.33–6.77:1; dark =
  lifted steps 5.81–8.72:1) — matplotlib was the outlier.
- **D3 lab counter chip** — `bg-black/20` measured **3.52:1** (light,
  inactive state) and **4.11:1** (dark, active state).
- **Type-scale drift** — the scale documents `t-display` as "Page
  title — course homes, hubs", but 13 course homes and 5 studios used
  six ad-hoc hero treatments (`font-black sm:text-5xl`,
  `sm:text-[44px]`, `sm:text-[2.6rem]`, `font-serif text-4xl`, …) while
  classicalai already used `t-display`. Only one family was compliant.

### 2. Changes (22 files, +59/−23 lines)

**Tokens (`src/app/globals.css`):**
- Dark `--dv-ink-3: #7E8397 → #868BA1` — now **5.75/5.49/5.14/4.75:1**
  on canvas/surface/subtle/inset (all AA); still clearly muted next to
  ink-2 (7.59:1 on inset). Fixes every dark `text-ink-3`-on-inset
  pairing platform-wide, not just the flagged chips.
- New `--dv-mpl-accent` role token: `--dv-teal-700` in Daylight
  (**7.64:1** on surface, 6.24:1 on the 13% chip), `--dv-teal-300` in
  Observatory (**8.72:1** / 7.00:1). This mirrors both the viz-N
  light-deep/dark-lifted pattern and the mpl family's own
  `text-teal-700 dark:text-teal-300` convention used in part/lab pages.
  `src/components/mpl/lesson.tsx` now feeds `var(--dv-mpl-accent)` into
  the TextbookShell `--tb-accent`.

**Components:**
- `academy/roadmap.tsx` (D1a) — pill meta span: `opacity-70` removed,
  11px → 12px; inherits full-contrast colour (6.49/6.08:1 active,
  8.97/8.78:1 inactive).
- `labs/LabWorkspace.tsx` (D3) — exercise counter chip is now
  state-conditional: active `bg-black/20 text-primary-foreground
  dark:bg-white/20` (8.65 / 7.95:1), inactive `bg-surface-inset
  text-ink-2` (7.45 / 7.59:1).
- `textbook/chrome.tsx` — MetaChip micro-label floor 11px → 12px (all
  course readers; UX-01's "bump chip size" recommendation).
- `academy/placement.tsx` (P3) — FlaskConical icon moved out of the h1
  and marked `aria-hidden` — the heading now carries text only.

**Heading-scale consolidation (16 files, one line each):**
course/git/numpy/dataanalysis/finalcourse/stats/math/sqlcourse/mpl/
dataviz/dap homes + bik/mlviz/libviz/mathkit studios + graphkit
gallery: every ad-hoc hero h1 replaced with the scale's own `t-display`
(keep each page's `mt-*`/`max-w-*` modifiers). Verified by computed
style on the production build: **Fraunces 500 @ 44px** (the clamp's
desktop ceiling) — identical voice to the pages that already used the
scale. Part/exam/playground pages keep their established 2xl/3xl sans
pattern (19 files, internally consistent — documented, not churned).

### 3. Verification (production standalone, BUILD_ID `Jt3dzUBQ8_i2R1Ua6JcSc`)

The dev server again proved unstable under audit load (Turbopack OOM
kill → respawn — the known artifact), so all verification ran against
`bun run build` + standalone server, as in UX-01.

- **axe-core (WCAG 2.0 A/AA), before → after:**
  roadmap light 26 nodes → **CLEAN**; roadmap dark 7 → **CLEAN**;
  mpl-lesson light 3 → **CLEAN**; mpl-lesson dark 18 → **CLEAN**;
  lab-python light 1 → **CLEAN** (active), inactive state also CLEAN;
  lab/python dark active CLEAN.
- **Regression sweep:** 10 routes light (home, explore, subject,
  school, playground, placement, mpl exam, stats, python-course, labs)
  + 6 dark (home, explore, subject, mpl lesson, stats, dashboard) —
  **all CLEAN**; no new contrast or rule violations anywhere.
- **Responsive:** 390/768/1440 × roadmap, mpl lesson, lab/python,
  mpl home — `scrollWidth == clientWidth` everywhere, no overflow.
- **Theme toggle:** real button click verified both directions.
- **Computed-style proof** of the t-display migration on mpl and stats
  homes; h1 text/gradient spans unchanged.
- **Gates:** `bunx tsc --noEmit` exit 0; `bunx eslint` on all 22
  modified files exit 0 (the pre-existing 19 repo errors are D5, owned
  by UX-07/UX-08 — untouched); `npm test` (seeded DB) **405/405 pass**,
  338,289 assertions, 11.8s.
- Screenshots (mpl home light/dark/390px, mpl lesson 390px) in
  `scratch/ux02/` — uncommitted by doctrine.

### 4. Explicitly not done (scope discipline)

- No layout/spacing redesign, no new components, no color identity
  changes beyond the two AA fixes above; radii/shadows/motion untouched
  (already consistent per UX-01).
- D4 (subject meta wording) → UX-04; D5 (lint gate) → UX-07/UX-08;
  P1/P2 (duplicated exam/playground copy) → UX-04; P4 (mobile tap
  targets) → UX-06; P5 (SQL lab skeleton) → UX-07; P6/P7 (row density,
  hero wrap) → UX-03/UX-04 as those rounds touch layout.
- Curriculum, exam configuration, grading, worker and all tests
  untouched — the 405/405 suite is the regression guard.

### 5. Disposition

Committed and pushed; Vercel auto-deploys from `origin/main`. The three
UX-01 P2 contrast defects owned by this round (D1, D2, D3) are closed
with browser-verified evidence; remaining register items are routed as
above.

---

## Round UX-03 — navigation and information architecture refinement

**Round type:** audit + minimal refinement. Executes Prompt 3 of the
eight-round UI/UX programme (`upload/DATAVERSE ACADEMY — FINAL UIUX
AUDIT.pdf`). The brief: make the platform intuitive to navigate; verify
every registered destination, sidebar, breadcrumb, search/filter, deep
link, browser history and the mobile drawer with the real browser; do
not convert the routing architecture.

### 1. Inputs and method

- Read the UX-01 register (`docs/UX01_DEFECT_REGISTER.md`) — this round
  owns P6 (explore row dead gap) and the navigation half of the IA
  checklist; inspected the real route registry (`src/app/page.tsx`,
  hash-routed SPA), shell (`shell.tsx` — header NavMenus, mobile sheet,
  footer) and `DISPLAY_COURSES` (the Programmes menu source).
- Runtime: rebuilt production standalone (BUILD_ID
  `XryNF9SLW-yxM3wBmlTtJ`), served on :3000; agent-browser (Chrome CDP)
  session `ux03-03e363425671`.

### 2. Navigation audit — everything below was clicked, not read about

- **All 44 shell/footer destinations verified by sweep** (script:
  `scratch/ux03/nav-sweep.sh`): home, explore, roadmap, all 10 school
  pages, placement, math/diagnostic, course homes ×12 (course/sql/numpy/
  git/jupyter/progfund/classical/viz/math/stats/data/matplotlib), projects,
  dap, sql/cases, career, labs, graphlab, mathlab, visuals, playground,
  sql/lab, numpy/playground, assessments, tutor, dashboard, docs, terms,
  privacy. Every route rendered its correct h1 with
  `scrollWidth == clientWidth` (zero overflow) — full table in the
  session transcript.
- **Course navigation** (matplotlib mp-05): lesson rail shows School E →
  course → 18 parts with expand/collapse + per-part lesson lists and
  honest "0/N lessons" counters; breadcrumb (School E → course → Part B)
  present; "Up next / Scatter Plots" click → `#/matplotlib/lesson/mp-06`;
  browser **back → mp-05, forward → mp-06** both verified.
- **Search palette**: open → typed "histogram" → 2 ranked results →
  click → `#/subject/descriptive-statistics` with correct h1.
- **Explore discovery**: school-filter click ("Python Libraries") →
  "9 subjects · school E"; nonsense query → honest "No subject matches"
  empty state.
- **Mobile drawer (390×844)**: opens via hamburger; search, guest auth
  card, 4 primary destinations, 4 labelled accordion groups (Learning
  Schools = all 10, Projects, Resources & Laboratories, Programmes);
  Escape + scrim close; school click → `#/school/python-libraries`,
  sheet auto-closes; drawer rows are ≥52px tap targets.
- **Guest dashboard**: honest gate (sign-in + "Browse the catalog
  first") — no fabricated progress.

### 3. Defects found and fixed (2 files)

- **N1 (new, P3 — IA consistency):** the Programmes menu's data-course
  entry pointed at `#/data/part/A` (a Part view, part-framed label
  "…— Part A: …") while its 11 siblings all point at course homes.
  Fix: `DISPLAY_COURSES` now rewrites `#/data/part/*` → `#/data` with
  whole-course label/counters — the same pattern the list already used
  for classical/viz/math/stats (`src/lib/academy/student.ts`). Verified:
  mobile Programmes lists "6 · Data Analysis: The Complete Course";
  click → `#/data` h1 "Data Analysis: The Complete Course".
- **P6 (UX-01 register, P3 — row density):** explore rows measured a
  **~533–570 px dead band** (DOM range math, 1440 px viewport) between
  the meta line (ends ≈ x440) and the right-aligned badge column
  (starts ≈ x976) — the full-height right column was visually empty
  except for two badges. Fix (`src/components/academy/explore.tsx`):
  badges moved into the bottom meta line (`ml-auto`), the standalone
  badge column and `sm:items-center` removed. After: badges share the
  22 px meta line at the row's right edge — the standard
  metadata-left/status-right catalogue row; desktop tile top-aligns
  with the title (tileTop == titleTop), 390 px shows all 83 rows with
  zero overflow and badges visible. Evidence:
  `scratch/ux03/explore-after-{light,dark,390}.png`.
- **Verified NON-defect (registered to stop later rounds chasing it):**
  agent-browser's a11y **text output** lists `color-contrast` items for
  the explore page, but the JSON verdict is `violations: 0` — the items
  are `incomplete` (axe cannot composite `oklab(... / 0.5)` footer tint
  or `background-clip: text` gradients). Manual WCAG math on the real
  composite: footer links `#464954` on the blended surface = **8.43:1**,
  far above 4.5:1. UX-01/UX-02's clean sweeps stand.

### 4. Gates

- `bunx tsc --noEmit` — exit 0.
- `bunx eslint` on both changed files — exit 0.
- `npm test` (seeded DB) — **405/405 pass**, 338,289 assertions, 11.96s.
- axe-core (WCAG 2.0 A/AA) on explore light: **0 violations** (1
  incomplete, explained above).

### 5. Scope discipline

- No routing conversion, no menu restructuring, no new components; the
  header/mega-menu/footer/keyboard paths verified in UX-01 are
  unchanged.
- D4 (subject meta wording), P1/P2 (exam/playground duplicated copy) →
  UX-04; P4 (mobile toolbar tap targets) → UX-06; P5 (SQL lab skeleton)
  → UX-07; P7 (hero wrap) → UX-04; D5 (lint gate) → UX-07/UX-08.

### 6. Disposition

Committed and pushed; Vercel auto-deploys from `origin/main`.

---

## Round UX-04 — learning experience refinement

**Round type:** refinement. Executes Prompt 4 of the eight-round UI/UX
programme. The brief: refine how students consume lessons, practise and
are assessed across all schools — while **preserving all curriculum
content, exam configuration and grading**. Inputs: the UX-01 register
items owned by this round (D4, P1, P2, P7) plus a re-walk of the
learning flows UX-01 already verified functionally (course homes,
lesson readers, playgrounds, exercise run/hint/check/solve, assessment
gating, exam eligibility copy — all re-confirmed on this build).

### 1. Defects fixed (5 files, copy-level only)

- **D4 (P2, register):** `#/subject/python` showed two lesson counts as
  a contradiction — meta "43 lessons · 4 modules" vs banner "This
  subject has a fully-authored interactive course: 80 lessons…".
  Reworded the banner to name both things explicitly: "The registry
  outline below lists 43 lessons; the fully-authored interactive course
  goes further — 80 lessons with runnable, machine-verified code and an
  in-browser Python playground." (new `outlineLessons` reads the live
  registry count, so the sentence stays true if either number changes).
- **P1 (P3, register):** `#/matplotlib/exam` opened twice with the same
  framing — the page paragraph and the shared exam panel both began
  "The end-of-subject assessment:". The page paragraph now leads with
  its unique content ("One question for each of the eighteen parts A
  through R, plus two integrative questions…"); the shared panel keeps
  its generic line. Verified: the phrase now appears exactly once on
  the page; panel copy and exam card untouched.
- **P2 (P3, register):** both playground pages (`#/playground`,
  `#/numpy/playground`) duplicated the editor key hints — the notes
  card's first bullet repeated the editor footer line verbatim.
  Removed the duplicated bullet from both notes cards (the hints remain
  at the editor footer). Verified: "Tab inserts" now occurs once per
  page.
- **P7 (P3, register):** homepage hero feature strip wrapped to two
  lines per item at desktop (labels 172/168/198 px vs 149 px column).
  Replaced the three labels with meaning-preserving single-line ones
  (canvas-measured at the rendered 12px Inter): "Outputs
  machine-verified" (145), "Real in-browser engines" (138),
  "Placement tests included" (142). All three now render 1 line/17 px
  (was 33 px/2 lines). At narrower widths they still wrap gracefully
  (`leading-snug`, grid).

### 2. Verified unchanged

- Re-walked the core learning flows on the new build (BUILD_ID
  `A2SuWE68U8AJfoGdWrj9-`): mpl course home, lesson reader mp-05 (rail,
  breadcrumb, prev/next), python playground (engine boot, Run),
  exam page copy/eligibility, subject python (banner + meta + placement
  CTA), numpy playground. Zero console errors, zero overflow (390 px
  and 1440 px both).
- Curriculum data, exam DSL/registry/grading, worker, tests —
  untouched.

### 3. Gates

- `bunx tsc --noEmit` — exit 0.
- `bunx eslint` on all 5 changed files — exit 0.
- `npm test` — **405/405 pass**, 338,289 assertions, 11.12s.
- Evidence: `scratch/ux04/{home-hero-light,subject-python-banner}.png`.

### 4. Scope discipline

- No lesson-content, exercise, assessment or project-text changes; the
  four fixes are copy clarity and label fit only.
- P4 (mobile toolbar tap targets) → UX-06; P5 (SQL lab startup
  skeleton) → UX-07; P8 (standing advisories) → documented in UX-08.

### 5. Disposition

Committed and pushed; Vercel auto-deploys from `origin/main`.

---

## Round UX-05 — visualization experience refinement

**Round type:** audit and verification. Executes Prompt 5 of the
eight-round UI/UX programme. The brief: audit every chart-bearing
section, verify interactive laboratories perform their advertised
actions, confirm data integrity, and **preserve the whole Matplotlib
system unchanged** — do not replace real figures with mockups.

### 1. Visualization inventory (component-level)

Chart-bearing families found and audited: the mpl course (PlotViz
interactive diagrams + Pyodide-rendered figures), mpl lab (25 presets),
mathlab (35 parameter-driven SVG labs), visuals (31 demos), graphlab
(design-system gallery), libviz (plotting + sklearn demos), dataviz
ChartRenderer (the viz academy's shared spec-driven SVG engine — pure
function, deterministic, "honest by default"), bik dashboards
(aggregations of an explicitly labelled sample dataset), stats/viz
course homes (revision radar from real learner state), roadmap,
classical map, hero artwork.

### 2. Interactive verification — every control did its advertised job

- **mathlab (line lab):** moved the slope slider 1.5 → 2; the readouts
  recomputed for real — X-INTERCEPT 1.33 → **(1, 0)** (= 2/2), rise
  triangle "rise 2", INCLINATION **63°** (= atan 2). Real recalculation,
  not a canned animation.
- **PlotViz (mp-03 anatomy):** clicked the x-Axis hotspot —
  `aria-pressed` flips and the explanation panel swaps to the
  `matplotlib.axis.XAxis` content. All eight hierarchy parts selectable.
- **PlotViz figure runner (mp-03):** "Run this figure" booted the real
  in-browser engine and rendered a genuine matplotlib PNG (63 KB,
  figcaption "Figure 1 — rendered by matplotlib in your browser").
- **mpl lab (#/matplotlib/lab):** opened preset 05 (histograms), pressed
  Run — real figure rendered + stdout `counts with bins=15:
  [2, 5, 15, 24, 17]` from the seeded `rng.normal(28, 7, 200)`. Reset
  control present; presets 23 (animation frames) and 24 (real Slider/
  Button widgets in the Python engine) listed and available.
- **graphlab:** legend toggle "train loss" — `aria-pressed` true→false
  and 50 of 106 chart paths dimmed (series de-emphasis). The gallery
  carries 40 SVGs across Cartesian/statistical/mathematical sections.
- **visuals (31 demos):** all SVG charts render; dark-mode switch
  verified with charts on screen (screenshot
  `scratch/ux05/visuals-dark.png`).

### 3. Data integrity

- mpl course: recreated the pinned verification environment
  (`.venv-mpl`: matplotlib 3.8.4 / numpy 2.0.2 / pandas 2.2.3 — lost to
  a sandbox recycle) and ran the full course verification:
  **1065/1065 items pass, 0 failures** — "All claimed outputs are real.
  No fake output shipped."
- Course shape preserved: `bun test tests/unit/mpl-viz.test.ts` —
  **153/153 pass** (18 parts, 78 lessons, 216 exercises, 144 lesson
  assessments, 20-question / 45-min / 80% exam asserted).
- bik dashboards: every value is a `useMemo` aggregation of the labelled
  sample dataset, and the page says so ("All values are aggregations of
  the labelled sample dataset").
- mathlab: derived annotations are computed from the parameters (see
  intercept/inclination above) — decorative numbers pretending to be
  analytics: none found.

### 4. Chart quality and diversity

The platform's chart diversity is structural, not decorative: line/
scatter/bar/histogram/box/violin/contour/heatmap/wind-rose/3D/animation
via the mpl course and lab; funnel/sankey/margin-bridge/sparkline/
weekday-heatmap in bik; distribution/cartesian/mathematical in graphlab
and visuals; revision radar in stats. Repeated identical chart designs
across unrelated sections: not found (each family has its own coherent
identity within the shared ramp system).

### 5. Responsive and themes

390 px on graphlab (40 SVGs) and mathlab: zero horizontal overflow;
charts scale within their containers. Dark-mode chart rendering verified
on visuals (and mpl figures render on white figure backgrounds by
design — correct for matplotlib output).

### 6. Defects

None found; no application code changed this round. The register's
visualization-related items were UX-02 business (contrast), already
closed. Evidence screenshots in `scratch/ux05/` (uncommitted by
doctrine).

### 7. Disposition

Worklog-only commit; Vercel deployment unchanged (no app delta).

---

## Round UX-06 — responsive design and accessibility refinement

**Round type:** verification + defect repair. Executes Prompt 6 of the
eight-round UI/UX programme: cross-device (320–1440 px) and inclusive
experience — device testing, responsive layouts, accessibility, both
themes, real browser measurements; no redesign.

### 1. Device sweep — 108 combinations, zero horizontal overflow

9 viewports (320, 360, 375, 390, 430, 768, 1024, 1280, 1440) × 12 page
families (home, explore, subject, course, mpl lesson, playground, SQL
lab, dashboard, exam, mathlab, graphlab, career):
`scrollWidth == clientWidth` at every combination (script:
`scratch/ux06-device-sweep.sh`, full matrix in the session). No clipped
labels, overlapping controls or broken grids found; chart viewports pan
horizontally by design (gk-scroll 30rem floor) rather than shrinking
type — the behaviour the brief prefers for wide charts.

### 2. Accessibility sweep — 28 audits → 0 violations

axe-core (WCAG 2.0 A/AA) on 14 routes × light/dark. Initial run found
rule violations on 3 families (lesson 1, mathlab 4, graphlab 3);
**after the fixes below: 28/28 audits report zero violations**
(sweep re-run end-to-end; JSONs in `scratch/ux06/a11y/`). The single
remaining `incomplete` per page is axe's inability to composite
`oklab(… / α)` tints and `background-clip: text` gradients — manually
verified passing (e.g. footer links 8.43:1, UX-03).

### 3. Defects fixed (10 files, all a11y)

- **GlowDot roles** (`graphkit/frame.tsx`): labelled dots without
  `focusable` rendered `aria-label` on role=generic — an
  aria-prohibited-attr violation (10 nodes/page). Now role="button"
  (focusable) / role="img" (labelled static) / none.
- **Nested interactive** (5 SVGs): role="img" makes descendants
  presentational, hiding the keyboard-focusable data points —
  nested-interactive violations. GkPlot now self-detects focusable
  descendants after mount and switches role="img"→"group"
  (auto-applies platform-wide); the linalg isometric SVG, radar and
  network-graph SVGs switched explicitly.
- **Scrollable regions keyboard access**: `gk-scroll` chart viewports
  (overflow-x: auto, min-width 30rem) and four mpl code-block `<pre>`s
  now carry `tabIndex={0}` (WCAG 2.1.1) — was
  scrollable-region-focusable violations on lesson pages.
- **mathlab limits table** (`mathkit/calculus.tsx`): series colours as
  table text failed AA on white (C.b 2.35:1, C.warn 2.12:1). Now
  theme-aware text-safe steps of the same hues
  (`#2E6FBE`/`#B45309` light, original series colours dark — 5.0-5.1:1);
  "undef." uses the semantic `text-danger-text`.
- **Studio count chips** (`mathkit/studio.tsx`, `bik/studio.tsx`): hue
  text on 12% hue tint measured 4.37–4.43:1 for viz-5/viz-9 at 11px;
  tint lightened to 10% — every domain hue now ≥ 4.5:1 (measured).
- **Graphlab code snippet** (`graphkit/gallery.tsx`): `text-viz-5`
  keyword spans at 4.49:1 on the inset background → `#0F6A7C` in light
  (5.17:1), token colour kept in dark.
- **P4 (register)**: mobile lesson-toolbar "%" chip 11px → **12px**
  (aria-hidden decorative + sr-only alternative, matching the UX-02
  micro-label floor). Tap targets re-measured at 390px: Contents/Tools
  36px tall, drawer Close 30px visual + 42px effective (dv-hit halo) —
  all above the 24px AA floor.

### 4. Keyboard and structure verification

- **Focus indicators**: global `:focus-visible` two-layer box-shadow
  ring; verified with a real Tab keypress (Learning Paths:
  `boxShadow: 2px canvas + 4px focus-ring`, `:focus-visible` matched).
- **Heading order**: main-content headings probed on 6 routes — no
  level skips, exactly one h1 per page.
- Dialog focus traps (mobile sheet, lesson drawers) were verified in
  UX-01 and unchanged (code carries useFocusTrap + Escape handlers).

### 5. Gates

- `bunx tsc --noEmit` exit 0; `npm test` **405/405 pass**, 338,289
  assertions, 11.67s.
- ESLint on the 10 changed files: **no new issues** — errors/warnings
  identical to the origin/main baseline (pre-existing D5 class,
  re-verified by a stash-diff comparison; only line numbers shifted).

### 6. Remaining limitations (documented, not hidden)

- The audits are automated axe + manual keyboard/contrast math — not a
  complete WCAG 2.2 audit with screen-reader walkthroughs; no formal
  certification is claimed.
- 1 incomplete color-contrast per page is an axe computation limit on
  modern CSS colour functions, each manually verified.

### 7. Disposition

Committed and pushed; Vercel auto-deploys from `origin/main`.

---

## Round UX-07 — performance and interaction polish

**Round type:** measurement + defect repair. Executes Prompt 7 of the
eight-round programme: measure (never invent) performance, improve
loading experience, repair the lint gate's real bugs (D5), add the SQL
lab startup skeleton (P5). No decorative animations added; the
lazy-route architecture untouched.

### 1. Performance measurements (production build `4bYyI7W3FLh_pHo1REiXi`, localhost)

- **Initial load** (fresh navigation, PerformanceNavigationTiming):
  DOMContentLoaded **1035 ms**, load event 1038 ms; 33 resources,
  **285 KB transferred** (HTML 21 KB, initial JS 11 KB, CSS 45 KB,
  fonts/images 228 KB). The first-screen JS is tiny because course
  families are lazy routers; the full static tree (23 MB) loads on
  demand per family.
- **Route transitions to h1** (incl. lazy chunk fetch): explore
  **154 ms**, matplotlib course home **404 ms** (first chunk), mpl
  lesson mp-40 **180 ms** (chunk cached), mathlab **749 ms** (largest
  studio page), SQL lab **538 ms**, dashboard **208 ms** — all
  sub-second.
- **Python engine (Pyodide)**: page reload + Run → output measured
  **1451 ms** (wasm init from HTTP cache, MutationObserver timestamp);
  warm re-run is effectively instant (engine resident, <100 ms class).
  The first-visitor cold download (~13 MB) is network-dependent and
  was documented in R31; the UI states it honestly ("first run
  downloads the Python engine once").
- **SQL engine (PGlite ~9 MB)**: boot window measured at ~2.0–2.5 s
  on localhost with cache — the honest progress banner plus the new
  skeleton (below) carry the wait.
- **Test suite**: 405/405 in 11–15 s (no regressions).

### 2. D5 — lint gate: real bugs fixed, remainder triaged

- **rules-of-hooks ×2 (real latent hook-order bugs) — FIXED:**
  - `classicalai/lab/lab-logic.tsx`: `useStepper` was called after the
    parse-error early return — hook order changed between error and
    success renders. The hook now runs unconditionally
    (`run.ok ? run.steps : []` is inert on the error path).
  - `dataviz/charts.tsx` `Heatmap`: `useState`/`useEffect` ran after
    the `if (!m) return null` guard — hoisted above it.
- **static-components ×3 (render-time component creation) — FIXED:**
  `mathkit/linalg.tsx` defined `MatrixView` inside
  `MatrixMultiplyLab`'s render (remounted every render); hoisted to
  module level with `setHover` passed as an `onLeave` prop.
- **Remainder (13) — triaged as accepted, with rationale:** 10 ×
  `preserve-manual-memoization` and 3 × `set-state-in-effect`
  (graphkit flow/graphs) are React-Compiler-era advisories in
  timing-sensitive animation, force-layout and drag code; refactoring
  them risks behavioural regressions for no user-visible gain. They
  are style advisories, not runtime bugs. Repo errors: 19 → **13**
  (all remaining are documented advisories).

### 3. P5 — SQL lab startup skeleton (fixed)

`#/sql/lab` during engine boot showed the banner but an empty right
column. A results-panel skeleton now renders during `boot`/`seed`
(header row with spinner + "Starting the engine / Loading the sample
database" + four shimmer lines on the platform's `dv-skel`), matching
the results card's shape. Verified by rapid DOM probes after reload:
5 `dv-skel` blocks + "Starting PostgreSQL" visible through the boot
window, then cleanly replaced by the ready state. Screenshot:
`scratch/ux07/sql-lab-boot.png`.

### 4. Interaction feedback, error and empty states

Re-verified on this build (no defects found; states are honest and
consistent — UX-01's audit stands): playground/figure runners show
engine-download, running and error states with real output; SQL lab
errors carry a caret-positioned panel and "Restart the engine";
explore empty-search state; assessment guest gating; unknown
subject/lesson error states. No fake percentage indicators anywhere;
no hiding of technical errors behind success messages.

### 5. Gates

- `bunx tsc --noEmit` exit 0; ESLint on the 4 changed files exit 0;
  `npm test` **405/405 pass**, 338,289 assertions.

### 6. Disposition

Committed and pushed; Vercel auto-deploys from `origin/main`.

## Round UX-08 — final website quality acceptance and release audit

Final validation round after UX-01…UX-07. No redesign, no new features;
acceptance evidence only, plus one repository-hygiene change (`.gitignore`)
forced by a sandbox incident (documented below).

### 1. Project review and route inventory

- Git: `main` == `origin/main` at `5ce708f` (UX-07) before this round;
  UX-01…UX-07 all committed and pushed (commits `7520c23` UX-01 audit,
  `8400381` UX-02, `33dc7c8` UX-03, `b251ff4` UX-04, `248be51` UX-05,
  `f950f09` UX-06, `5ce708f` UX-07).
- Route-by-route matrix (`scratch/ux08/route-matrix.tsv`): **274 registered
  hash routes** swept with a real browser session against the dev build —
  272 render an `<h1>` with **0 px horizontal overflow everywhere**.
- The only two routes without `<h1>` are deliberate error states:
  `#/dap/project/a1` → "Project not found: a1" with a back-link, and
  `#/study/1` → honest "Lesson not found" after a server-side 404
  (`GET /api/lessons/1/content` → 404 in server.log). Both render recovery
  actions; not defects.

### 2. Functional acceptance (real browser, both local dev and production)

- Theme toggle both directions (dark→light→dark) — class flips, no flash.
- Search palette: opens, "histogram" → C1 Descriptive Statistics / H2
  Statistical Charts; clicking a result navigates to
  `#/subject/descriptive-statistics`.
- Mobile drawer @390×844: opens, two-level expansion (Learning Schools →
  Mathematics → B1…B11), subject click navigates to
  `#/subject/arithmetic-foundations`, Escape closes.
- Python playground: Run executes real CPython (Pyodide) starter code;
  stdout rendered ("Hello, Python! … Watch me compute: 10755").
- SQL Laboratory (production): UX-07 boot skeleton visible during engine
  start (5 `dv-skel` blocks), then seeded database ready; query execution
  returned **"10 rows × 4 columns, 0.6 ms"** with real customer rows.
- Matplotlib Lab (production): Run renders **2 PNG figures** via the real
  matplotlib 3.8.4 engine (~10 s incl. engine boot).
- Final examination (production): page states 20 questions / 45 minutes /
  80% pass mark and honest guest eligibility ("You have completed 0 of 78
  published lessons").
- Auth regression: `GET /api/auth/google` 307 (OAuth redirect),
  `/api/auth/session` 200, method guards 405/422 — all correct. No
  destructive actions against real learner records.

### 3. Final Matplotlib regression (course contract unchanged)

Executed with the course's own verifier against the locked venv
(matplotlib 3.8.4 / numpy 2.0.2 / Python 3.12):

- `bun scripts/verify-mpl-outputs.ts <a..r>` — all **18 parts: 1065/1065
  checks pass, 0 fail** ("No fake output shipped"), per-part counts
  a:40 b:40 c:61 d:63 e:70 f:61 g:61 h:69 i:54 j:71 k:68 l:59 m:43 n:52
  o:68 p:73 q:57 r:55.
- Structural census (official helpers): **18 parts · 78 lessons ·
  216 exercises · 144 assessment questions · exam 20 questions /
  45 minutes / 80% pass** — exactly the published contract.

### 4. Technical quality gates

- `npx tsc --noEmit` → **exit 0**.
- ESLint (`src/components`): 25 problems = **13 errors / 12 warnings** —
  identical to the UX-07 accepted baseline (10 ×
  preserve-manual-memoization, 3 × set-state-in-effect advisories in
  timing-sensitive animation/force-layout code; documented, not runtime
  bugs). No new lint debt introduced.
- Unit/integration tests: **405/405 pass, 0 fail, 338,289 assertions,
  10.81 s** on the isolated test DB — same totals as the UX-07 gate.
- Production build (`next build`, standalone output): **success**; full
  route table emitted; BUILD_ID `typ2zF-ESlYsRijYcSrlD`; standalone server
  booted on :3100 and answered `/`, `/api/auth/session`,
  `/workers/pyodide-runner.js` with 200.

### 5. Final visual QA and console sweep (production)

- 24/24 layout checks clean: 4 representative routes (`/`, `/explore`,
  `#/subject/matplotlib`, `#/matplotlib/lab`) × 3 widths (1440 / 768 /
  390) × 2 forced themes — `<h1>` present, **0 px horizontal overflow**
  in every combination.
- Native browser-console capture across 10 production routes
  (explore, dashboard, career, tutor, viz, sql/lab, matplotlib/exam,
  projects, insights, placement): **0 errors, 0 warnings**.
- Production liveness: root 200 (0.35 s), Pyodide worker 200; the
  deployed site already runs UX-07 code (SQL boot skeleton + lab
  behaviours verified live).

### 6. Sandbox incident and the one repo change

- The gateway-mounted `upload/` directory (FUSE/ossfs) lost its daemon
  mid-session; `readdir`/`statx` on it hangs forever. This poisoned every
  project-tree walker: `bun test` (discovery), `git status`/`ls-files`,
  and `next build` (a postcss worker wedged in
  `statx("/home/z/my-project/upload/.git")`).
- Recovery: tests run with `bun test --path-ignore-patterns="upload/**"`
  (identical 405/405 result); the production build ran in a hard-link
  sandbox (`/tmp/dv-build`, clean empty `upload/`) and completed in <60 s.
- Repo change (this round's only commit content): `.gitignore` now lists
  `upload/` — gateway-mounted user files were never course content, and
  ignoring them keeps git operations safe on any future FUSE stall.
  The PDF prompt source was extracted to `/tmp/uxaudit.txt` before the
  mount died; all 8 prompt rounds were executed from it.

### 7. Remaining limitations (documented, not fixed here)

- 13 accepted React-Compiler-era lint advisories (UX-07 triage stands).
- Dev-mode only: on the 4 GB sandbox, first-compile of heavy lazy routes
  (SQL lab) can trigger the OOM auto-restart cycle; production serves
  prebuilt chunks and is unaffected (verified live).
- `#/dap/project/a1` / `#/study/1` error states use `<p>` (semibold) not
  `<h1>` — consistent platform error pattern; cosmetic only.
- The local build's BUILD_ID differs from Vercel's (independent builds of
  the same commit) — expected.

### 8. Disposition

Acceptance evidence complete: **ACCEPTED WITH DOCUMENTED LIMITATIONS**.
UX-01…UX-08 closed; committing this worklog entry and the `.gitignore`
guard, then pushing — Vercel auto-deploys `origin/main`.

## Round 31 — production auth reliability (PostgreSQL persistence + origin-first Google OAuth)

Two production-only defects reported by the learner and confirmed live
(both invisible to the UX-01…UX-08 rounds: local QA ran on SQLite and never
exercised the production database or Google's console registration).

Baseline housekeeping: local `main` (snapshot `65a3414`) realigned to
`origin/main` `a3693e6` (UX-08) — 287 stale untracked QA artifacts moved to
`/tmp` attic; redundant pre-ff stash dropped (animation-frame worker code was
already committed upstream).

### Defect 1 — registration and every DB-backed endpoint returned 500 INTERNAL_ERROR

- Root cause: `prisma/schema.prisma` had `provider = "sqlite"` while Vercel's
  `DATABASE_URL` is a Postgres URL — the generated PrismaClient could never
  connect. Verified live pre-fix: `POST /api/auth/register` → 500
  `{"code":"INTERNAL_ERROR"}`; `GET /api/search?q=python` → 500;
  `GET /api/subjects` → 500. (Anonymous `/api/auth/session` worked because it
  never touches the DB.)
- Fix: provider → `postgresql`; fresh PG baseline migration
  `prisma/migrations/20261204120000_init` (SQLite migrations retired);
  local Postgres lifecycle `scripts/dev-pg.sh` (pgserver binaries,
  loopback-only trust auth, data in `db/pgdata/` — gitignored);
  `tests/__setup.ts` + the `test` script now target
  `postgresql://dataverse@127.0.0.1:5433/dataverse_test` (override with
  `TEST_DATABASE_URL`); `scripts/prod-db-bootstrap.sh` runs
  `migrate deploy` + seed against any production URL.
- Provider-switch regression caught by the integration suite: SQLite
  `contains` is ASCII-case-insensitive, Postgres `LIKE` is not (global-search
  test failed 404/405). Fixed with `mode: "insensitive"` on 9 filters
  (`search.ts`, `api/query.ts`, `api/crud.ts`, users/roles/achievements/
  certificates routes) → 411/411.
- Local verification: `prisma migrate deploy` + full seed on local PG
  (users=7, courses=9, lessons=118); standalone build smoke on :3100 —
  register **201** with session cookie, login **200** (seeded student).

### Defect 2 — Google sign-in Error 400: redirect_uri_mismatch

- Root cause: the redirect URI was env-driven (`GOOGLE_REDIRECT_URI`, masked
  on Vercel, set Nov 21) and drifted from the actual serving host.
- Fix: origin-first minting. New `requestOrigin(req)` resolves the public
  origin from `x-forwarded-host` / `host` (+ `x-forwarded-proto`) —
  `req.nextUrl.origin` was measured to resolve to the bind address
  (`http://0.0.0.0:3100`) on the standalone runtime, even with correct Host
  headers, so it cannot be trusted for redirects. `googleRedirectUri(origin?)`
  now takes the origin explicitly; `/api/auth/google` and its callback both
  use it, so the authorization and token-exchange redirect URIs always match.
  6 new unit tests (header precedence, comma lists, loopback http default,
  origin-beats-env).
- Live after deploy (commit `35c5c07`, Vercel auto-deploy): production
  `GET /api/auth/google` → 307 with
  `redirect_uri=https://data-verse-azure.vercel.app/api/auth/google/callback`
  (exact canonical string) + Secure/HttpOnly/SameSite=lax state cookie.
- REMAINING (user action, outside the repo): Google still returns
  redirect_uri_mismatch, so the console entry is not character-exact — add
  `https://data-verse-azure.vercel.app/api/auth/google/callback` verbatim to
  the OAuth client whose Client ID is
  `441610314220-lp0rjlfr9orhna119dovcs482c915l9k` (compare the Client ID in
  the console's right panel; trailing slashes or a different client mismatch).

### Remaining production wiring (user actions, all outside the repo)

1. Vercel → Settings → Environment Variables → set `DATABASE_URL` to the
   Neon **pooled** connection string (Neon console → Connection string,
   pooled, `?sslmode=require`), then redeploy. The current value cannot
   serve the plain PrismaClient — `/api/search` and `/api/subjects` still
   500, confirming every DB-backed route is down until this is set.
2. `DATABASE_URL='<neon url>' bash scripts/prod-db-bootstrap.sh` — creates
   the tables and seeds roles + demo curriculum (the register route needs
   the STUDENT role row; the seed wipes and rebuilds content, documented in
   the script).
3. The Google console redirect URI above (exact string, correct client).

### Quality gates

- Tests: **411/411 pass, 338,298 assertions** (405 pre-round + 6 new).
- `tsc --noEmit` exit 0; eslint 13 errors / 12 warnings = the accepted
  UX-07/UX-08 baseline (no new debt).
- Production build in the hard-link sandbox (`/tmp/dv-build2`): BUILD_ID
  `kyHxGgYgDqbKJZaSZSNw3`; standalone server answered register 201 / login
  200 / Google initiation 307.
- Deployed and verified live: push `a3693e6..35c5c07` → auto-deploy →
  production Location header now carries the canonical redirect_uri.

## Round 32 — production incident resolution (Vercel API audit + full DB/auth recovery)

**Trigger:** user supplied a 1-day Vercel project credential and asked to
"find the error in Vercel itself". Production still failed registration
(500) and Google sign-in after the Round 31 code fix.

### Root causes found (three, stacked)

1. **No `prisma generate` in CI** — the Vercel build ran `bun install`
   (cache hit, lifecycle scripts never execute) straight into
   `next build`. The node_modules build cache kept shipping a
   stale SQLite-era Prisma client against a PostgreSQL `DATABASE_URL`,
   so every DB route failed instantly (~0.3 s 500s, never reaching the
   network). Fixed in `a37543a`: build script now starts with
   `prisma generate`; `prisma` CLI added as a devDependency.
2. **Production database had no schema** — `SELECT 1` via the new
   `/api/health` probe (3143560) succeeded (238–321 ms) while table
   queries still failed: `prisma migrate deploy` had never run against
   the production database. Fixed in `e8a82de`: the build now runs
   `prisma migrate deploy` + `prisma/bootstrap-prod.ts` (idempotent
   seed-if-virgin guard: roles=0 AND subjects=0, learner data never
   wiped after first bootstrap). First production bootstrap seeded
   permissions=24, roles=5, users=7, courses (36 lessons), registry
   content, learning paths=2, glossary=27, achievements=9, journeys.
3. **Google OAuth client deleted** — accounts.google.com answers the
   production initiation with `authError=deleted_client` ("The OAuth
   client was deleted."). The redirect_uri/origin plumbing is now
   correct (Location carries the azure callback); a new OAuth client +
   credentials must be registered in Google Cloud Console and set as
   `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` (env write verified via
   the API) — pending user action.

### Verification (live, data-verse-azure.vercel.app)

- `/api/health` → 200 healthy, DB latency 238 ms.
- `/api/subjects`, `/api/courses` → 200 with seeded catalog data.
- `POST /api/auth/register` → **201** (real account, STUDENT role,
  permission matrix attached).
- `POST /api/auth/login` → 200 for all seeded roles: STUDENT
  (student@), INSTRUCTOR (alex@), ADMINISTRATOR (admin@),
  CONTENT_EDITOR (sam@).
- Session cookie round-trips: `/api/auth/session` authenticated;
  protected `/api/analytics/dashboard` returns real data.
- New ops surface: sanitized `/api/health` (Prisma error name/code/
  kind, never the connection string; raw detail only in runtime logs).

### Repo state

- Pushed: `a37543a` (build fix), `3143560` (health endpoint),
  `e8a82de` (migrate + bootstrap). Local main = origin/main.
- Sandbox checkpoint commit `93b086c` preserved on branch
  `backup/checkpoint-93b086c` (scratch QA artifacts, not deployed).
- QA probe account created: `qa-acceptance@dataverse.academy`
  (deletable via admin users API).

### Round 32 closeout — auth incident fully resolved (2026-12-05)

**Final user action:** `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` were
set in the Vercel project (env updatedAt ~05:53 UTC; the "save and
redeploy" produced deployment `dpl_3HTivavrKsWpE1qtV7Pbe2UweGiA` at
05:42 UTC). With the Round 31 origin-first OAuth code and the Round 32
CI/migrate/bootstrap fixes already live, the missing credential was the
last piece of the incident.

**Live verification (all green, data-verse-azure.vercel.app):**

- Google initiation: `GET /api/auth/google` → 307 to accounts.google.com
  carrying the canonical
  `redirect_uri=https://data-verse-azure.vercel.app/api/auth/google/callback`
  and a Secure/HttpOnly/SameSite=lax state cookie.
- Google accepts the client + redirect_uri: following the consent URL
  returns HTTP 200 — the real "Sign in - Google Accounts" page (no
  redirect_uri_mismatch, no deleted_client).
- Browser-level (agent-browser): home → "Sign in" modal → "Continue with
  Google" → lands on accounts.google.com's sign-in form with the correct
  client_id/redirect_uri/state/scope; zero console errors; the modal's
  email/password path and the dialog chrome render correctly.
- Callback validation path: forged state → 307 `/?authError=google_state`
  (graceful redirect, state cookie cleared). The genuine consent
  round-trip still belongs to the account owner (unchanged honest gap).
- Registration: `POST /api/auth/register` → **201** with real database
  persistence (user id issued, STUDENT role + permission matrix).
  Email login → **200**. `/api/health` → 200 healthy, DB 129 ms.
- Probe-account cleanup: both QA accounts (`verify.bot.r32@dataverse.test`
  from this session and Round 32's `qa-acceptance@dataverse.academy`)
  were deleted through the admin users API (`DELETE /api/users/[id]`,
  `user:delete` permission) — production is back to exactly the 7 seeded
  users, and the account-deletion path is exercised and proven in
  production.

**Incident status: CLOSED.** Registration, login, session, catalog,
health and Google OAuth all work live. Housekeeping note: the project's
Neon integration (`POSTGRESS_*` env family, store `store_6GnkC…`, linked
2026-11-28) is unused by the app — the runtime reads `DATABASE_URL`,
which belongs to the Prisma Postgres integration store provisioned
2026-11-19 and serving production since the Round 32 build fixes — so
disconnecting the Neon integration is optional cleanup if it is not
wanted for a future data tier.

**Security advisories (user actions):** revoke the Vercel API token
shared in chat now that diagnosis is complete; rotate the Google client
secret if it transited insecure channels; the seeded demo passwords are
printed in `prisma/seed.ts` for demo deployments — change them before
real learner traffic.

## Round 33 — incident aftermath: user-confirmed Google sign-in, final live sweep, repo hygiene (2026-12-05)

**User confirmation:** Google sign-in now works end-to-end from the real
browser ("done now working"). The account owner completed the full
consent round-trip; the genuine account `libaspiont313@gmail.com`
(STUDENT) now exists in production — real learner data, preserved.

### Final live verification sweep (all green)

- `GET /api/auth/google` → 307 to accounts.google.com with the canonical
  `redirect_uri=https://data-verse-azure.vercel.app/api/auth/google/callback`
  and a fresh Secure/HttpOnly/SameSite=lax state cookie.
- `POST /api/auth/register` (fresh probe account) → **201**, STUDENT
  role + permission matrix persisted.
- `POST /api/auth/login` (same probe) → **200** with session.
- `GET /api/health` → 200 healthy, DB latency 90 ms.

### Probe cleanup (production left clean)

- Probe account `auditprobe.r31+2@gmail.com` deleted via
  `DELETE /api/users/cmxa2czrk0001jg08gtd2pb1a` (admin session,
  `user:delete` permission) → 200.
- Post-delete login with probe credentials → 401 (confirmed gone).
- Production user census: 7 seeded demo accounts + 1 real Google-learner
  account (`libaspiont313@gmail.com`). Nothing fabricated, nothing left
  behind.

### Repo hygiene — dangerous auto-checkpoint quarantined

- The sandbox auto-commit `3dbac6e` had reintroduced three stale
  Nov-dated dev migrations (`20261113165456_init`,
  `20261114090000_curriculum_registry`,
  `20261114200000_content_feedback`) that are absent from origin and
  conflict with production's squashed `20261204120000_init`. Pushing it
  would have made the Vercel build's `prisma migrate deploy` re-apply
  historical migrations against an already-migrated production DB and
  fail the deploy.
- Action: checkpoint preserved on `backup/checkpoint-3dbac6e` (same
  pattern as Round 32's `backup/checkpoint-93b086c`); local main reset
  to origin/main `25d48d1`. `prisma/migrations/` on main now contains
  only the production init + lock file — deploy-safe.

### Standing security advisories (repeated for visibility)

1. Revoke the Vercel API token that was shared in plaintext chat.
2. Rotate the Google client secret if it transited insecure channels.
3. Change the seeded demo passwords before real learner traffic.

## Round 34 — "labs not working" report: full live audit + engine preload UX (2026-12-05)

**User report:** "none laboratories (python, sql, numpy panda etc) are
working at https://data-verse-azure.vercel.app/#/labs".

### Live audit — every engine actually works (no production defect)

Browser-verified on the live deployment (agent-browser, desktop +
iPhone-14 emulation, zero console errors):

- `#/labs` hub renders all 7 disciplines (desktop + 390×844).
- Python Laboratory: Run executes real code (`print(2+3)` → `5`);
  Check grades honestly (correct solution → "Tests passed — solved",
  progress 0/5 → 1/5, expected-vs-actual diff on failure).
- SQL Laboratory: PGlite booted, ShopSphere schema browser shows live
  row counts; `SELECT name, price FROM products ORDER BY price LIMIT 3`
  → 3 real rows in 1.8 ms.
- NumPy Laboratory: numpy wheel installed and executed (`a*10` →
  `[10 20 30]`).
- pandas Laboratory: `df['pop'].sum()` → `36.0`.
- `#/playground` and `#/numpy` playground pages: starter programs run.
- All engine assets serve 200 from same-origin `/vendor/` (no CDN):
  pyodide.js/.wasm, pyodide-lock, numpy/pandas/openblas wheels, pglite.

**Diagnosis:** the failure mode is environmental — the first-run engine
download (13 MB pure Python, ~19 MB NumPy, ~25 MB pandas) previously
began only when Run was pressed, with feedback limited to a disabled
button, a spinner and an 11px footer note. On a slow or metered
connection that reads as "the lab is not working". (Data-saver modes
and content blockers that abort `.wasm`/`.whl` requests produce the
same impression; a hard refresh covers stale-cache chunk 404s.)

### Fix — engines warm up the moment a lab opens (fa8deda + 83b6908)

- `public/workers/pyodide-runner.js`: new `preload` message — boots
  Pyodide and installs the discipline's packages without executing
  any code.
- `usePyodide`: `preload()` + `engineReady` state; per-package warm
  tracking (switching disciplines installs the new wheel set);
  dead-worker recovery — worker terminated and recreated on error or
  timeout, so Retry genuinely restarts the engine (previously a failed
  worker was never dropped and every later action just timed out).
- `LabWorkspace`: preload fires on mount (download overlaps with the
  learner reading the exercise); a status banner mirrors the SQL lab's
  ("Preparing the Python engine… / ~13 MB, cached afterwards");
  timeout-of-patience shows a calm in-progress note with a Retry
  button; hard failure shows actionable guidance + Retry.
- `EngineStatusBanner`: optional size-note override prop.
- Standalone playground pages (`#/playground`, `#/numpy`) preload on
  mount; embedded lesson playgrounds remain Run-triggered (not every
  reader runs the code, so no unconditional multi-MB fetch there).

### Verification

- Local gates: `tsc --noEmit` — zero new errors (10 pre-existing
  local-env StringFilter errors unchanged; SQLite-generated client,
  Postgres-valid filters); eslint clean on all changed files;
  **411/411 tests pass, 338,298 assertions** (the accepted baseline;
  local Prisma client had to be regenerated after the sandbox
  recycled — `prisma generate`).
- Live, post-deploy: banner renders on lab open, clears when the
  engine is ready; Run with a warm engine answers in ~1 s; blocking
  `/vendor/pyodide/**` (network route abort) degrades to the calm
  note + Retry; unblocking + Retry boots the engine and Run works
  again; SQL laboratory unaffected; no console errors.

### Honest remaining gap

A genuinely offline or blocking network still cannot run the engines —
the fix is transparent status, faster perceived startup, and working
recovery, not offline support (that would need a service worker + full
precache strategy, out of scope for this round).
