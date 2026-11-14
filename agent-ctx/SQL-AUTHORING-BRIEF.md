# SQL COURSE AUTHORING BRIEF — shared by all part-writer agents

You are writing parts of "The Complete SQL & PostgreSQL Course" for DataVerse
Academy — a course for ABSOLUTE BEGINNERS that teaches databases before SQL
syntax and runs every query on real PostgreSQL (PGlite 0.5.16, PostgreSQL
18.6 compiled to WebAssembly) inside the learner's browser.

## READ THESE FILES FIRST (in this order)

1. `src/lib/sqlcourse/types.ts` — the content contract. Every field matters.
2. `src/content/sql/chapters/part-a.ts` — the GOLDEN STANDARD part. Match its
   depth, tone, structure and block discipline. Your parts must feel like
   the same author wrote them.
3. `src/content/sql/datasets.ts` — the six sample databases + table docs.
4. `public/sql-lab/datasets/*.sql` — the actual data you query against.
   READ the ones your lessons/exercises use. Know the columns and the rows.
5. `scripts/verify-sql-outputs.ts` — the machine gate that will judge you.
6. `scripts/sql-expected.ts` — the helper that computes expected outputs.

## THE VERIFIER (your judge — run it constantly)

```bash
bun scripts/verify-sql-outputs.ts --part b   # your part letter, lowercase
bun scripts/check-dataset.ts ecommerce       # row counts per table
bun scripts/sql-expected.ts "SELECT ..." ecommerce   # ExpectShape snippet
```

A part is DONE when `--part <letter>` prints `Failed: 0`.
The verifier checks BOTH structure (lengths, ids, tiers, quiz shapes) and
REALITY (every sql block executes; every claimed result matches the real
one cell-for-cell; every exercise solution reproduces its expected output).

## HOW EXECUTION WORKS (semantics you must honor)

- Within one lesson, all `sql` blocks execute IN ORDER on one fresh copy of
  the lesson's `dataset` (or an EMPTY schema if the lesson has no dataset).
  State accumulates: block 3 sees tables created in block 1.
- A block's `result` is the result of its LAST statement. Multi-statement
  blocks are fine (setup statements + the focus statement).
- `lab` blocks run AFTER all sql blocks of the lesson in the verifier too:
  the starter must execute cleanly on (fresh dataset + all sql blocks).
  To stay safe, make lab starters self-sufficient: never reference tables
  created earlier in the lesson unless you also create them in the starter
  (`DROP TABLE IF EXISTS` + `CREATE` is fine), or query the sample dataset
  only.
- `expectError`: run the failing SQL, copy the error MESSAGE exactly,
  WITHOUT the "ERROR:  " prefix. Example value:
  `expectError: 'relation "nope" does not exist'`.
- Result cells are CANONICAL TEXT: numbers as strings (`"42"`), numeric as
  `"12345.67"`, dates `"2026-01-08"`, timestamps `"2026-01-08 10:50:00"`,
  booleans `"true"`/`"false"`, NULL as `null`, arrays `["x","y"]`.
  Always generate expecteds with scripts/sql-expected.ts — never by hand.
- No-row statements (DDL/DML without RETURNING): set
  `result: { columns: [], rows: [], command: "CREATE" }` — command is the
  SHORT PostgreSQL tag PGlite reports: CREATE, INSERT, UPDATE, DELETE,
  ALTER, DROP, TRUNCATE, BEGIN, COMMIT, ROLLBACK, SET, GRANT, etc.

## HARD RULES (the verifier enforces most of these)

1. NO FAKE OUTPUT. Every `result`/`expected` comes from actually running
   the SQL (use sql-expected.ts). Never hand-write rows.
2. NO PLACEHOLDERS anywhere: no TODO, XXX, "coming soon", "..." in content.
3. NO NON-DETERMINISM in `sql` blocks or exercise solutions:
   NOW(), CURRENT_DATE, CURRENT_TIMESTAMP, clock_timestamp(), random()
   are FORBIDDEN there (outputs must be stable across days). When "today"
   is needed, use the fixed literal DATE '2026-11-14' and say so in prose.
   (lab blocks may use them — nothing is verified there.)
4. Recursive CTEs must be BOUNDED (a WHERE that stops the recursion);
   an unbounded one hangs the engine and the verifier.
5. Result sets shown in lessons/exercises: AT MOST 15 rows (use LIMIT).
6. Exercises: exactly 12 per part — 4 beginner, 4 intermediate, 4 advanced;
   ids `${letter}-b1..b4`, `${letter}-i1..i4`, `${letter}-a1..a4`.
   mode: "sql" for all of them (only Part A uses "concept"). The prompt MUST
   state the expected columns and their order, and be >= 200 characters.
   `ordered: true` ONLY if the prompt demands a specific row order (and the
   solution then has ORDER BY). `explanation` >= 120 chars, step-by-step.
7. Assessment: exactly 8 questions, ids `${letter}-as-1..8`, 3-4 options,
   exactly one correct, feedback >= 10 chars on EVERY option, explanation.
