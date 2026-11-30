# Matplotlib Course — Part Authoring Brief (read me fully before writing a line)

You are authoring ONE part file of "Matplotlib: The Complete Course" for DataVerse
Academy: a complete, exhaustive matplotlib course where **every important
function gets a full reference card**, **every hard structural idea gets an
interactive visualization**, **every claimed output is machine-verified
real**, and **the learner can render every figure in their browser**.

Your task ID and part letter are in your task prompt. You write exactly one
file: `src/content/matplotlib/part-<letter>.ts` (lowercase letter), replacing
the placeholder completely.

## 0. Read these files first (non-negotiable)

1. `src/lib/mplcourse/types.ts` — the content contract (Lesson, MplBlock,
   PlotDocBlock, PlotVizBlock, PlotDemoBlock, Exercise, MplMiniProject,
   MplPart).
2. `src/content/matplotlib/part-a.ts` — the EXEMPLAR part from the course
   (same teaching rhythm, depth and quality bar — match it; adapt the block
   kinds to matplotlib's as described below).
3. `scripts/verify-mpl-outputs.ts` — the verifier you must satisfy (top
   comment documents the AUTOFILL convention and every structural rule).
4. `src/components/mpl/PlotViz.tsx` — ONLY its top doc-comment and the mode
   prop shapes, so your plotViz blocks fit the component.

## 1. The verification environment (memorize)

- Code runs with `/home/z/my-project/.venv-mpl/bin/python` (Python 3.12,
  **matplotlib 3.8.4, numpy 2.0.2**) — the EXACT build the in-browser
  Pyodide engine runs (vendored wheel matplotlib-3.8.4). Verify API behavior
  against this build, never against memory or docs.
- The verifier wraps any snippet that mentions matplotlib with
  `import matplotlib; matplotlib.use("agg", force=True)` FIRST — so pyplot
  imports work headless. NEVER call `plt.show()` in course code (it is a
  no-op headless and is not the browser's rendering path; the browser
  renders via savefig). Teach plt.show() only in prose.
- Verify loop (from `/home/z/my-project`):
  1. `MPL_PYTHON=/home/z/my-project/.venv-mpl/bin/python bun scripts/verify-mpl-outputs.ts --fix <LETTER>`
     — runs every block, fills real outputs into the file.
  2. Fix any code the verifier reports as crashing (it never invents fixes
     for crashes). Iterate until "Failed: 0".
  3. `bun scripts/verify-mpl-outputs.ts <LETTER>` — must print
     "All claimed outputs are real." Run it TWICE; both runs must be green.
- You may test any snippet directly:
  `.venv-mpl/bin/python -I -c '...'` or heredoc a file and run it.
  ALWAYS print() your results — the verifier compares stdout.

## 2. The AUTOFILL convention (the heart of authoring)

- Any output you do not want to hand-type is the exact double-quoted
  placeholder: `output: "AUTOFILL"` (code blocks), `exampleOutput: "AUTOFILL"`
  (plotDoc cards), `expectedOutput: "AUTOFILL"` (exercises).
- `--fix` replaces each placeholder with the real stdout, in file order.
- NEVER write the literal key+placeholder string anywhere else: not in
  comments, not in prose, not in table cells — the fixer patches the FIRST
  textual occurrence and a stray match scrambles every fill after it.
- Exercise `expectedOutput` may be OMITTED entirely for
  figure-only exercises (no Check button then) — prefer to always provide
  one by having the solution print something checkable (axis limits, tick
  labels, counts, values).
- Hand-written outputs are allowed but verified byte-for-byte; prefer
  AUTOFILL.

## 3. Hard rules (the verifier enforces these)

1. **Determinism**: every claimed output must be reproducible run-to-run.
   FORBIDDEN in verified blocks: raw timings, memory addresses, `id()`,
   unseeded randomness, dict/set iteration order with hash randomization.
   Seeded `np.random.default_rng(0)` IS deterministic — allowed. Never
   claim exact speedup numbers as verified output; print stable facts
   (booleans, conservative rounded ratios computed in the same run) or use
   `lang: "text"` display blocks.
2. **tryIt blocks** must run cleanly (exit 0) under the venv unless
   `expectError: true`. tryIt code may import only: matplotlib, numpy,
   pandas, math, io, datetime, random, statistics, itertools, functools,
   collections, string, time. It also runs in a browser sandbox: no
   `input()`, no file system, no `plt.show()`.
3. **expectError / starterExpectError / exampleExpectError** must be the
   EXACT final error line produced by matplotlib 3.8.4 (e.g.
   `ValueError: x and y must have same first dimension, but have shapes (5,) and (4,)`). Run the code to
   get the real line; never guess.
4. **No `lang: "repl"` blocks.** Use `lang: "python"` code blocks with
   print() — they get AUTOFILLed.
5. **plotDoc cards**: `example` must be self-contained (imports included)
   and run cleanly headless, or crash exactly as declared in
   exampleExpectError. Every card MUST have `exampleOutput: "AUTOFILL"`
   (or the real output). Cards print something (inspection prints) — a card
   whose example prints nothing gets no verified-output block; prefer
   examples that print real values (limits, ticks, artist properties).
6. **plotDemo blocks**: the code MUST create at least one figure (the
   verifier counts Figure constructions after running it) and run cleanly
   headless. Keep `output` empty/omitted OR make the demo print 1-4
   inspection lines (then `output: "AUTOFILL"`). The demo's `figureNote`
   describes what to look for in the rendered figure — be specific about
   the visual (shape, colors, spacing, what changes).
7. **plotViz blocks** are display-only for the verifier but structurally
   checked: `colormap`/`colorblind` need colormap names from the real
   extracted set (viridis, plasma, inferno, magma, cividis, Greys, Blues,
   coolwarm, RdBu, seismic, BrBG, PiYG, tab10, Set2, Dark2, hsv, twilight,
   terrain, jet); `scale` needs dataRange hi>lo (positive lo for log);
   `subplots` presets must be sane grids; `anatomy`/`coordinates` need
   content. Use plotViz to teach STRUCTURE (anatomy, grids, ticks, colors,
   transforms) — use plotDemo to teach RENDERED FIGURES.
8. **Project starter** (and `solution` if provided) must run cleanly under
   the venv AND create at least one figure (except Part A's starter may
   start from an empty canvas with TODO markers as long as it runs).
9. Lesson content minimums: blocks >= 5 per lesson, objectives >= 3,
   terms >= 3, mistakes >= 2, takeaways >= 3, quiz >= 2 questions,
   `why` >= 200 characters.
10. Every quiz question: 3-4 options, EXACTLY ONE correct, every option has
    meaningful feedback text, plus a takeaway explanation. Wrong options
    must be plausible (common misconceptions), not jokes.
11. Lesson slugs are pinned per part by the verifier's SYLLABUS table —
    your task prompt lists them. Exercise ids: `<mpx>-b1..b4` (beginner),
    `<mpx>-i1..i4` (intermediate), `<mpx>-a1..a4` (advanced) where `<mpx>`
    is "mp"+your part letter (e.g. part B → "mpb-b1"). 12 total, in tier
    order in the file. Quiz ids: `<lessonslug>-q1..`. Assessment ids:
    `<mpx>-as-1..8`.
12. Part-level: 8 assessment questions, one mini project with brief >= 200
    chars, 5-8 requirements, 5-8 steps, runnable starter, concepts list,
    optional extension, optional verified `solution` (provide it whenever
    the project's output can be checked by stdout).
13. Language: English (US). No emojis. Inline markdown in prose is allowed:
    `code`, **bold**, *italic*.

## 4. Quality bar (what made the pandas course good — keep it)

- **Voice**: warm, precise, zero fluff. Talk to ONE learner. Every lesson
  opens with a plain-English grounding (analogy or everyday scene), not a
  spec sheet. Progressive disclosure inside every lesson: intuition ->
  concept -> code with verified output -> figure demo or interactive
  visualization -> practice (tryIt) -> wrap-up.
- **No fake output anywhere.** If you cannot verify it, don't claim it.
- **Every function that names the part's topic gets a plotDoc card** (your
  task prompt lists a minimum; exceed it when natural). Cards must have:
  purpose (1 sentence) + purposeDetail (the why-paragraph), signature (the
  REAL signature — check with
  `.venv-mpl/bin/python -I -c "import matplotlib.pyplot as plt; help(plt.subplots)"`),
  params (the important ones, honest types, examples), returns, a runnable
  example with `exampleOutput: "AUTOFILL"`, 1-3 common mistakes (real
  beginner traps for THAT function), 2-4 related functions with one-line
  relations, 2-3 practical applications, optional notes.
- **plotDemo usage**: at least 2 per part (task prompts may require more) —
  a rendered figure teaching the lesson's core visual. The code shows the
  canonical spelling; `figureNote` tells the learner exactly what to look
  at. Demos must be SHORT (10-25 lines) and self-contained.
- **plotViz usage** (see PlotViz modes): `anatomy` for the
  Figure/Axes/Axis/Artist hierarchy; `subplots` for grid layouts and
  sharex/sharey; `scale` for limits/log ticks; `colormap` for map choice
  with measured lightness curves; `colorblind` for accessibility; 
  `coordinates` for data vs axes vs figure transforms (annotation work).
  Captions teach. Do not force a plotViz where a plotDemo teaches better.
- **Cross-references** use lesson slugs in prose ("Part D", "mp-15")
  sparingly but accurately.
- Numbers in prose MUST match the verified outputs next to them.
- Datasets: small (<= 12 rows visible), realistic, REUSED across lessons
  within your part. Suggested continuities (echo the course's spine world):
  the Durian Delight fruit stand (cities: Colombo/Kandy/Galle/Jaffna;
  products: durian/mango/pineapple; weekly orders 94-510), exam scores,
  sensor readings over time, a tiny products/prices catalog. Keep numbers
  consistent when you reuse them.
- **Version honesty**: this course pins matplotlib 3.8.4. If you mention
  behavior that differs in other versions, verify against 3.8.4 and say so
  in `notes` when it matters.

## 5. Browser-parity constraints (your code also runs in Pyodide)

- The in-browser engine is the SAME matplotlib 3.8.4 + numpy 2.0.2, so
  stdout matches. BUT: no file system (no savefig("/tmp/x.png") in tryIt/
  exercises — build figures and print inspection values instead), no
  `plt.show()` windows, no animation writers (FuncAnimation is taught in
  Part N via code that RUNS but is only watched as frames/arrays — follow
  that part's task spec), no mpl_toolkits.mplot3d issues (it IS bundled
  with matplotlib — 3D code runs fine).
- pandas IS available in the browser engine (Part K may use it in tryIt and
  exercises: packages already include matplotlib; pandas loads on demand).

## 6. How to write the file (practicalities)

- The file is large (target ~2600-3400 lines). Write it in 2-4 chunks:
  first `Write` the header + first lessons, ending with a sentinel comment
  `// __TAIL__` inside the lessons array; then `Edit` to replace the
  sentinel with the next chunk; repeat. Finish with exercises, assessment,
  project.
- Import: `import type { MplPart } from "@/lib/mplcourse/types";`
- Export const name: `PART_B` .. `PART_R` (uppercase letter). The course
  spans Parts A–R (18 parts, 78 lessons).
- Template literals: python code with `${` would break the template string
  — python f-strings use `{x}` (safe); NEVER write `${` in code. Watch out
  for python format strings like f"{x}" (safe) but not f"${x}" (banned).
- Your file must lint: check with `bunx eslint src/content/matplotlib/part-<letter>.ts`
  (catches syntax + unused vars). `bunx tsc --noEmit` may show errors from
  OTHER agents' mid-write files — only yours matter to you; report the rest.
- Do NOT touch any other file. Do NOT add your part to index.ts — the
  integrator does that.

## 7. Definition of done (report all of these)

1. `bun scripts/verify-mpl-outputs.ts <LETTER>` run TWICE, both green
   ("All claimed outputs are real").
2. `bunx eslint src/content/matplotlib/part-<letter>.ts` clean.
3. Lesson slugs match the pinned syllabus exactly (the verifier checks).
4. plotDoc, plotViz and plotDemo counts meet the minimums in your prompt.
5. All 12 exercises + 8 assessment questions + 1 project present.

Report back: line count, lessons, plotDoc count, plotViz count, plotDemo
count, exercises, verification totals (items checked / passed), and any
deviations.
