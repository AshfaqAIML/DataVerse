# TASK — write Part F

Read SQL-AUTHORING-BRIEF.md first (rules, verifier, THE ACCELERATOR, style).
Then read in order: ../src/lib/sqlcourse/types.ts, ../src/content/sql/chapters/part-e.ts
and part-b.ts (VERIFIED sibling parts — match structure/depth/workflow),
../src/content/sql/datasets.ts, ../public/sql-lab/datasets/*.sql,
../scripts/verify-sql-outputs.ts, ../scripts/compute-part-results.ts.

Write ONE file: ../src/content/sql/chapters/part-f.ts exporting SQL_PART_F
(the letter, the plan in SQL-TASK-3-FG/4-HI/5-J.md applies), with the lesson plan
below, 12 exercises (-b1..b4, -i1..i4, -a1..a4, mode "sql", 4/4/4),
8 assessment questions (-as-1..8), 1 mini project.

WORKFLOW: placeholders ("result: { columns: [], rows: [] }", "expected: { columns: [],
rows: [] }", expectError: "COMPUTE") -> bun scripts/compute-part-results.ts f ->
bun scripts/verify-sql-outputs.ts --part f (until Failed: 0) -> bunx tsc --noEmit.

KEY: labs must run cleanly after the lesson's sql blocks (DROP TABLE IF EXISTS
guards when rebuilding); lessons are independent (re-create needed tables);
don't collide with existing dataset table names; ordered needs ORDER BY only
when expected > 1 row; no NOW()/CURRENT_DATE in verified SQL; max 15 rows/output.
