# PB — Part B Author Work Record (Programming Fundamentals)

Task ID: PB. Agent: part-b-author. File: `src/content/python/part-b.ts` (sole file touched —
replaced the stub; 3015 lines final). Direct continuation of Part A; the student just finished
Getting Started. Spec: `scripts/authoring-spec.md` (binding). Gold standard matched:
`src/content/python/part-a.ts`.

## Final deliverable

- `export const PART_B: Part` — letter "B", title "Programming Fundamentals", tagline
  "The vocabulary of every program: data, names, and operations", description as briefed.
- **10 lessons**, exact slugs/titles/order from the brief: b-01 Variables, b-02 Data Types,
  b-03 Numbers, b-04 Strings, b-05 Booleans, b-06 Type Conversion, b-07 Input and Output,
  b-08 Operators, b-09 Expressions, b-10 Comments. Total 146 minutes (12–17 per lesson).
- Every lesson: 14–16 blocks (within the 9–16 spec), >= 2 executed code blocks with real
  output, >= 1 tryIt, >= 1 table/visual, 5 terms, 3–4 mistakes, 5 takeaways, 3-question quiz.
- **12 exercises**: b-b1..b-b4, b-i1..b-i4, b-a1..b-a4 — includes all required themes:
  temperature converter (b-i1), string manipulation (b-i2), truthiness predictor (b-b4),
  operator-precedence predictor (b-a1), receipt/price calculator with f-string formatting
  (b-i3), fix-the-broken-types debugging exercise (b-a2, uses `starterExpectError`).
- **8 assessment questions** b-as-1..b-as-8 — 5 are predict-the-output/trace questions
  (as-1 reassignment trace, as-2 string repetition, as-3 // and %, as-5 string immutability,
  as-7 precedence), exceeding the required minimum of 3.
- **Mini project**: "The Unit Converter" — C/F/K, km/mi, kg/lb conversions, formatted report,
  all data hardcoded (no input(), runs in the browser playground), 8 requirements, 8 steps,
  TODO-marked starter, extension with float-equality round trip + chained comparison.

## Verification (per spec)

- `bun scripts/verify-course-outputs.ts B` -> **Blocks checked: 67, Passed: 68, Failed: 0** —
  "All claimed outputs are real. No fake output shipped." (Includes the syllabus check pass.)
- `bun run lint` -> clean (exit 0, no output).
- Counts confirmed: lessons 10 (grep `slug: "` = 10), exercises 12, assessment 8, project 1.
- Every `output` field was captured from actual python3 (3.12.16) runs, never guessed.
  Error demos verified live: NameError (with 3.12's "Did you mean" suggestion), SyntaxError
  `invalid decimal literal` (2nd_place), IndexError, TypeError (str item assignment, str+int),
  ValueError (int("abc"), int("3.5")).

## Content decisions / deviations worth knowing

1. **b-07 input() strategy (per brief)**: no executed block or tryIt calls input() — it appears
   only in `lang: "text"` display blocks (greeting.py / age.py sources + real terminal sessions,
   including the ValueError crash session when a user types words). The playground limitation
   (returns "", possible EOFError) is an explicit warning callout. The lesson teaches the
   "simulation pattern" (pre-set variables / `int("1999")`) and exercises b-i4 + the project use it.
2. **expectError demos cover the briefed classics**: undefined variable (b-01, case-sensitivity
   flavor), int("abc") + int("3.5") + "3" + 3 (b-06), int(3.99)=3 vs round(3.99)=4 (b-06, with
   -3.99 truncation-toward-zero contrast), IndexError + str immutability TypeError (b-04).
   round() banker's rounding deepened in b-03 (round(2.5)=2, round(3.5)=4) and investigated
   in exercise b-a3 (including the 2.675 binary-storage surprise).
3. **`is` taught conservatively**: demoed only on the deterministic `x is None` case; explicitly
   warns against `is` for values (small-int caching is an implementation detail).
4. **and/or/not**: introduced lightly in b-05 (they are booleans' natural operators) and included
   in the b-08 precedence ladder (lowest rungs), keeping Part C free to apply them.
5. **REPL transcript in b-09** uses the statement-vs-expression silence behavior (assignment
   produces no echo) — verified against the verifier's REPL semantics.
6. **TS template-literal hazards handled**: `${` inside Python f-strings escaped as `\${`
   (b-04 format-spec block, b-10 docstring block); Python `\n`/`\\` escapes doubled in TS.
7. **Block-count fix after chunk 5**: b-04 briefly had 18 blocks; merged two standalone text
   blocks into explain bullets of adjacent code blocks to land at 16 (spec max).
8. Intermediates: each chunk kept the file valid TypeScript AND runnable through the verifier
   (empty `exercises: [], assessment: [], project: {...}` stubs maintained mid-authoring).

## Known non-Part-B issue (not mine, FYI for other agents)

`dev.log` showed transient 500s from `countExercises`: parts E and H were mid-authoring with
`exercises: undefined` (their agents' partial states). Part B is complete and well-formed; the
course renders once parallel parts land their exercises/assessment/project fields.
