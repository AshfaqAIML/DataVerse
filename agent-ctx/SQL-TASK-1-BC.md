# TASK 1 — Parts B and C (14 lessons)

Read SQL-AUTHORING-BRIEF.md first. You write TWO files:
- src/content/sql/chapters/part-b.ts (SQL_PART_B) — 7 lessons
- src/content/sql/chapters/part-c.ts (SQL_PART_C) — 7 lessons

## PART B — "Getting Started with PostgreSQL" (7 lessons, ~95 min)

- b-01 Installing PostgreSQL (kind: setup, 14 min). Windows/macOS/Linux
  installers + postgresql.org, verifying with psql --version. Use `psql`
  lang blocks for terminal transcripts (not executed). Note pgAdmin and
  DBeaver as GUI options. Motivate: local real PostgreSQL for life beyond
  the browser; the course needs no install to practice.
- b-02 Your SQL laboratory (setup, 12 min). How this course runs real
  PostgreSQL 18 in the browser (WebAssembly/PGlite), the isolation model
  (private in-memory copy, nothing to break, reset anytime), and a tour of
  the Lab: editor, Run (Ctrl+Enter), database selector, schema explorer,
  table viewer, results, errors, timing, history. End with 2 lab blocks
  (SELECT on ecommerce; one deliberate error to show the error panel).
- b-03 Databases and schemas (concept, 12 min). What a database is in
  PostgreSQL vs the server; CREATE DATABASE, schemas, the public schema,
  when apps use multiple databases. psql transcript blocks (\l, \c) plus
  sql blocks on the scratch schema. Dataset: none (scratch).
- b-04 CREATE TABLE (coding, 14 min). Column definitions, types preview
  (int, text, numeric, date, boolean — full types lesson is d-04),
  PRIMARY KEY in the definition, NOT NULL. Build a `books` table on the
  scratch schema across blocks (state accumulates). expectError demo:
  creating the same table twice (`relation "books" already exists`).
- b-05 INSERT (coding, 14 min). Single row, multi-row, explicit column
  lists (why always use them), INSERT ... RETURNING. Continue the books
  table. expectError: inserting a duplicate primary key (exact message).
- b-06 Meet psql, your terminal friend (setup, 12 min). psql transcripts:
  \dt, \d table, \c, \l, \q; running a .sql file with -f. Why CLI fluency
  matters for real work. psql lang blocks only + one lab.
- b-07 Practice: build a tiny library (coding, 15 min). All-lab lesson on
  the scratch schema: CREATE TABLE members + books + loans (with FKs),
  INSERT data, query it back. Fully hands-on, self-contained lab starters.

## PART C — "Querying Data with SELECT" (7 lessons, ~95 min)

Datasets: ecommerce (main), university, hr, retail, banking — spread them.

- c-01 SELECT — asking for data (coding, 14 min). Column lists vs SELECT *,
  expressions in SELECT (price * stock, || for names), column aliases with
  AS, casing of keywords (style). Real verified outputs on ecommerce.
- c-02 WHERE — filtering rows (coding, 14 min). Comparison operators,
  AND/OR/NOT, IN, BETWEEN (inclusive!), LIKE for text, parentheses for
  logic. NULL's three-valued logic teaser (points to d-05).
- c-03 ORDER BY — sorting (coding, 13 min). Multiple columns, ASC/DESC,
  sorting by alias/expression, NULLS LAST, the guarantee AND the limit:
  without ORDER BY, order is unknown — show it in prose.
- c-04 LIMIT and OFFSET (coding, 12 min). Top-N patterns, paging (LIMIT
  with OFFSET), why OFFSET paging is slow on big tables (one sentence,
  points to i/j). LIMIT without ORDER BY is nondeterministic — always pair.
- c-05 DISTINCT — unique values (coding, 12 min). DISTINCT on one column,
  multiple columns (row uniqueness), DISTINCT with ORDER BY, count of
  distinct values (preview of aggregates).
- c-06 Combining results: UNION, INTERSECT, EXCEPT (coding, 14 min).
  Column-count/type matching, UNION vs UNION ALL, sorting combined results.
  Use university or retail for examples.
- c-07 Putting it together (coding, 16 min). A guided tour of realistic
  single-table questions across datasets — 4-5 lab blocks, each a small
  business question solved with the clause toolbox of this part.

Exercises: 12 per part (4/4/4, sql mode, datasets spread across the six;
Beginner = single-clause queries; Advanced = combining 3+ clauses, e.g.
"top 3 cities by customer count with names in one column").
