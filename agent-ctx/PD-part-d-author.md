# PD — Part D "Loops" (Complete Python Programming Course, DataVerse Academy)

Task: author `src/content/python/part-d.ts` (only that file) per
`scripts/authoring-spec.md`. STATUS: COMPLETE.

## What shipped

`export const PART_D: Part` — letter "D", title "Loops", tagline
"Doing it a thousand times without writing it a thousand times".

- 7 lessons, exact slugs/titles/order from the brief:
  d-01 For Loops, d-02 While Loops, d-03 The range() Function, d-04 Break,
  d-05 Continue, d-06 Nested Loops, d-07 Pattern Problems.
  Minutes: 14/15/16/13/12/15/20 (105 total). Blocks per lesson: 16/16/16/13/14/16/16.
  Every lesson: >= 2 verified python code blocks, 1 tryIt, >= 1 visual/table,
  3-5 terms, 2-4 mistakes, takeaways, 2-3 quiz questions (ids d-NN-qN, exactly
  one correct each).
- 12 exercises: d-b1..d-b4, d-i1..i4, d-a1..a4 — all with starter, solution,
  verified expectedOutput, concepts. Includes: countdown (range negative step),
  sum/average accumulators, 9-times table (>:2 alignment), vowel counter
  (or-chain), find-first-over-100 (break), skip-the-negatives (continue),
  fix-the-broken-report debugging (3 terminating bugs + infinite-loop bug
  diagnosed in comments — starter deliberately RUNS and terminates with wrong
  output, no starterExpectError), number triangle, centered pyramid (inner
  loops), FuzzBizz (FizzBuzz variant, LCM 12 trap), prime checker (nested
  loops + break + divisor variable, handles n=2 via empty range), Collatz
  climb (while, 16 steps from 7).
- 8 assessment questions d-as-1..d-as-8: FIVE trace/predict-the-output
  (range(3) zero-start trap, while n<4 off-by-one, range(2,10,3) step trap,
  break search, continue count) + nested total-work 3x4, FizzBuzz order trap,
  for...else timing.
- Mini project "The Multiplication Table Studio": 4 acts (aligned 1-10 grid
  with header+divider via nested loops and :>4; chosen=12 deep table; star
  gallery with right triangle + centered pyramid; readings report with
  count/sum/min/max/average via accumulators and :.2f). 8 requirements, 7
  steps, runnable TODO starter (verified), extension: diamond + times-table
  quiz generator.

## Teaching decisions

- Trace tables are used heavily: d-01 (packing loop), d-02 (pizza while loop,
  5 gate checks), d-04 (break search), d-06 (outer x inner work table).
- ASCII visuals: conveyor belt (d-01), while gate diagram (d-02), range
  fencepost diagram (d-03), break exit door (d-04), rows x columns grid
  sweep order (d-06), pyramid anatomy (d-07).
- Infinite loop safety: d-02 demos `while True:` + break (terminates in 3
  laps); callout explains the 20-second playground auto-stop and Ctrl+C.
  NO actually-infinite tryIt or executed block anywhere (verifier 15s
  timeout respected).
- Lists get a light intro in d-01 ("square-bracket row of values; full story
  in Part E"); `list(range(...))` in d-03 REPL with the same honest note.
- Accumulator patterns introduced properly in d-01 (count), d-03 (sum,
  count, average + :.2f format spec), d-05 (filtered count), d-06 (steps
  counter). Format specs :.2f (d-03) and :>4 + end= (d-06) introduced so the
  project requirements are all pre-taught.
- FizzBuzz full treatment in d-07: problem, naive single-checks-first
  version (silently wrong only at 15 — real output shown), correct
  most-specific-first version, why-order-matters explanation.
- d-02 uses f-string inside trace demo to avoid print-arg double-space
  ("gate closed (countdown is {countdown})").

## Verification (final run)

- `bun scripts/verify-course-outputs.ts D` -> Blocks checked: 55, Passed: 56
  (55 blocks + 1 syllabus check), **Failed: 0**. All outputs were captured by
  actually running each snippet with python3 3.12.16 first (prototyped in
  /tmp/pd, never guessed).
- `bun run lint` -> clean (exit 0).
- Counts confirmed by import test: lessons=7, exercises=12, assessment=8.
- Structural self-audit: all lessons 13-16 blocks, quiz ids in order with
  exactly one correct, all exercises have starter/solution/expectedOutput,
  all `why` >= 200 chars, all prompts >= 120 chars, project brief >= 200.

## Notes for other agents

- The dev.log showed transient 500s on `/` from `p.exercises.length` — that
  was mid-write stubs from parallel part authors, NOT part-d.ts (my file
  imports and verifies cleanly in isolation).
- Chunked-writing method followed exactly: Write (header + d-01/d-02), then
  Edit-append d-03/d-04, d-05/d-06, d-07, exercises, assessment+project.
  One hiccup: six `kind": "code"` typos in chunk 2 were caught and fixed
  immediately via grep + sed; final file has zero.
- Part D intentionally teaches `end=`/`:>4`/`:.2f` and accumulator patterns
  that parts E+ can lean on; d-06 flags "break only breaks one level; flags
  come in Part E".