8. Lessons: 3-5 objectives, `why` >= 200 chars (concrete motivation),
   3-5 terms, 2-4 mistakes (mistake/why/fix), 3-5 takeaways, 2-3 quiz
   questions (3-4 options, one correct, per-option feedback >= 10 chars).
   >= 4 blocks. Coding lessons need sql or lab blocks. Use the full block
   palette: text, heading, sql, lab, visual (ASCII diagrams — Part A shows
   the style), table, callout (tip/warning/info/analogy), steps.
9. Mini project: brief >= 200 chars, 5-8 requirements, 5-8 steps, a starter
   (SQL with -- TODO-style guidance comments is fine in the STARTER ONLY),
   concepts, optional extension. The starter is NOT executed.
10. Slugs: lessons `${letter}-01`, `${letter}-02`, ... in order.
    Quiz ids `${slug}-q1`... Quiz/assessment ids must not clash.
11. Inline text supports `code`, **bold**, *italic* — nothing else.
    Escape single quotes in TS strings appropriately.
12. DO NOT MODIFY: types.ts, datasets, the worker, UI components, other
    parts, the verifier. You write ONLY your part file(s). If you believe
    something else must change, note it in your final report instead.
13. Keep `stub: false` (or omit the field) and NEVER leave `stub: true`.

## STYLE (match part-a.ts)

- Warm, precise, zero fluff. Teach ONE idea at a time. Every concept gets
  a concrete example on real data before any abstraction.
- Every `sql` block should have `explain` bullets walking through the
  output (Part A's "Explain the result, line by line" pattern).
- Analogies in callout tone "analogy"; practical warnings in "warning".
- `visual` blocks: ASCII box diagrams (tables, joins, grouping) — keep
  them < 60 chars wide, like Part A's.
- Speak to ONE learner ("you"). Use the sample businesses (ShopSphere,
  St. Marlowe, Northgate, Meridian Trust, Trailhead, HeliosWorks) for
  stories and questions — the data is real, use it.
- `psql` lang blocks are terminal transcripts (display only, not
  executed) — use for install/CLI lessons in Part B.

## AUTHORING WORKFLOW (per lesson, per exercise)

1. Draft the lesson's SQL against the dataset (scratch file or the helper).
2. For each sql block, run its code via sql-expected.ts and paste the
   snippet into `result`. Add `explain` bullets in your own words.
3. For exercises: write prompt (with columns/order), starter, solution;
   run the solution through sql-expected.ts; paste into `expected`.
4. Run the verifier for your part; fix everything it flags; repeat until
   `Failed: 0`.
5. Re-read your part against part-a.ts once for tone/depth parity.

## FILE DELIVERABLE

Write `src/content/sql/chapters/part-<letter>.ts` exporting
`SQL_PART_<LETTER>: Part` (replace the stub file). Full TypeScript typing
against the contract — `bunx tsc --noEmit` must stay clean for your file.
Final gate before you report done:
  `bun scripts/verify-sql-outputs.ts --part <letter>` → Failed: 0

## THE ACCELERATOR (use this — it is much faster than per-query runs)

`scripts/compute-part-results.ts` executes your whole part file and writes
REAL results into it automatically:

1. Author your part with placeholders everywhere:
   - verified sql blocks: `result: { columns: [], rows: [] }`
   - exercises: `expected: { columns: [], rows: [] }`
   - error-teaching blocks: `expectError: "COMPUTE"` (no result field)
2. Run: `bun scripts/compute-part-results.ts <letter>`
   It replays every lesson on a fresh engine (scratch or dataset, with
   lesson-scoped state accumulation — same semantics as the verifier),
   executes every block, and replaces placeholders IN DOCUMENT ORDER with
   the real results (adding `command: "..."` for no-row statements).
   It refuses to write if any block fails — fix those first.
   It prints discovered expectError messages for "COMPUTE" markers.
3. Then run the verifier: `bun scripts/verify-sql-outputs.ts --part <letter>`
   Fix what it flags (lengths, quiz shapes, ordered rules...).
4. `bunx tsc --noEmit` must stay clean.

CRITICAL RULES for the accelerator:
- Placeholders are replaced in DOCUMENT ORDER — author blocks in the same
  order they appear in the file (always true if you write linearly).
- A lab block's starter MUST execute cleanly after the lesson's sql blocks
  on a fresh schema (the verifier checks this). Lab blocks have no result.
- Lessons are independent: each starts from a FRESH schema. If lesson 5
  uses a table built in lesson 4, lesson 5 must re-create it in its first
  block (see part-b.ts's b-05 "The books table, back for this lesson").
- Scratch-schema lessons/exercises (dataset-less or building own tables on
  a sample dataset) must NOT use table names that already exist in the
  chosen dataset (e.g. don't CREATE TABLE students on the university
  dataset) — check the dataset .sql file first.
- `ordered: true` requires an ORDER BY in the solution WHEN the expected
  result has more than one row (single-row and RETURNING receipts are fine).
- Multi-row RETURNING outputs: set ordered: false.
- `expectError` blocks: give them NO result field, and the marker
  `expectError: "COMPUTE"` — the accelerator fills the exact message.
- See part-b.ts (verified, 659 checks green) as the reference for the
  placeholder workflow and the part-level structure.
