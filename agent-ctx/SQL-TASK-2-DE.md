# TASK 2 — Parts D and E (13 lessons)

Read SQL-AUTHORING-BRIEF.md first. You write TWO files:
- src/content/sql/chapters/part-d.ts (SQL_PART_D) — 7 lessons
- src/content/sql/chapters/part-e.ts (SQL_PART_E) — 6 lessons

## PART D — "Changing Data & Data Integrity" (7 lessons, ~95 min)

Scratch schema (no dataset) for DDL lessons d-03/d-04/d-06; datasets for
data lessons (ecommerce/university/banking). UPDATE/DELETE lessons (d-01,
d-02) need care: they MUTATE state — run them on the dataset in a lesson
and later blocks must not depend on the mutated values unless intended;
safest is scratch-schema copies of small tables the lesson creates itself,
or mutations with WHERE so selective that later queries still read well.

- d-01 UPDATE (coding, 13 min). SET one column, multiple columns, WHERE
  (and the horror of forgetting it — callout warning), UPDATE ...
  RETURNING to see what changed.
- d-02 DELETE (coding, 13 min). DELETE with WHERE, DELETE without WHERE
  (everything!), TRUNCATE difference, RETURNING, the "run a SELECT with
  the same WHERE first" safety ritual.
- d-03 Constraints — the database that protects itself (coding, 15 min).
  NOT NULL, UNIQUE, CHECK, DEFAULT, PRIMARY KEY, FOREIGN KEY — each with a
  verified CREATE + INSERT that WORKS and an expectError INSERT that the
  constraint rejects (exact messages). ON DELETE CASCADE demo (order_items
  pattern from ecommerce — build a scratch copy).
- d-04 Choosing data types (coding, 14 min). int vs bigint vs numeric
  (exact money!), text vs varchar, date vs timestamp vs timestamptz,
  boolean, uuid, json/jsonb (pointer to j-07). Type mistakes with real
  consequences (float money drift shown as a table block, not fake SQL).
- d-05 The truth about NULL (coding, 14 min). NULL means unknown, not
  zero/empty; IS NULL / IS NOT NULL; = NULL never matches (expectError or
  verified 0-row demo); three-valued logic (NULL AND FALSE...), COALESCE,
  NULLIF; count(col) vs count(*) difference preview.
- d-06 IDENTITY: letting PostgreSQL number your rows (coding, 11 min).
  Why hand-numbering fails (race/duplicates), GENERATED ALWAYS AS
  IDENTITY, what happens on insert without the id (verified), the older
  SERIAL (recognition, not recommendation), DEFAULT nextval mention.
- d-07 Practice: rescue the messy table (coding, 15 min). All-lab lesson:
  a small scratch table of messy customer rows (duplicates, wrong types,
  NULLs); labs walk through finding problems, fixing with UPDATE, adding
  constraints, deleting safely.

## PART E — "Aggregating Data" (6 lessons, ~82 min)

Datasets: spread across all six — hospital (lab results), banking
(transactions), university (enrollments), hr (salaries), retail
(inventory), ecommerce (orders/reviews).

- e-01 Aggregate functions (coding, 14 min). count(*) vs count(col),
  sum, avg (numeric exactness), min, max; DISTINCT inside aggregates
  (count(DISTINCT city)); aggregates ignore NULLs — show it verified.
- e-02 GROUP BY (coding, 14 min). One row per group; single and multiple
  grouping columns; the rule: every selected column is grouped or
  aggregated (expectError: column must appear in GROUP BY — exact
  message); grouping by expression (to_char month, city || state).
- e-03 HAVING — filtering groups (coding, 14 min). HAVING vs WHERE (the
  order of evaluation), HAVING on aggregates, WHERE+HAVING together, the
  "which departments average > X" patterns.
- e-04 FILTER — aggregates with a condition (coding, 13 min). The FILTER
  clause (PostgreSQL's clean conditional aggregation): count(*) FILTER
  (WHERE ...), sums of deposits vs withdrawals on banking, why it beats
  SUM(CASE) (pointer to g-06 — but show both once).
- e-05 Grouping patterns and pitfalls (coding, 13 min). NULL forms its
  own group (show it), grouping by one thing while selecting another,
  avg vs percent computed with 100.0 (integer division trap), rounding
  for presentation.
- e-06 Practice: the reporting desk (coding, 14 min). All-lab business
  questions across 3+ datasets: department metrics, monthly totals,
  percentage reports — each lab one realistic question.

Exercises: 12 per part (4/4/4). For D: UPDATE/DELETE exercises run on a
fresh dataset copy per validation (the grader re-seeds) — state mutation
is fine, but say in the prompt exactly which rows should change and what
the SELECT-after (or RETURNING) output to expect; safest D exercises ask
for UPDATE...RETURNING or a SELECT verifying the change. For E: classic
aggregate/GROUP BY/HAVING business questions with exact expecteds.
