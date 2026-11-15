# TASK E — FINISH part-e.ts (lessons e-03, e-04 + 12 exercises + 8 assessment + project)

Task ID: **E**. You are finishing `src/content/numpy/part-e.ts` of the NumPy
course (a previous agent authored the header + lessons e-01 and e-02, then
stopped — the file is 1,082 lines and ends with a `// __TAIL__` sentinel
inside the lessons array; the exercises/assessment/project fields are still
the placeholder empties). Read `agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST
and follow it exactly; this file only pins the specifics.

## Current state of the file

- Part header (letter/title/tagline/description) is set. Lessons **e-01**
  and **e-02** are written (skim them for tone and to avoid repeating
  yourself; do not rewrite them). Their AUTOFILL outputs are NOT yet filled
  (~15 real AUTOFILL placeholders pending).
- Your job, in order:
  1. Replace the `// __TAIL__` sentinel with lessons **e-03** and **e-04**.
  2. Replace the empty `exercises` / `assessment` / placeholder `project`
     after the lessons array.
  3. Run `bun scripts/verify-numpy-outputs.ts --fix E` — fills ALL pending
     AUTOFILL placeholders (e-01's, e-02's + yours) in file order; fix any
     crashes it reports.

## Part metadata (use these, then write the description in the same voice)

- letter: "E"
- title: "Broadcasting and Vectorization: Thinking in Arrays"
- tagline: "The stretching rule and the loop-killer — the two ideas that make NumPy feel like magic"
- description: 3-6 sentences covering: the broadcasting rule learned once
  (right-align, equal-or-one, stretch), the everyday patterns it powers
  (normalize columns, add a bias vector to a whole batch, outer products,
  pairwise distances), vectorization as a way of thinking (turn loops into
  array expressions, replace if-chains with where), and ufuncs — the
  machines behind every operator, with their reduce/outer/accumulate
  methods. Mention that every claim is machine-verified.

## The pinned syllabus (verifier-enforced)

`E: ["e-01", "e-02", "e-03", "e-04"]`

## Lesson briefs (e-01 and e-02 are WRITTEN — author only e-03 and e-04)

**e-01 — "The Broadcasting Rule, Learned Once"** — DONE (do not redo).

**e-02 — "Broadcasting at Work: Patterns You'll Reuse Forever"** — DONE
(do not redo).

**e-03 — "Vectorization: Retiring the For Loop"** (kind: "concept")
The loop-killer discipline: find the loop, find the array op. Replacements:
elementwise math for arithmetic loops; `np.where` for if/else chains (both
one-branch "where is it true" and two-branch "true value, false value"
forms — THE branch killer, verified); cumulative passes become cumsum
(forward-ref Part F); index-building with arange; comparisons chained by &
and | (recap from d-04, now in service of selection-free math). Chained
comparison trap: `0 < a < 1` on arrays raises — capture the real error.
Timings: NO raw timing numbers in verified blocks. Print stable facts like
Part A does: `best-of-3 loop slower than vectorized: True` with a
conservative threshold, or sizes as text blocks. functionDoc cards:
`np.where`, `np.indices` or `np.fromfunction`-free pick — card `np.where`
(1-2 cards).
arrayViz: >= 1 (`explore` on a z-scored grid with labels, or `axis` mode
previewing row/column stats).

**e-04 — "ufuncs: The Machines Behind the Operators"** (kind: "concept")
Every operator is a function object: `+` is `np.add`, `*` is `np.multiply`,
comparisons are `np.less`/`np.equal`... (show `np.add(2, 3)` — it works on
scalars too). ufunc METHODS — the real content of this lesson:
- `.reduce` (add.reduce == sum, with axis).
- `.outer` (add.outer / multiply.outer — outer products general).
- `.accumulate` (running totals/products).
- `.at` (scatter-add: `np.add.at(counts, places, 1)` — counting hits,
  last-write-wins-free; contrast with d-05's duplicate fancy writes).
- `out=` (write into a preallocated array — zero-allocation style).
- `where=` (apply only where a mask is true — with the out= pitfall that
  untouched positions keep old values; prove it).
functionDoc cards: `np.add.reduce` (name it "np.add.reduce"), `np.add.accumulate`,
`np.add.at` (3 cards — signatures can be method-style, e.g.
"np.add.reduce(a, axis=None, ...)"; check real signatures with
`.venv-numpy/bin/python -I -c "import numpy as np; help(np.add.reduce)"`).
arrayViz: >= 1 `axis` mode block (reduce visualized) if natural.

## Minimums for this task

- functionDoc cards: >= 7 (broadcast_to, broadcast_arrays, outer, where,
  add.reduce, add.accumulate, add.at).
- arrayViz blocks: >= 2, at least one `broadcast` mode.
- 12 exercises `e-b1..e-b4`, `e-i1..e-i4`, `e-a1..e-a4` in this order.
- 8 assessment questions `e-as-1..e-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter, concepts, optional extension.

## Project idea (you may adapt): "The Standardization Engine"

A small feature-scaling toolkit: a (6, 4) deterministic feature matrix;
z-score each column (broadcast subtraction), L2-normalize rows
(keepdims), compute the pairwise similarity matrix via broadcasting,
rebuild a "repair report" with np.where (flag any value > 3 deviations),
and prove engine correctness with np.allclose comparisons (deterministic
booleans).

## Determinism notes

- All data formula-built. Float arithmetic is deterministic — but AVOID
  printing long float results that could differ across platforms; prefer
  np.round(..., 4) or allclose booleans in printed output when a pattern
  uses division by norms.
- No timings in verified blocks (stable booleans / text blocks only).

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix E` then
   `bun scripts/verify-numpy-outputs.ts E` TWICE — both green
   ("All claimed outputs are real").
2. `bunx tsc --noEmit` — no errors point at part-e.ts.
3. `bunx eslint src/content/numpy/part-e.ts` clean.
4. Report: line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
