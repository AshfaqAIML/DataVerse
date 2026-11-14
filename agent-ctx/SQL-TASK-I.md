# TASK I — write Part I: "Window Functions, Views & Indexes" (5 lessons)

Read SQL-AUTHORING-BRIEF.md first (rules, verifier, THE ACCELERATOR, style).
Then read: ../src/lib/sqlcourse/types.ts; ../src/content/sql/chapters/part-g.ts and
part-f.ts (VERIFIED siblings); ../src/content/sql/datasets.ts;
../public/sql-lab/datasets/*.sql; ../scripts/verify-sql-outputs.ts; ../scripts/compute-part-results.ts.

Write ONE file: ../src/content/sql/chapters/part-i.ts exporting SQL_PART_I with:

LESSONS (slugs i-01..i-05, all kind "coding"):
- i-01 "Window functions I — ranking rows" (~14): what a window function IS (aggregate
  + memory of neighbors; ASCII visual), OVER (), row_number, rank vs dense_rank (ties,
  verified), rows survive ranking (the GROUP BY difference).
- i-02 "Window functions II — partitions" (~14): PARTITION BY (rank per department on
  hr), ORDER BY inside OVER, aggregates over windows (sum over partition), the
  crucial GROUP BY-vs-window comparison (rows survive).
- i-03 "Window functions III — time travel in rows" (~14): lag/lead (salary raises from
  history on hr, banking balance deltas), first_value/last_value, ntile, running totals
  with ORDER BY in OVER (banking ledger vs the dataset's balance_after).
- i-04 "Views — saved queries" (~13): CREATE VIEW as a named query, CREATE OR REPLACE,
  a view over a join queried like a table, the no-extra-speed caveat, security mention.
- i-05 "Indexes — how PostgreSQL finds rows fast" (~15): sequential scan vs index scan,
  CREATE INDEX, the B-tree mental model (ASCII visual), EXPLAIN before/after on a
  scratch table (use generate_series to build rows; keep plans <= 15 lines), when
  indexes DON'T help (function on column, leading-wildcard LIKE), write-cost tradeoff,
  primary keys indexed automatically.

Then: 12 exercises (i-b1..b4, i-i1..i4, i-a1..a4, mode "sql", 4/4/4 tiers, spread
across hr/banking/university/ecommerce), 8 assessment questions (i-as-1..8),
1 mini project.

WORKFLOW (accelerator): placeholders -> bun scripts/compute-part-results.ts i ->
bun scripts/verify-sql-outputs.ts --part i (until Failed: 0) -> bunx tsc --noEmit.
Verify YOUR claimed numbers by reading outputs; fix prose if it disagrees.

KEY RULES: labs must run cleanly after the lesson's sql blocks (scratch-schema lessons
may need DROP TABLE IF EXISTS guards); lessons independent; DDL lessons (views,
indexes) can run on the scratch schema (no dataset) or a dataset — but a lesson that
CREATEs a VIEW on a dataset must DROP VIEW IF EXISTS first in later runs... NOTE:
verifier replays on fresh dataset copies, so CREATE VIEW on a dataset lesson is safe
ONLY if the view name does not already exist in that dataset (none do). No
NOW()/CURRENT_DATE in verified SQL; max 15 rows/output; ordered:true needs ORDER BY
only when expected > 1 row; prompts >= 200 chars; explanations >= 120; why >= 200;
terms 3-5, mistakes 2-4, takeaways 3-5, quiz 2-3.

DONE = "Failed: 0" on --part i AND tsc clean. Quality bar = part-g.ts.
