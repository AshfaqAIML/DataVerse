# TASK 3 — Parts F and G (14 lessons)

Read SQL-AUTHORING-BRIEF.md first. You write TWO files:
- src/content/sql/chapters/part-f.ts (SQL_PART_F) — 7 lessons
- src/content/sql/chapters/part-g.ts (SQL_PART_G) — 7 lessons

## PART F — "Joining Tables" (7 lessons, ~96 min)

Datasets: all six appear. Joins are THE heart of SQL — teach mechanics
with visuals (ASCII diagrams of matching rows) and real verified results.

- f-01 Why joins exist (concept + coding, 13 min). The orders+customers
  story: one fact split across tables (Part A recap, 2 sentences), then
  the first INNER JOIN with verified output, reading a two-table result.
- f-02 INNER JOIN mechanics (coding, 14 min). ON is the match rule, table
  aliases, qualifying columns (o.customer_id), joining with extra
  conditions in ON, column name collisions (table.column required).
  Visual: the matching-row picture.
- f-03 LEFT JOIN and RIGHT JOIN (coding, 14 min). Keep unmatched rows
  with NULLs (visual: padding with NULL), customers with no orders (the
  anti-join pattern WHERE right IS NULL), RIGHT JOIN as mirror, counting
  with LEFT JOIN (count(o.order_id) not count(*) — verified difference).
- f-04 FULL OUTER JOIN and CROSS JOIN (coding, 12 min). FULL when both
  sides have orphans (small crafted scratch tables), CROSS as intentional
  pairing (generate combinations: sizes x colors), the accidental
  cartesian explosion warning.
- f-05 Self joins — a table meeting itself (coding, 13 min). employees
  e JOIN employees m (the org chart with names, hr dataset), finding
  pairs within one table (doctors sharing a department), aliases are
  mandatory now.
- f-06 Joining many tables (coding, 15 min). Three- and four-table chains
  (customers->orders->order_items->products on ecommerce; students->
  enrollments->courses on university), join order (SQL optimizer decides —
  one sentence), building big queries one join at a time.
- f-07 Join practice: the interview gauntlet (coding, 15 min). All-lab:
  realistic multi-table business questions across datasets (retail stock
  with names, hospital patients with doctors/departments, banking
  customers with account totals).

## PART G — "Subqueries, CTEs & CASE" (7 lessons, ~96 min)

Datasets: university (recursive prereqs!), hr (org/raises), banking,
ecommerce, hospital.

- g-01 Subqueries in WHERE (coding, 14 min). IN (subquery), NOT IN (and
  its NULL trap — show it, recommend NOT EXISTS), ANY/ALL with
  comparisons, scalar subquery comparisons.
- g-02 Subqueries in SELECT and FROM (coding, 13 min). Scalar subqueries
  per row (careful: performance), derived tables (subquery AS alias in
  FROM, aggregate-then-join pattern: order counts joined to customers).
- g-03 Correlated subqueries and EXISTS (coding, 14 min). EXISTS /
  NOT EXISTS as the cleanest anti-join, correlated references, when
  EXISTS beats IN, same-table correlation (salary > department average).
- g-04 CTEs — readable pipelines (coding, 13 min). WITH one CTE, multiple
  CTEs consumed in sequence, CTEs vs derived tables (readability), CTE
  as the place to debug step by step.
- g-05 CASE — logic inside a query (coding, 14 min). Searched CASE,
  simple CASE, CASE in SELECT (labels/categories), CASE in ORDER BY,
  CASE returning NULL fallthrough rules.
- g-06 Conditional aggregation and pivots (coding, 14 min). SUM(CASE)
  per bucket, FILTER as the modern alternative (one comparison), turning
  rows into columns (a month-columns report with to_char + CASE), count
  per category in one row.
- g-07 Recursive CTEs — walking trees and graphs (coding, 14 min). The
  seed+union+recursive-branch anatomy (visual!), counting 1..10 (the
  canonical hello-recursive), the university prerequisite chain (which
  courses unlock CS 410 — BOUNDED recursion, the graph is finite but add
  safety), the hr reporting tree from the CEO down (employee depth).
  Warning callout: unbounded recursion hangs the engine — always bound.

Exercises: 12 per part (4/4/4). F: the classics (customers with no
orders, product-never-ordered, manager-of, multi-table totals).
G: IN/EXISTS anti-joins, derived-table aggregates, CTE pipelines, CASE
labelling, conditional aggregation, bounded recursion (course prereqs,
org depth). ALL solutions verified with sql-expected.ts.
