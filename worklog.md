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
