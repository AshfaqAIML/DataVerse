# PE — Part E "Data Structures" (src/content/python/part-e.ts)

Task ID: PE. Agent: part-e-data-structures. Status: COMPLETE — verifier Failed: 0, lint clean.

## What was authored

Replaced the part-e.ts stub entirely with the complete Part E: letter "E", title "Data Structures",
tagline "Lists, tuples, sets, and dictionaries — Python's containers".

- 8 lessons, exact slugs/titles/order from the brief:
  e-01 Lists (creation, append/insert/remove/pop, len, in, methods table, aliasing with memory
  diagram + a[:] copy) — 18 min
  e-02 Tuples (comma-first syntax, immutability with TypeError expectError, unpacking, Pythonic
  swap, (5,) vs (5) gotcha, list-vs-tuple table) — 14 min
  e-03 Sets (dedup via set(), add/discard/remove with KeyError demo, union/intersection/difference
  on two classes, membership-speed callout, no-indexing TypeError demo, "seen" pattern, frozenset) — 15 min
  e-04 Dictionaries (key-value, KeyError expectError, .get() with default, add/update, keys/values/
  items, in-checks-keys, .items() loop, nested values, word-frequency counting pattern) — 18 min
  e-05 Indexing (zero-based across list/string/tuple, REPL transcript block, negative indices,
  IndexError expectError, index()/count() with ValueError expectError, readable access patterns) — 12 min
  e-06 Slicing (stop-exclusive with slice ruler visual, defaults, negative slices, step + [::-1],
  out-of-range-is-safe contrasted with IndexError, slice copy vs alias, slice assignment, cheat sheet) — 15 min
  e-07 Iteration (for over every container, .items() with unpacking, enumerate(start=1), sorted()/
  reversed(), the REQUIRED container-choice decision table) — 14 min
  e-08 Nested Data Structures (grid + ASCII grid diagram, nested loops with accumulators, dict of
  lists, list of dicts records, step-by-step access, small products "database" with filter +
  aggregation queries) — 17 min
- 12 exercises (4/4/4 tiers): e-b1 shopping-list manipulator, e-b2 tuple swapper, e-b3 temperature
  positions, e-b4 dedup-the-survey, e-i1 slice the week (first/last/middle/reversed), e-i2 word
  frequency counter, e-i3 shop inventory dict, e-i4 fix-the-aliasing-bug (debugging; starter runs
  cleanly with wrong output, no starterExpectError), e-a1 matrix row+column sums, e-a2 gradebook
  records query, e-a3 customer overlap set analytics, e-a4 employee database (filter + track-the-max
  + counting pattern).
- Assessment e-as-1..e-as-8: 5 predict-the-output/trace questions (aliasing, slicing, dict get/in
  traps, enumerate, nested access) + applied container-choice, set dedup len, index-vs-slice range.
- Mini project "The Student Gradebook Analyzer": hardcoded list of 5 student records (name + scores
  list), per-student averages via accumulators stored back with dict operations, letter grades with
  Part C if/elif (A>=90, B>=80, C>=70, else F), class statistics (highest/lowest/mean), honor roll,
  best-first ranking via the sorted(..., key=lambda s: s["average"], reverse=True) pattern PROVIDED
  in the starter (lambda is Part F material — noted in comments), f-string report, extension:
  per-subject statistics. Starter runs cleanly in the browser playground.

## Verification

- Every code-block output was produced by actually running the code with python3 3.12 before pasting.
- `bun scripts/verify-course-outputs.ts E` — Blocks checked: 72, Passed: 73 (incl. syllabus check),
  Failed: 0. Ran it 3x for hash-seed stability (see decision below).
- `bun run lint` — clean. `bunx tsc --noEmit` — zero errors in part-e.ts (pre-existing transient
  errors appear in other agents' in-flight files, untouched).
- Structural self-check script: every lesson 9-16 blocks, >= 2 executed code blocks with output,
  exactly 1 tryIt, >= 1 visual/table; objectives 3-5, terms 3-5, mistakes 2-4, takeaways 3-5,
  quiz 2-3 with exactly one correct option + feedback everywhere; exercises 4/4/4 with prompts
  >= 120 chars, runnable starters, solutions matching expectedOutput; project brief >= 200 chars,
  8 requirements, 7 steps.

## Content decisions worth knowing

1. RAW SET PRINTING IS NONDETERMINISTIC (PYTHONHASHSEED). The original e-03 dedup demo printed the
   raw set and the verifier caught a different member order on a later run. Fixed by printing
   sorted(unique_voters) everywhere, with an explicit outputNote teaching that raw set order is
   arbitrary between runs. All other set displays in the part use sorted(). If you author later
   parts: never print a raw set in an executed block.
2. The e-i4 aliasing debugging exercise deliberately has NO starterExpectError — the bug produces
   WRONG OUTPUT, not a crash; expectedOutput is the fixed program's output.
3. ${-danger in template literals: avoided "$" in Python f-strings entirely (no currency symbols)
   so no escaping issues in TS template literals.
4. Part I/J/F were mid-write by parallel agents during my run (transient TS/import errors and a 500
   on / from their incomplete chunks are theirs, not from part-e.ts).
5. e-05 includes the part's only REPL transcript block (lang: "repl") to vary the rhythm like
   part-a's a-06.
