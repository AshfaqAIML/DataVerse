# TASK 5 — Part J (8 lessons — the capstone part)

Read SQL-AUTHORING-BRIEF.md first. You write ONE file:
- src/content/sql/chapters/part-j.ts (SQL_PART_J) — 8 lessons

Part J graduates the learner: optimization, transactions, normalization,
design, and advanced SQL. This is the richest part — depth is the point,
but every claim still gets a verified demo. Scratch schema for the design
lesson (j-05); datasets everywhere else.

- j-01 Query optimization — reading the plan (coding, 15 min). EXPLAIN
  (cost, rows, width), EXPLAIN ANALYZE (actual vs estimated), the node
  zoo: Seq Scan, Index Scan, Nested Loop/Hash Join, Sort; finding the
  expensive node; real examples on a scratch table with generate_series
  (verified plans); the classic pitfalls: SELECT * (one sentence),
  leading-wildcard LIKE, functions on indexed columns, OR vs UNION,
  LIMIT+offset cost; "measure, don't guess" doctrine.
- j-02 Transactions — all or nothing (coding, 14 min). The transfer
  story (debit must not exist without credit), BEGIN/COMMIT/ROLLBACK,
  verified: a transaction that rolls back leaves no trace (insert,
  rollback, select shows nothing), partial failure aborts (error inside
  a transaction), ACID in plain words (one sentence each), autocommit
  default, one statement = one transaction.
- j-03 Normalization I — 1NF and 2NF (concept + coding, 14 min). The
  flat-orders horror table (table block), atomic values (1NF — no
  comma lists), the composite-key/dependency problem (2NF): the classic
  order_items where product_name depends only on product_id — split it;
  verified demo of the anomaly (update product name in one row only).
- j-04 Normalization II — 3NF and beyond (concept + coding, 14 min).
  Transitive dependencies (3NF): zip -> city living in customers;
  split; when to denormalize (reporting, counters) — honest tradeoffs;
  the normalize-by-instinct summary: every fact stored once, keys link
  everything (ties back to Part A).
- j-05 Designing a database from scratch (coding, 16 min). The full
  walkthrough on the scratch schema: requirements (a conference app:
  attendees, talks, rooms, speakers, schedules) -> entities -> PKs ->
  relationships (M:N via junction) -> constraints -> CREATE TABLEs
  (verified, state accumulates across blocks) -> test inserts ->
  a query that answers a requirement. The checklist recap as steps.
- j-06 Advanced SQL I — UPSERT and MERGE (coding, 14 min). INSERT ...
  ON CONFLICT DO NOTHING / DO UPDATE (the daily-driver upsert), the
  conflict target, RETURNING what happened, the moral: sync jobs and
  ETL live on this; MERGE (PG 15+): the when-matched/when-not syntax,
  one statement to synchronize two tables (verified on scratch).
- j-07 Advanced SQL II — JSON and arrays (coding, 14 min). jsonb vs
  json, -> vs ->> (object vs text), building with jsonb_build_object,
  a products metadata jsonb scratch demo, containment @>, arrays:
  text[] literal, ANY, array_agg, unnest (verified), when NOT to
  replace tables with JSON (schema honesty).
- j-08 Advanced SQL III — set mastery and graduation (coding, 14 min).
  UNION/INTERSCOMPLEMENT patterns for real questions (new-vs-returning
  customers via EXCEPT), LATERAL join (top-N per group, one clean
  example), a course-wide closing: the path from a-01 to here as steps,
  pointers to the case studies (#/sql/cases) and the SQL Lab as the
  ongoing practice home; what to learn next (one honest paragraph:
  performance at scale, psql mastery, a real project).

Exercises: 12 (4/4/4). Ideas: EXPLAIN-comparison questions (the exercise
output is the plan — keep expected rows small), transaction state
questions (do X then SELECT the result — remember validation re-seeds
per run: safe), normalization fixes (write the corrected CREATE TABLE
or the splitting query), upsert flows, jsonb queries, EXCEPT pattern,
LATERAL top-N. All with machine-verified expected outputs.

Mini project (Part J): "The analytics warehouse view layer" — build a
set of views over one dataset (e.g. banking) that answer the questions
the case studies ask, as a maintainable reporting layer.
