# TASK H — write Part H: "Functions for Text, Numbers & Dates" (5 lessons)

Read SQL-AUTHORING-BRIEF.md first (rules, verifier, THE ACCELERATOR, style).
Then read: ../src/lib/sqlcourse/types.ts; ../src/content/sql/chapters/part-g.ts and
part-f.ts (VERIFIED siblings — match structure/workflow/depth); ../src/content/sql/datasets.ts;
../public/sql-lab/datasets/*.sql; ../scripts/verify-sql-outputs.ts; ../scripts/compute-part-results.ts.

Write ONE file: ../src/content/sql/chapters/part-h.ts exporting SQL_PART_H with:

LESSONS (slugs h-01..h-05, all kind "coding"):
- h-01 "Working with text I" (~13 min): upper/lower/initcap, trim, length, concat and ||
  (NULL propagation!), building readable labels on hr/ecommerce. 4-6 blocks.
- h-02 "Working with text II" (~14): substring/substr, left/right, split_part (emails),
  replace, position/strpos, lpad/rpad; NULL-in/NULL-out rule. LIKE and pattern matching
  may be folded here at the end (% and _, ILIKE) if it keeps the lesson coherent.
- h-03 "Dates and times I — the type system" (~13): date, timestamp, timestamptz,
  interval; extract/date_part; age(birthdate) on patients; callout: this course pins
  fixed date literals (DATE '2026-11-14') instead of CURRENT_DATE so outputs stay
  verifiable — no nondeterminism in verified SQL.
- h-04 "Dates and times II — arithmetic" (~14): INTERVAL '30 days', date + interval,
  date - date, date_trunc (day/week/month/year), length-of-stay on hospital
  admissions (discharged - admitted), month bucketing with to_char or date_trunc.
- h-05 "Formatting and casting" (~14): to_char for dates AND numbers (money formats),
  to_date/to_timestamp and failure modes, CAST(x AS type) and the :: shorthand,
  safe casts; one comparison of formatted output vs typed values.

Then: 12 exercises (h-b1..b4, h-i1..i4, h-a1..a4, mode "sql", 4/4/4 tiers, spread across
ecommerce/hospital/university/banking/hr/retail), 8 assessment questions (h-as-1..8),
1 mini project.

WORKFLOW (accelerator): placeholders -> bun scripts/compute-part-results.ts h ->
bun scripts/verify-sql-outputs.ts --part h (until Failed: 0) -> bunx tsc --noEmit.
Verify YOUR claimed numbers by reading outputs; fix prose if it disagrees.

KEY RULES: labs must run cleanly after the lesson's sql blocks; lessons independent;
no table-name collisions with datasets; ordered:true needs ORDER BY only when
expected > 1 row; NO NOW()/CURRENT_DATE/current_timestamp in verified SQL (fixed
literals only); max 15 rows per verified output; prompts >= 200 chars; explanations
>= 120 chars; why >= 200 chars; terms 3-5, mistakes 2-4, takeaways 3-5, quiz 2-3.

DONE = "Failed: 0" on --part h AND tsc clean. Quality bar = part-g.ts.
