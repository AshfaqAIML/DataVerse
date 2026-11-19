# Task 1-a work record — lesson a-08 "Admissibility, Consistency and Optimality"

STATUS: COMPLETE — file written, both gates clean.

## File
- `src/content/classical-ai/part-a/lesson-a-08.ts` (562 lines) — exports `LESSON_A_08: ClassicalLesson`.
- No other file touched.

## Gates
- `bunx tsc --noEmit` → 0 errors project-wide (no line mentions lesson-a-08).
- `bun scripts/verify-one-lesson.ts src/content/classical-ai/part-a/lesson-a-08.ts`
  → `LESSON VERIFIED ✓`, checked 19 / failed 0.

## Registry fidelity
slug `a-08` · title "Admissibility, Consistency and Optimality" · 30 min · kind "concept"
(registry "reading" → concept) · summary byte-exact from TASK-A1 · 3 embedded
exercises (e1 concept-check, e2 predict-output machine-checked, e3 trace) ·
4 objectives · concepts covered: consistency / tree search / graph search.

## Block sequence (16 blocks)
text, math (tree-optimality chain), text (tree→graph pivot), definition
(tree/graph search), heading, math (consistency + f-monotonicity), definition
(consistent heuristic), heading, stateSpace (counterexample graph), math
(the audit), example (hand trace of the failing engine), pythonImpl (3 engines
+ 2 audits), callout (reopen vs repair), exercise ×3.
Components: math ×3, definition ×2, stateSpace ×1, example ×1, callout ×1,
pythonImpl ×1.

## The counterexample (pinned numbers — reuse, do not re-derive)
Graph (one-way edges): S→A=5, S→B=2, B→A=2, A→G=4. h: S=5, A=0, B=6, G=0.
h* = (8, 4, 6, 0). Optimum S→B→A→G = 8; direct S→A→G = 9.
- Admissible at all four states (B is exact: 6 = h*(B)); inconsistent on
  exactly one edge: B→A gives 6 ≤ 2 + 0 = 2 — violated. (S→A is tight: 5 ≤ 5.)
- Never-reopen graph search pops S(f5) A(f5) B(f8), DISCARDS A's f=4 entry
  (closed), pops G(9) → returns S→A→G cost 9.
- Tree search (no closed list) and reopen-variant both return S→B→A→G cost 8.
- The repaired consistent h(A)=4 is FORCED: admissibility caps at h*(A)=4,
  edge B→A demands ≥ 6−2. Repaired engine returns 8 (a-08-e2, machine-checked).

## Programs (all real stdout, verifier-verified byte-for-byte)
1. pythonImpl: computes h* by blind UCS, prints both audits (4 ok / 3 ok +
   1 VIOLATED on B->A) then the three engines: 8, 9, 8.
2. a-08-e2 starter: same engine with h(A)=4 → `S -> B -> A -> G   cost 8`.

## Cross-lesson consistency notes (for the assembler)
- Delivers exactly what a-05 (takeaway: "a-08 has the counterexample"), a-07
  (callout: "the next lesson builds the counterexample"), a-07 mistakes
  ("Either prove consistency (the next lesson's toolkit) or reopen") and
  batteries.ts (a-as item: "the distinction the a-08 material builds
  carefully") promise.
- Uses a-05's telescoping proof and a-07's guard line `if city in came:
  continue` as its opening hook; pythonImpl project note ties to the Part A
  project's consistent 8-puzzle heuristics.
- Quiz ids a-08-q1..q3, exercise ids a-08-e1..e3 — all unique, verified.

## Math checkMath
All 17 expressions (displays + derivation steps + 2 definition formals)
pass checkMath — swept by the verifier (0 failures). Note for future
authors: the apostrophe prime (n') IS supported by mathexpr (renders ′).
