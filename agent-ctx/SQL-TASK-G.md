# TASK G — write Part G: "Subqueries, CTEs & CASE" (6 lessons)

Read SQL-AUTHORING-BRIEF.md first (rules, verifier, THE ACCELERATOR, style).
Then read: ../src/lib/sqlcourse/types.ts; ../src/content/sql/chapters/part-f.ts and
part-e.ts (VERIFIED siblings — match structure/workflow/depth); ../src/content/sql/datasets.ts;
../public/sql-lab/datasets/*.sql; ../scripts/verify-sql-outputs.ts; ../scripts/compute-part-results.ts.

Write ONE file: ../src/content/sql/chapters/part-g.ts exporting SQL_PART_G with:

LESSONS (slugs g-01..g-06, all kind "coding"):
- g-01 "Subqueries in WHERE" (~14 min): IN (subquery), NOT IN + its NULL trap (show it),
  ANY/ALL with comparisons, scalar subquery comparisons. 4-6 blocks.
- g-02 "Subqueries in SELECT and FROM" (~13): scalar subqueries per row; derived tables
  (subquery AS alias in FROM), the aggregate-then-join pattern.
- g-03 "Correlated subqueries and EXISTS" (~14): EXISTS / NOT EXISTS as the cleanest
  anti-join; correlated references; when EXISTS beats IN.
- g-04 "CTEs — readable pipelines" (~13): WITH one and multiple CTEs; step-by-step
  debugging; CTEs vs derived tables.
- g-05 "CASE — logic inside a query" (~14): searched CASE, simple CASE, CASE in SELECT
  (labels), CASE in ORDER BY, conditional aggregation (SUM(CASE) vs FILTER, one comparison).
- g-06 "Recursive CTEs" (~14): seed+UNION+recursive-branch anatomy (with an ASCII
  visual), counting 1..10, the university prerequisite chain (CS 410's transitive
  prerequisites — BOUNDED), the hr org chart depth. Warning callout: always bound recursion.

Then: 12 exercises (g-b1..b4, g-i1..i4, g-a1..a4, mode "sql", 4/4/4 tiers, spread across
university/hr/banking/ecommerce), 8 assessment questions (g-as-1..8), 1 mini project.

WORKFLOW (accelerator): author with placeholders ("result: { columns: [], rows: [] }",
"expected: { columns: [], rows: [] }", expectError: "COMPUTE") -> bun scripts/compute-part-results.ts g
-> bun scripts/verify-sql-outputs.ts --part g (until Failed: 0) -> bunx tsc --noEmit.

KEY RULES: labs must run cleanly after the lesson's sql blocks (DROP TABLE IF EXISTS
guards when rebuilding); lessons are independent; scratch-schema lessons must not use
table names that exist in the chosen dataset; ordered:true needs ORDER BY only when
expected > 1 row; no NOW()/CURRENT_DATE in verified SQL (fixed literals like
DATE '2026-11-14'); max 15 rows per verified output; every exercise prompt >= 200
chars stating expected columns/order; explanation >= 120 chars; why >= 200 chars;
terms 3-5, mistakes 2-4, takeaways 3-5, quiz 2-3 per lesson.

DONE = "Failed: 0" on --part g AND tsc clean. Quality bar = part-f.ts.
