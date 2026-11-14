# TASK 4 — Parts H and I (12 lessons)

Read SQL-AUTHORING-BRIEF.md first. You write TWO files:
- src/content/sql/chapters/part-h.ts (SQL_PART_H) — 6 lessons
- src/content/sql/chapters/part-i.ts (SQL_PART_I) — 6 lessons

## PART H — "Functions for Text, Numbers & Dates" (6 lessons, ~82 min)

Datasets: ecommerce (names/emails), retail (products), university
(names/terms), banking (timestamps), hospital (dates).

- h-01 Working with text I (coding, 13 min). upper/lower/initcap, trim
  (and btrim/ltrim/rtrim), length, concat and || (NULL propagation!),
  concatenating names for display (verified on hr/ecommerce).
- h-02 Working with text II (coding, 14 min). substring/substr, left/
  right, split_part (emails/emails on university, phone formats),
  replace, position/strpos, lpad/rpad, reversing; NULL-in/NULL-out rule.
- h-03 Pattern matching (coding, 14 min). LIKE with % and _ , ILIKE,
  NOT LIKE, escaping literals; regular expressions with ~, ~*, and
  regexp_replace / regexp_matches basics (keep regex gentle — two or
  three patterns, not a regex course).
- h-04 Dates and times I — the type system (coding, 13 min). date,
  timestamp, timestamptz, interval as a type; extracting parts
  (extract, date_part), age(birthdate) on patients (hospital), the
  CURRENT_* family — and why THIS COURSE pins fixed dates instead
  (determinism callout: outputs must be verifiable).
- h-05 Dates and times II — arithmetic (coding, 14 min). Intervals
  (INTERVAL '30 days'), date + interval, date - date, date_trunc (day/
  week/month/year — verified month grouping), overlaps (mention),
  admit/discharge length-of-stay on hospital (age(discharged_at,
  admitted_at) or subtraction), age next-birthday patterns.
- h-06 Formatting and casting (coding, 14 min). to_char (dates AND
  numbers — money formats), to_date / to_timestamp (and their failure
  modes), CAST(x AS type), the :: shorthand, safe casts with
  to_number; text output vs typed values.

## PART I — "Window Functions, Views & Indexes" (6 lessons, ~84 min)

Datasets: hr (org, salaries, raises), banking (running balances!),
university (GPA ranks), ecommerce (top products), hospital.

- i-01 Window functions I — ranking rows (coding, 14 min). What a window
  function IS (aggregate+memory of neighbors; visual: rows with a
  moving spotlight), OVER (), row_number, rank vs dense_rank (ties —
  verified), the ability to keep all rows while ranking.
- i-02 Window functions II — partitions (coding, 14 min). PARTITION BY
  (rank per department, hr), ORDER BY inside OVER (changing window
  scope), aggregates over windows (sum over partition), the crucial
  difference vs GROUP BY: rows survive (side-by-side comparison).
- i-03 Window functions III — time travel in rows (coding, 14 min).
  lag/lead (salary raises from history, banking balance deltas —
  verified on the ledger), first_value/last_value, ntile (quartiles),
  running totals with ORDER BY in OVER (banking ledger — the dataset's
  balance_after exists precisely for this comparison).
- i-04 Views — saved queries (coding, 13 min). CREATE VIEW as a named
  query, why (simplicity, consistency, security mention), replacing
  (CREATE OR REPLACE), a view over a join used like a table, the
  no-extra-speed caveat.
- i-05 Indexes — how PostgreSQL finds rows fast (coding, 15 min). Without
  an index: sequential scan; CREATE INDEX, the B-tree mental model
  (visual: book index), EXPLAIN before/after (verified plans on a
  scratch table with generated rows via generate_series), when indexes
  DON'T help (function on column, leading-wildcard LIKE), write-cost
  tradeoff, primary keys are indexed automatically.
- i-06 Practice: the analytics desk (coding, 15 min). All-lab: ranking
  and running-total business questions across hr/banking/university/
  ecommerce (top earner per department, customer running totals, GPA
  ranks, month-over-month deltas).

Exercises: 12 per part (4/4/4) — string cleaning (emails/names), date
bucketing (months, ages), pattern filters, to_char reports for H;
rankings, lag/lead deltas, running totals, per-group top-N (the classic:
top 3 accounts per branch via row_number in a CTE) for I.
