# TASK J — write Part J: "Professional PostgreSQL" (6 lessons — the capstone)

Read SQL-AUTHORING-BRIEF.md first (rules, verifier, THE ACCELERATOR, style).
Then read: ../src/lib/sqlcourse/types.ts; ../src/content/sql/chapters/part-g.ts and
part-f.ts (VERIFIED siblings); ../src/content/sql/datasets.ts;
../public/sql-lab/datasets/*.sql; ../scripts/verify-sql-outputs.ts; ../scripts/compute-part-results.ts.

Write ONE file: ../src/content/sql/chapters/part-j.ts exporting SQL_PART_J with:

LESSONS (slugs j-01..j-06, all kind "coding"):
- j-01 "Query optimization — reading the plan" (~15): EXPLAIN (cost/rows), EXPLAIN
  ANALYZE, node zoo (Seq Scan, Index Scan, Sort), finding the expensive node, real
  examples on a scratch table via generate_series (plans <= 15 lines), classic pitfalls
  (SELECT *, leading-wildcard LIKE, functions on indexed columns), "measure, don't
  guess" doctrine.
- j-02 "Transactions — all or nothing" (~14): the transfer story, BEGIN/COMMIT/ROLLBACK,
  a verified rollback leaving no trace (insert -> rollback -> select shows nothing),
  partial failure aborts, ACID in plain words, autocommit default.
- j-03 "Normalization — every fact once" (~14): the flat-orders horror (table block),
  1NF (atomic values, no comma lists), 2NF (order_items where product_name depends
  only on product_id — split it), 3NF (zip -> city transitive dependency — split),
  when to denormalize; verified demo of an update anomaly on a scratch table.
- j-04 "Designing a database from scratch" (~16): the full walkthrough on the scratch
  schema: requirements (a conference: attendees, talks, rooms, speakers, schedules)
  -> entities -> PKs -> relationships (M:N via junction) -> constraints -> CREATE
  TABLEs (verified, state accumulates across blocks) -> test inserts -> one query
  answering a requirement; recap checklist as steps.
- j-05 "Advanced SQL I — UPSERT and MERGE" (~14): INSERT ... ON CONFLICT DO NOTHING /
  DO UPDATE (conflict target), RETURNING what happened; MERGE (when-matched /
  when-not) synchronizing two scratch tables (verified).
- j-06 "Advanced SQL II — JSON, arrays and set mastery" (~14): jsonb vs json, -> vs ->>,
  jsonb_build_object, containment @>, text[] arrays, ANY, array_agg, unnest (verified
  on scratch tables); UNION/INTERSECT/EXCEPT patterns for real questions
  (new-vs-returning); course-wide closing as steps: the path from a-01 to here,
  pointers to the case studies (#/sql/cases) and the SQL Lab; what to learn next.

Then: 12 exercises (j-b1..b4, j-i1..i4, j-a1..a4, mode "sql", 4/4/4 tiers), 8
assessment questions (j-as-1..8), 1 mini project (suggested: "The analytics warehouse
view layer" — a set of views over one dataset answering the case studies' questions).

WORKFLOW (accelerator): placeholders -> bun scripts/compute-part-results.ts j ->
bun scripts/verify-sql-outputs.ts --part j (until Failed: 0) -> bunx tsc --noEmit.
Verify YOUR claimed numbers by reading outputs; fix prose if it disagrees.

KEY RULES: labs must run cleanly after the lesson's sql blocks; scratch-schema lessons
and exercises must NOT use table names that exist in the chosen dataset (accounts,
students, employees etc. — check the .sql files); transaction demos (j-02):
BEGIN...ROLLBACK sequences are fine as multi-statement blocks whose result shows the
post-rollback SELECT; lessons independent; no NOW()/CURRENT_DATE in verified SQL;
max 15 rows/output; ordered:true needs ORDER BY only when expected > 1 row;
prompts >= 200 chars; explanations >= 120; why >= 200; terms 3-5, mistakes 2-4,
takeaways 3-5, quiz 2-3.

DONE = "Failed: 0" on --part j AND tsc clean. Quality bar = part-g.ts.
