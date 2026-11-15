# TASK B — FINISH part-b.ts (lesson b-06 + 12 exercises + 8 assessment + project)

Task ID: **B** (report this ID in your final message). You are finishing
`src/content/numpy/part-b.ts` of the NumPy course. Read
`agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly; this file
only pins the specifics.

## Current state of the file (a previous agent already ran partway)

- Lessons **b-01..b-04 are complete and verified**.
- Lesson **b-05 "The dtype Menu: Every Type, Every Limit" is ALREADY
  WRITTEN** (starts around line 2230) but its AUTOFILL outputs are NOT yet
  filled (the file currently holds ~11 real AUTOFILL placeholders inside
  b-05). Review it briefly; fix anything that is clearly broken, but do
  not rewrite it.
- The lessons array ends after b-05; then `exercises: []`,
  `assessment: []`, and a placeholder `project` follow. You will:
  1. Insert lesson **b-06** after b-05 (inside `lessons`).
  2. Replace the empty exercises array with 12 exercises (ids `b-b1..b-b4`,
     `b-i1..b-i4`, `b-a1..b-a4` in this order).
  3. Replace the empty assessment with 8 questions (`b-as-1..b-as-8`).
  4. Replace the placeholder project.
  5. Run `bun scripts/verify-numpy-outputs.ts --fix B` — fills ALL pending
     AUTOFILL placeholders (b-05's + yours) in file order; fix any crashes.
- Keep the existing header comment style (it says "AUTOFILL placeholder"
  without the `output: ` key prefix — never write that key literally in
  comments or prose).

## The pinned syllabus (verifier-enforced)

`B: ["b-01", "b-02", "b-03", "b-04", "b-05", "b-06"]`

## Lesson brief (only b-06 remains to author)

**b-05 is written — do not redo it.**

**b-06 — "Casting and Promotion: Who Decides the Type"** (kind: "concept")
`astype` (ALWAYS a copy — prove with np.shares_memory), safe vs unsafe casting
(`casting="unsafe"` cliff, `astype` float→int truncation NOT rounding — prove
it), `.view(dtype)` reinterpretation (bytes re-read as another type — show
int16 pair → int32, with the endianness surprise kept honest), `np.promote_types`,
`np.result_type`, the NumPy 2 **weak scalar promotion** rule (`int32 array +`
python int stays int32; `int32 array +` python float becomes float64 — verify
both), value-based casting is GONE in NumPy 2, `np.can_cast`. Common mistakes:
assuming astype rounds; assuming `a += 1.5` works on an int array (it raises
`UFuncOutputCastingError` — capture the REAL error line with expectError).
functionDoc cards for: `a.astype`, `np.promote_types`, `np.result_type`,
`np.can_cast` (4 cards — meets the 3-card minimum for this task).

## Minimums for this task

- New functionDoc cards: >= 7 across b-05 + b-06 (iinfo, finfo, astype,
  promote_types, result_type, can_cast + at least one more of your choice).
- New arrayViz blocks: >= 1.
- 12 exercises (4/4/4 tiers), 8 assessment questions, 1 project (brief >= 200
  chars, 5-8 requirements, 5-8 steps, runnable starter with TODOs, concepts,
  optional extension).

## Project idea (you may adapt): "The Memory Budget"

A dtype-planning tool for a sensor fleet: given a table of value ranges
(written as small arrays), pick the smallest safe dtype per column with
np.iinfo checks, print the bytes needed for 10 million rows per dtype option
(int16 vs float32 vs float64), prove one overflow case with the wraparound,
and finish with a one-line recommendation printed by the program.

## Determinism notes

- No `np.datetime64("now")` or `today` in verified python blocks — build
  explicit dates instead, or use `lang: "text"`.
- Overflow results (wraparound values) are deterministic — verify them.

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix B` then run
   `bun scripts/verify-numpy-outputs.ts B` TWICE — both green
   ("All claimed outputs are real").
2. `bunx tsc --noEmit` — errors in YOUR file: none (other files are
   teammates' business).
3. `bunx eslint src/content/numpy/part-b.ts` clean.
4. Report: final line count, lessons, functionDoc count (total in file),
   arrayViz count, exercises, verification totals (checked/passed), deviations.
