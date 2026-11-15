# TASK C — FINISH part-c.ts (c-05 + exercises + assessment + project + run --fix)

Task ID: **C**. You are finishing `src/content/numpy/part-c.ts` of the NumPy
course. Read `agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly;
this file only pins the specifics.

## Current state of the file (important — read carefully)

- Lessons **c-01..c-04 are authored but NOT yet output-verified**: the file
  contains **26 `AUTOFILL` placeholders** that the interrupted authoring run
  never filled. Do not touch those lessons' content; you will fill their
  outputs automatically (below).
- The lessons array ends with the sentinel comment `// __TAIL__` followed by
  the array close `],` and then `};` — the file is MISSING the `exercises`,
  `assessment` and `project` fields entirely (that is the one tsc error in
  the repo right now).
- Your job, in order:
  1. Replace `// __TAIL__` with lesson **c-05** (ending with a comma, inside
     the lessons array).
  2. After the lessons array close, add `exercises: [...12 exercises...]`,
     `assessment: [...8 questions...]`, `project: {...}` so the file
     typechecks.
  3. Run `bun scripts/verify-numpy-outputs.ts --fix C` — this fills ALL
     AUTOFILL placeholders (the 26 existing + yours) in file order.
  4. Iterate on any crashes the fixer reports (fix the Python, re-run).
- Do not reformat or re-order existing lessons.

## The pinned syllabus (verifier-enforced)

`C: ["c-01", "c-02", "c-03", "c-04", "c-05"]`

## Lesson brief

**c-05 — "Stacking, Splitting, Tiling and Repeating"** (kind: "concept",
~400-450 lines, match c-01..c-04 depth)

The join-and-cut toolkit promised in the part header:
- `np.concatenate` (axis semantics on 2-D; 1-D surprise: it just glues).
- `np.stack` vs `np.concatenate` — THE confusion pair (stack makes a NEW
  axis; concatenate walks an EXISTING one). Prove shape differences.
- The convenience family `vstack` / `hstack` / `dstack` / `column_stack` —
  including the 1-D surprises (hstack on 1-D pairs concatenates; vstack on
  1-D pairs makes rows — prove both).
- Splitting: `np.split` (equal chunks or it raises — capture the real error),
  `np.array_split` (uneven tolerated), `hsplit`/`vsplit`.
- `np.tile` vs `np.repeat` — the other confusion pair (tile lays copies of
  the whole block; repeat repeats each element in place). Prove with the same
  1-D and 2-D inputs side by side.
- `np.delete` / `np.insert` / `np.append` — and the honest note that they all
  COPY (O(n)); mention the mask-assignment alternative from Part D as the
  in-place route.
functionDoc cards (5): `np.concatenate`, `np.stack`, `np.array_split`,
`np.tile`, `np.repeat`.
arrayViz: >= 1 block. VizData is 1-D or 2-D only — good fits:
`slice` mode walking selections over a grid built by `column_stack`, or
`explore` mode on the (3, 2) result of stacking two 1-D arrays.

## Minimums for this task

- New functionDoc cards: >= 5. New arrayViz blocks: >= 1.
- 12 exercises `c-b1..c-b4`, `c-i1..c-i4`, `c-a1..c-a4` in this order.
- 8 assessment questions `c-as-1..c-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter with TODOs, concepts, optional extension.

## Project idea (you may adapt): "The Monthly Stack"

Quarterly reporting from weekly matrices: 13 weeks x (4 sensors x 7 days)
grids built from a deterministic formula; assemble a quarter with stack,
slice month boundaries with array_split, compute weekly means with the axis
skills from earlier lessons, tile a small "scale factor" grid across the
quarter, and print a compact report.

## Determinism notes

- All data formula-built (no randomness). Outputs print shapes and values —
  all deterministic.

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix C` fills everything;
   `bun scripts/verify-numpy-outputs.ts C` run TWICE — both green
   ("All claimed outputs are real").
2. `bunx tsc --noEmit` — the part-c "missing exercises/assessment/project"
   error is GONE, and no NEW errors point at part-c.ts.
3. `bunx eslint src/content/numpy/part-c.ts` clean.
4. Report: final line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
