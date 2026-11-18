# TASK D — FINISH part-d.ts (d-05, d-06 + exercises + assessment + project + run --fix)

Task ID: **D**. You are finishing `src/content/numpy/part-d.ts` of the NumPy
course. Read `agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly;
this file only pins the specifics.

## Current state of the file (important — read carefully)

- Lessons **d-01..d-04 are authored but NOT yet output-verified**: the file
  contains **31 `AUTOFILL` placeholders** that the interrupted authoring run
  never filled. Do not touch those lessons' content.
- After the lessons array the file already has `exercises: []`,
  `assessment: []`, and a placeholder `project` — you will fill them.
- The lessons array currently ends with a `// __TAIL__` sentinel comment.
- Your job, in order:
  1. Replace `// __TAIL__` with lessons **d-05** and **d-06**.
  2. Replace the empty exercises array with 12 exercises (`d-b1..d-b4`,
     `d-i1..d-i4`, `d-a1..d-a4` in this order).
  3. Replace the empty assessment with 8 questions (`d-as-1..d-as-8`).
  4. Replace the placeholder project.
  5. Run `bun scripts/verify-numpy-outputs.ts --fix D` — fills ALL AUTOFILL
     placeholders (31 existing + yours) in file order; fix any crashes.

## The pinned syllabus (verifier-enforced)

`D: ["d-01", "d-02", "d-03", "d-04", "d-05", "d-06"]`

## Lesson briefs (match d-01..d-04 depth: ~380-460 lines per lesson)

**d-05 — "Fancy Indexing: Places in Your Order"** (kind: "concept")
Lists/arrays of places instead of ranges: `a[[0, 2, 2]]` (order kept,
duplicates kept — prove), paired indexes are COORDINATES (`a[[0,1],[2,2]]`
picks two diagonal cells, NOT a block — the #1 fancy-indexing surprise),
the cartesian fix with `np.ix_` (row picks x column picks), mixing negative
indexes, mixing fancy with slices and with boolean masks (per-axis), fancy
indexing always returns a **COPY** (contrast with basic-indexing views —
prove with np.shares_memory), assignment through fancy indexes (values
broadcast to the selection), **last-write-wins** on duplicate places (prove:
`a[[0,0]] = [10, 20]` leaves 20). functionDoc cards: `np.ix_`, plus
`a.take` teaser is d-06's — here card `np.where` is NOT wanted (Part E owns
it); card instead: fancy indexing via `a[[...]]` has no card of its own, so
cards: `np.ix_` and (at least) `np.asarray`-free pickings like
`np.concatenate`? NO — keep D-focused: card `np.ix_`, `np.block`? NO.
Simply: 1 card (`np.ix_`) is too few — add `np.unravel_index` (turning flat
places into [row, col] pairs — genuinely belongs here) and `np.ravel_multi_index`
(optional). Target: 2-3 cards in d-05.
arrayViz in d-05: `slice` mode is PERFECT — selections whose `cells` visit
places in fancy order (e.g. `a[[0, 2, 1], [1, 1, 3]]`), notes explaining
visit order.

**d-06 — "The Specialist Toolkit: take, put, choose, select"** (kind: "concept")
The pros' tools, plus a combined data-surgery run:
- `np.take` (fancy indexing's fast path: indices, axis, mode="clip"/"raise"
  — clipping vs crashing, PROVE the raise error line).
- `np.put` (flat places, in place).
- `np.choose` (an index array BROADCAST over a list of choice arrays —
  builds a result element by element; the (3,) index over 3 candidate
  arrays pattern).
- `np.select` (condition list + choice list + default — the vectorized
  if/elif/else; contrast with Part E's upcoming `np.where` two-branch).
- A closing "data surgery" run on one small sensor grid: clean spikes with
  a boolean mask, reindex rows with fancy indexing, bucket values into
  labels with select, and print a before/after report.
functionDoc cards: `np.take`, `np.put`, `np.choose`, `np.select` (4).
arrayViz: >= 1 in d-06 (e.g. `slice` mode over the surgery grid, or
`explore` mode with semantic labels — sensors x days).

## Minimums for this task

- New functionDoc cards: >= 6 across d-05 + d-06.
- New arrayViz blocks: >= 1 (d-05's slice walk counts; 2 is better).
- 12 exercises, 8 assessment questions, 1 project (brief >= 200 chars,
  5-8 requirements, 5-8 steps, runnable starter, concepts, optional
  extension).

## Project idea (you may adapt): "The Night Shift Repair"

A 7x24 server-load matrix with known problems (deterministic formula +
hand-placed spikes and two dead sensors): find spikes with boolean masks,
cap them, reindex the worst servers to the top with argsort + fancy indexing
(argsort arrives in Part G — use a simple max-based ranking instead if you
prefer to stay inside Part D tools), bucket loads into low/normal/high with
np.select, rebuild a repaired copy with take/put, and print a repair report
(before/after per problem sensor).

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix D` then
   `bun scripts/verify-numpy-outputs.ts D` TWICE — both green.
2. `bunx tsc --noEmit` — no errors point at part-d.ts.
3. `bunx eslint src/content/numpy/part-d.ts` clean.
4. Report: final line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
