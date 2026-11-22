/**
 * SQL End-of-Subject Assessment — the final exam promised by the
 * registry (45 minutes, 28 questions, pass mark 80%).
 *
 * Scope: every part of the course, weighted by size and centrality —
 * the foundation parts (B-I) carry three questions each, the
 * databases-before-SQL part A carries two, and the professional part J
 * closes with two, rising from recall (definitions, syntax) through
 * application (which clause, which join) to transfer (schema design,
 * forensics, production incidents).
 *
 * Question ids: sx-1 … sx-28.
 */
import type { FinalExam } from "@/lib/finalcourse/types";

export const SQL_FINAL_EXAM: FinalExam = {
  title: "SQL End-of-Subject Assessment",
  minutes: 45,
  passMark: 80,
  questions: [
    // ----- Part A: databases before SQL (sx-1 … sx-2) -----
    {
      id: "sx-1",
      prompt: "A colleagues table has two rows with id 7. Which rule is broken, and what does the engine do about it?",
      options: [
        { text: "The UNIQUE rule — and PostgreSQL silently allows one duplicate per table", correct: false, feedback: "No silent allowance exists; a PRIMARY KEY is stricter than UNIQUE anyway." },
        { text: "The primary key rule: pk values must identify each row, so duplicates are impossible — the engine REJECTS the second insert with an error before it ever lands", correct: true, feedback: "Exactly — lesson a-05: no row without it, no duplicate values; the database polices its own keys." },
        { text: "Nothing — ids are only a convention the application should respect", correct: false, feedback: "A PRIMARY KEY constraint is engine-enforced, not a convention." },
        { text: "The foreign key rule, because ids reference other tables", correct: false, feedback: "Foreign keys point OUT to other tables; this is about the table's own identity." },
      ],
      explanation: "A primary key is a promise the engine keeps: non-null and unique. The write that would break the promise fails loudly at the door — which is exactly why real systems rely on keys instead of hoping.",
    },
    {
      id: "sx-2",
      prompt: "orders.customer_id is declared a FOREIGN KEY referencing customers.id. Someone inserts an order for customer_id 999, who does not exist. What happens?",
      options: [
        { text: "The row is accepted; the reference is checked later by a cleanup job", correct: false, feedback: "Foreign keys check at write time, not on a schedule." },
        { text: "The insert fails: the database-checked promise says every connection points somewhere real — 999 is refused", correct: true, feedback: "Right — lesson a-06: the engine validates the reference before the row lands." },
        { text: "The row is accepted with customer_id set to NULL automatically", correct: false, feedback: "Nothing rewrites your data; the write simply does not happen." },
        { text: "A new customer 999 is created so the reference stays valid", correct: false, feedback: "The engine never invents rows on your behalf." },
      ],
      explanation: "A foreign key turns 'this connection is real' from an application's hope into a database guarantee. Orphaned rows cannot exist because the writes that would create them are refused.",
    },
    // ----- Part B: getting started with PostgreSQL (sx-3 … sx-5) -----
    {
      id: "sx-3",
      prompt: "Which statement truthfully describes `CREATE TABLE books (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, title text NOT NULL, price numeric(6,2));`?",
      options: [
        { text: "It creates the table and fills it with example rows so you can query immediately", correct: false, feedback: "CREATE TABLE defines structure only; zero rows exist until you INSERT." },
        { text: "It defines a table whose id is engine-numbered, whose title is mandatory, and whose price carries at most six digits with two after the decimal point", correct: true, feedback: "Exactly — structure, identity and protection declared in one statement (lessons b-04, d-06)." },
        { text: "It creates a temporary table that disappears when the session ends", correct: false, feedback: "Temporary tables need the TEMP keyword; this is a permanent table." },
        { text: "It fails because PRIMARY KEY must be declared as a separate statement", correct: false, feedback: "Column constraints can ride along in the column list — as they do here." },
      ],
      explanation: "CREATE TABLE is the birth certificate of a schema: names, types, and the rules (NOT NULL, PRIMARY KEY, numeric precision) the engine will enforce on every future write. IDENTITY hands out the ids so two writers never collide.",
    },
    {
      id: "sx-4",
      prompt: "Why do the course's inserts name their columns — `INSERT INTO books (title, price) VALUES (...)` — instead of relying on position?",
      options: [
        { text: "It is faster: PostgreSQL skips a column-resolution step", correct: false, feedback: "Performance is not the reason; correctness is." },
        { text: "Because the statement must list every column anyway", correct: false, feedback: "It must not — unlisted columns take their defaults (id from IDENTITY, for one)." },
        { text: "Named columns survive table changes: reordering or adding columns breaks positional inserts, not named ones — and RETURNING shows what actually landed", correct: true, feedback: "Right — explicit columns plus RETURNING: the insert discipline of lessons b-05." },
        { text: "Because VALUES without a column list is invalid SQL", correct: false, feedback: "Positional inserts are legal — they are just fragile." },
      ],
      explanation: "Positional inserts bind your data to the table's column ORDER; named inserts bind it to column MEANING. Schemas evolve; order changes; meaning survives. RETURNING closes the loop by showing the row the engine actually stored.",
    },
    {
      id: "sx-5",
      prompt: "In psql you want the definition of a table you created earlier, columns and types included. The direct route is…",
      options: [
        { text: "SELECT * FROM the table and read the column headers", correct: false, feedback: "That shows the DATA, not the definition — and an empty table shows nothing at all." },
        { text: "\\d tablename — the describe meta-command", correct: true, feedback: "Correct — lesson b-06's terminal friend: \\d prints the schema, not the rows." },
        { text: "DESCRIBE tablename", correct: false, feedback: "That spelling belongs to other databases; PostgreSQL's psql uses backslash meta-commands." },
        { text: "SHOW COLUMNS FROM tablename", correct: false, feedback: "Another database's dialect — psql answers with \\d." },
      ],
      explanation: "psql's backslash commands talk to the client, not the database: \\d describes, \\dt lists tables, \\l lists databases. Data queries ask the engine; meta-commands ask the tool — lesson b-06's split, learned once.",
    },
    // ----- Part C: querying data with SELECT (sx-6 … sx-8) -----
    {
      id: "sx-6",
      prompt: "A support query needs: every customer whose name starts with 'An', from cities Berlin OR Munich, who registered in 2024. Which WHERE toolkit matches?",
      options: [
        { text: "name = 'An%' AND city IN ('Berlin', 'Munich') AND year(registered) = 2024", correct: false, feedback: "= cannot match a pattern, and year() is not PostgreSQL's extractor." },
        { text: "name LIKE 'An%' AND city IN ('Berlin', 'Munich') AND registered BETWEEN '2024-01-01' AND '2024-12-31'", correct: true, feedback: "Exactly the toolkit of lesson c-02: LIKE for patterns, IN for sets, BETWEEN for ranges." },
        { text: "name LIKE '%An' AND city = 'Berlin' OR 'Munich' AND registered >= 2024", correct: false, feedback: "The pattern anchors at the wrong end, OR binds looser than you think, and 'Munich' alone is not a condition." },
        { text: "name MATCHES 'An*' AND city ANY ('Berlin', 'Munich') AND registered = 2024", correct: false, feedback: "MATCHES and this ANY spelling are not SQL at all." },
      ],
      explanation: "LIKE 'An%' anchors the pattern at the start; IN holds the set of allowed cities; BETWEEN covers the date range. AND combines them — and precedence is why the mis-parenthesized OR version is a different (wrong) query entirely.",
    },
    {
      id: "sx-7",
      prompt: "A query returns rows in a different order on two runs. The report needs a stable top-10 by revenue. What does the course say?",
      options: [
        { text: "Databases usually return insertion order — just re-insert the rows", correct: false, feedback: "There is no promised order without ORDER BY, insertion or otherwise." },
        { text: "Without ORDER BY, row order is an implementation detail that can change between runs; ORDER BY revenue DESC plus LIMIT 10 is the only guaranteed, stable answer", correct: true, feedback: "Exactly — lesson c-03: ORDER BY is the ONLY source of guaranteed order, and LIMIT takes the top of it." },
        { text: "Add OFFSET 10 to freeze the order", correct: false, feedback: "OFFSET skips rows — it promises nothing about ordering." },
        { text: "Sort the results in the application after fetching; SQL cannot order", correct: false, feedback: "SQL orders perfectly — with ORDER BY; pushing it to the application wastes the engine's sorted machinery." },
      ],
      explanation: "Any order you did not ask for is a coincidence of the plan, not a promise. ORDER BY is the contract; LIMIT carves the top; OFFSET pages past what you have seen — pagination's whole foundation.",
    },
    {
      id: "sx-8",
      prompt: "You stack two SELECTs with UNION. Both ran 40 and 60 rows, and the two sets share 12 rows. What does UNION return, and what does UNION ALL return?",
      options: [
        { text: "UNION: 88 rows — UNION: 100", correct: false, feedback: "UNION is not a subtractor; shared rows are merged, not removed entirely." },
        { text: "UNION: 88 (100 minus the 12 duplicates) — UNION ALL: 100 (everything, duplicates kept)", correct: true, feedback: "Correct — lesson c-06: UNION deduplicates across the whole stack; UNION ALL keeps every row and skips the dedup work." },
        { text: "UNION: 100 — UNION ALL: 88", correct: false, feedback: "The other way around: the deduplicating one is UNION." },
        { text: "Both return 100; the difference is only column naming", correct: false, feedback: "Column matching is shared, but the duplicate handling is the real difference." },
      ],
      explanation: "UNION merges result sets and removes duplicates across the stack; UNION ALL keeps every occurrence. ALL is cheaper when duplicates are impossible or wanted — a decision you now make on purpose, not by accident.",
    },
    // ----- Part D: changing data & integrity (sx-9 … sx-11) -----
    {
      id: "sx-9",
      prompt: "A teammate runs `UPDATE accounts SET status = 'closed'` and closes 40,000 accounts, meaning to close one. What discipline does the course extract from exactly this accident?",
      options: [
        { text: "Always run updates at night when fewer users are affected", correct: false, feedback: "The same wrong rows get updated at 3 a.m." },
        { text: "Write the WHERE first, run it as a SELECT to see the blast radius, then run the UPDATE — and let a transaction guard it", correct: true, feedback: "Exactly the lessons d-01/d-02 ritual: prove the target set before you change it." },
        { text: "Use LIMIT 1 on the UPDATE so only one row can change", correct: false, feedback: "PostgreSQL UPDATE takes no LIMIT — the guard must be a correct WHERE." },
        { text: "Nothing — the mistake is unrecoverable by nature", correct: false, feedback: "Painful but often recoverable — and with a transaction wrapping it, ROLLBACK makes it trivially so (lesson j-02)." },
      ],
      explanation: "UPDATE and DELETE do exactly what their WHERE says — all of it, instantly. The professional pattern: draft the WHERE, SELECT with it, count the rows, then update inside a transaction you can still abandon.",
    },
    {
      id: "sx-10",
      prompt: "Which set of rules can live IN THE TABLE definition and be enforced by the engine on every write, forever?",
      options: [
        { text: "NOT NULL, UNIQUE, CHECK, DEFAULT, primary and foreign keys", correct: true, feedback: "Correct — lesson d-03's full constraint toolbox: the database that protects itself." },
        { text: "Only NOT NULL — the rest are application-level policies", correct: false, feedback: "UNIQUE, CHECK, DEFAULT and key constraints are all engine-enforced schema rules." },
        { text: "Sorting rules and query timeouts", correct: false, feedback: "Those are session or query settings, not table constraints." },
        { text: "Column names and types — nothing more", correct: false, feedback: "Types are the start of the rules, not the end." },
      ],
      explanation: "Constraints are rules the engine cannot forget: NOT NULL refuses holes, UNIQUE refuses twins, CHECK refuses nonsense values, DEFAULT fills gaps, keys guard identity and references. A rule in the schema beats a rule in every application that will ever touch it.",
    },
    {
      id: "sx-11",
      prompt: "`SELECT * FROM tasks WHERE assignee = NULL;` returns zero rows, yet you can SEE rows with assignee empty. Why?",
      options: [
        { text: "The column stores empty strings, and NULL is a different value", correct: false, feedback: "Possible in some rows, but the course's point is deeper: = NULL can never be true at all." },
        { text: "NULL means unknown, and comparing unknown with = yields unknown — never true. The rows exist; the question cannot match them. Ask with IS NULL", correct: true, feedback: "Exactly lesson d-05's three-valued logic: = NULL asks a question whose answer is not true." },
        { text: "The = operator is case-sensitive and NULL is lowercase somewhere", correct: false, feedback: "Case has nothing to do with it; NULL is not a string." },
        { text: "NULL rows are hidden from SELECT * by default", correct: false, feedback: "SELECT * happily returns NULLs — it is the comparison that fails, not the display." },
      ],
      explanation: "NULL is unknown — not zero, not empty string. Unknown = anything is unknown, and WHERE keeps only TRUE. The one true question is IS NULL (and its partner IS NOT NULL); everything else about NULL surprises exactly once — this exam question is your once.",
    },
    // ----- Part E: aggregating data (sx-12 … sx-14) -----
    {
      id: "sx-12",
      prompt: "A 1000-row reviews table has 200 rows with NULL in rating. What do count(*) and count(rating) return?",
      options: [
        { text: "1000 and 1000 — count counts rows", correct: false, feedback: "Only one of them counts rows; the other counts non-null VALUES." },
        { text: "1000 and 800 — count(*) counts rows, count(rating) skips the NULLs, because aggregates quietly skip what is unknown", correct: true, feedback: "Exactly lesson e-01: NULL quietly skipped — the difference between 1000 and 800 is the whole story." },
        { text: "800 and 1000 — count(column) is the row counter", correct: false, feedback: "The other way around: the asterisk is the row counter." },
        { text: "Both return 800; NULL rows are excluded from aggregates", correct: false, feedback: "count(*) excludes nothing — it counts the rows themselves." },
      ],
      explanation: "count(*) answers 'how many rows'; count(rating) answers 'how many known ratings'. The gap between them is a free data-quality report. sum, avg, min and max skip NULLs by the same quiet rule — averages over partial data are partial averages.",
    },
    {
      id: "sx-13",
      prompt: "You want product categories whose AVERAGE price exceeds 50. Why is the condition's home HAVING, not WHERE?",
      options: [
        { text: "Either works; HAVING is just the modern spelling", correct: false, feedback: "They filter different things at different times — the most confused pair in SQL, says lesson e-03, for good reason." },
        { text: "WHERE filters rows BEFORE grouping and cannot see an average that does not exist yet; HAVING filters the finished groups — avg() over 50 is a fact about a group, so it lives in HAVING", correct: true, feedback: "Exactly: rows first, groups second; group facts are HAVING's jurisdiction." },
        { text: "WHERE cannot use aggregate functions because of a parser bug", correct: false, feedback: "Not a bug — a logical impossibility: the single rows WHERE sees have no average." },
        { text: "HAVING runs faster than WHERE, so aggregates always go there", correct: false, feedback: "WHERE is actually the cheaper place — which is why row-level conditions belong there." },
      ],
      explanation: "The pipeline is WHERE (rows) -> GROUP BY (groups) -> HAVING (groups again). Conditions about single rows go early in WHERE where they cut the work down; conditions about aggregates go late in HAVING where the aggregates exist to be tested.",
    },
    {
      id: "sx-14",
      prompt: "A per-category revenue report also selects the product NAME and fails with 'column products.name must appear in the GROUP BY clause'. What is the honest reading?",
      options: [
        { text: "A syntax slip — wrap name in max() to silence it", correct: false, feedback: "It silences the error by inventing a rule: max(name) picks an arbitrary-ish name per group and hides the design problem." },
        { text: "The engine is guarding meaning: with one row per category, WHICH product's name should it print? Either group by name too (per-product rows), or drop name from the SELECT", correct: true, feedback: "Right — the error is the engine refusing to guess; lesson e-02/e-05's grouping discipline." },
        { text: "The table needs an index on name first", correct: false, feedback: "Indexes change how rows are found, not what a grouped query means." },
        { text: "GROUP BY only allows the aggregate columns in SELECT", correct: false, feedback: "The grouping keys belong in SELECT too — what is forbidden is ungrouped, unaggregated extras." },
      ],
      explanation: "Every SELECT column must be single-valued per output row: either it is a grouping key or it lives inside an aggregate. The error is not pedantry — one row per category genuinely has no ONE name. PostgreSQL makes you say which you meant.",
    },
    // ----- Part F: joining tables (sx-15 … sx-17) -----
    {
      id: "sx-15",
      prompt: "customers has a member with no orders. An INNER JOIN of customers to orders on customer_id…",
      options: [
        { text: "Returns the customer once with NULL order columns", correct: false, feedback: "That is the LEFT JOIN's behavior — INNER keeps matches only." },
        { text: "Does not return that customer at all: INNER keeps only rows where the key matches on both sides", correct: true, feedback: "Exactly — lesson f-01: the join key matches rows, and INNER keeps the matches." },
        { text: "Returns the customer with an error flag column", correct: false, feedback: "No flag exists; the row is simply absent." },
        { text: "Returns every customer because the left table is always preserved", correct: false, feedback: "Preserving the left side is precisely what an OUTER (LEFT) join is for." },
      ],
      explanation: "INNER JOIN answers 'show me the connections': a row appears when its key matches on BOTH sides. The never-ordering customer is invisible to it — which is why the question 'who has never ordered?' needs a different join, or an anti-join.",
    },
    {
      id: "sx-16",
      prompt: "You need the customers who have NEVER placed an order. The course's LEFT JOIN pattern is…",
      options: [
        { text: "LEFT JOIN orders, then WHERE o.order_id IS NULL — the unmatched left rows are NULL-padded, and that NULL is the fingerprint of 'no match'", correct: true, feedback: "Exactly — lesson f-03's anti-join: the outer join preserves the side, the NULL pad finds the never-matchers." },
        { text: "INNER JOIN with WHERE order_id IS NULL", correct: false, feedback: "INNER drops the unmatched customers first; there is nothing left to test for NULL." },
        { text: "LEFT JOIN with ORDER BY order_id NULLS LAST", correct: false, feedback: "Sorting moves rows around; it neither keeps nor finds the unmatched." },
        { text: "CROSS JOIN customers and orders, then count", correct: false, feedback: "A cross join pairs EVERYTHING with EVERYTHING — the opposite of what you need." },
      ],
      explanation: "LEFT JOIN keeps every customer, padding the missing side with NULLs. WHERE right_key IS NULL then keeps exactly the padded rows — the customers whose order side came back empty. The anti-join: a question about absence, asked with a join about presence.",
    },
    {
      id: "sx-17",
      prompt: "You join orders (1,000 rows) to order_items (3 rows per order, average) and count(*): the answer is about 3,000. A teammate expected 1,000. What happened?",
      options: [
        { text: "The join duplicated orders — corrupting the data", correct: false, feedback: "Nothing is corrupted; the join is honestly modeling a one-to-many relationship." },
        { text: "Nothing is wrong: a one-to-many join legitimately returns one row PER MATCH — the order count must be count(DISTINCT order_id), or the fan-out must be aggregated in a subquery first", correct: true, feedback: "Right — lesson f-02's join mechanics: fan-out is the join telling the truth about multiplicity." },
        { text: "The join should have used DISTINCT to prevent multiplication", correct: false, feedback: "SELECT DISTINCT collapses identical RESULT rows; three different items per order are not identical." },
        { text: "PostgreSQL is caching stale counts; restart the session", correct: false, feedback: "The count is fresh and correct — for the question that was actually asked." },
      ],
      explanation: "Joins multiply rows along relationships: one order with three items produces three joined rows. Counting orders after such a join needs count(DISTINCT orders.id), or pre-aggregating the items side. Fan-out is not a bug; forgetting it is.",
    },
    // ----- Part G: subqueries, CTEs & CASE (sx-18 … sx-20) -----
    {
      id: "sx-18",
      prompt: "`WHERE id NOT IN (SELECT customer_id FROM blacklists)` returns fewer rows than expected. The blacklist table has a NULL customer_id. Diagnosis?",
      options: [
        { text: "The NULL is excluded from NOT IN, so it cannot matter", correct: false, feedback: "It matters enormously: NOT IN against a set containing NULL can never produce TRUE." },
        { text: "The classic NOT IN NULL trap: 'x NOT IN (... , NULL)' is unknown, never true — so EVERY row fails the test. Use NOT EXISTS, or clean the set with a WHERE customer_id IS NOT NULL inside", correct: true, feedback: "Exactly lesson g-01's trap — one NULL inside the set poisons the whole NOT IN." },
        { text: "NOT IN is case-sensitive and the ids have different casing", correct: false, feedback: "Numbers have no casing; the mechanism here is three-valued logic, again." },
        { text: "The subquery ran on the wrong table", correct: false, feedback: "The table is right; the NULL inside it is the culprit." },
      ],
      explanation: "NOT IN asks, for each row, 'is this different from ALL of them?' — and 'different from unknown' is unknown. One NULL in the set makes every answer unknown, and WHERE keeps only TRUE. NOT EXISTS is NULL-safe; or filter the NULLs out of the inner query first.",
    },
    {
      id: "sx-19",
      prompt: "A 40-line query nests three subqueries inside each other and nobody can review it. The course's restructure is…",
      options: [
        { text: "Split it into three separate queries and merge the results in the application", correct: false, feedback: "Sometimes necessary, but the engine can keep it as ONE query — readable AND optimized." },
        { text: "WITH named steps: each stage becomes a named CTE, defined at the top and fed into the next — a readable pipeline the planner still optimizes as one query", correct: true, feedback: "Exactly lesson g-04: CTEs name the steps; the debugging ritual reads them top to bottom." },
        { text: "Create a VIEW for the entire query and never look inside again", correct: false, feedback: "A view hides complexity rather than structuring it — and someone will have to look inside eventually." },
        { text: "Add comments explaining each nested level", correct: false, feedback: "Comments document nesting; CTEs replace it." },
      ],
      explanation: "A CTE pipeline reads like the analysis you actually did: clean_payments AS (...), monthly AS (...), ranked AS (...), then a small final SELECT. Same work, same plan, but each step has a name a reviewer can check — and you can debug any stage alone.",
    },
    {
      id: "sx-20",
      prompt: "A single grouped query must report, per region: total sales, and among them the online share. The cleanest PostgreSQL shape is…",
      options: [
        { text: "Two queries UNIONed together, then pivoted by hand", correct: false, feedback: "Fragile plumbing for something the engine computes in one pass." },
        { text: "GROUP BY region with sum(amount) and sum(amount) FILTER (WHERE channel = 'online') — conditional aggregation beside the total", correct: true, feedback: "Exactly — lesson e-04's FILTER, or its twin SUM(CASE) from lesson g-05." },
        { text: "GROUP BY region, channel — then filter the report in the application", correct: false, feedback: "Works, but splits the report across rows and pushes logic out of the database for no reason." },
        { text: "A window function partitioned by region and channel", correct: false, feedback: "Windows keep every row; you want one row per region with two columns — aggregation's job." },
      ],
      explanation: "FILTER adds a WHERE to a single aggregate: sum(x) FILTER (WHERE cond) totals only the matching subset, inside the same GROUP BY as the plain sum(x). One row per region, total and share side by side — the reporting desk's cleanest tool.",
    },
    // ----- Part H: functions for text, numbers & dates (sx-21 … sx-23) -----
    {
      id: "sx-21",
      prompt: "`first_name || ' ' || last_name` returns NULL for some customers. Why, and what is the NULL-safe spelling?",
      options: [
        { text: "|| is deprecated and randomly fails; use + instead", correct: false, feedback: "|| is the standard concatenation operator — the behavior is logic, not a fault." },
        { text: "|| is all-or-nothing: one NULL anywhere makes the whole result NULL. concat() and concat_ws() skip NULLs instead — concat_ws(' ', first, last) is the safe label builder", correct: true, feedback: "Exactly lesson h-01: gluing columns when NULL is watching." },
        { text: "The column types mismatch; cast last_name to text first", correct: false, feedback: "Both are text already; the NULL is the cause, not the types." },
        { text: "It only looks like NULL in the terminal; the data is fine", correct: false, feedback: "The result genuinely IS NULL — a label that silently vanishes." },
      ],
      explanation: "|| propagates unknown: unknown glued to anything stays unknown. concat() treats NULL as empty, and concat_ws(sep, ...) does the same while inserting the separator only between real values — which is why it builds names that survive missing parts.",
    },
    {
      id: "sx-22",
      prompt: "An app stores '2026-03-14 09:30' as text and needs to add 90 days, then report the month name. The course's diagnosis and fix?",
      options: [
        { text: "Cast to a real temporal type first: the text is a costume, not a timestamp. Then date + interval '90 days' does the arithmetic and extract()/to_char() reads the month off the result", correct: true, feedback: "Exactly lessons h-03/h-04: types first, then arithmetic with interval, then extract the pieces you report." },
        { text: "Add 90 to the day number in the string, carrying months by hand", correct: false, feedback: "Reimplementing the calendar in application code — every leap year will find you." },
        { text: "Text is fine for storage; convert only at display time", correct: false, feedback: "Arithmetic on text is impossible — the conversion must happen BEFORE the addition." },
        { text: "Store the month name in an extra column to avoid computing it", correct: false, feedback: "A second copy of a derivable fact is a consistency bug waiting for its first update." },
      ],
      explanation: "The four temporal types — date, timestamp, timestamptz, interval — exist so the ENGINE owns the calendar: casting in, interval arithmetic, age() for distances, extract()/to_part for pieces. Text masquerading as a date gives none of that and sorts wrong too.",
    },
    {
      id: "sx-23",
      prompt: "A products table stores color and size in one code like 'RED-XL'. You need the two halves as separate columns. The direct tool is…",
      options: [
        { text: "substring and split_part — text functions built for slicing and splitting structured text", correct: true, feedback: "Right — lesson h-02: split_part(code, '-', 1) and (..., 2) deliver the halves." },
        { text: "LIKE with wildcards", correct: false, feedback: "LIKE matches patterns; it does not extract the pieces." },
        { text: "A window function partitioned by the code", correct: false, feedback: "Windows rank and aggregate rows over partitions; they never cut strings." },
        { text: "CASE for 'RED-' and CASE for '-XL', enumerating every value", correct: false, feedback: "A lookup table for every possible code — unmaintainable the day a new color ships." },
      ],
      explanation: "split_part(text, sep, n) splits on a delimiter and hands back part n; left/right/substring slice by position; replace and position find and rewrite. The text-function shelf exists precisely for codes that should have been columns — and lesson j-03 would eventually cure the design.",
    },
    // ----- Part I: window functions, views & indexes (sx-24 … sx-26) -----
    {
      id: "sx-24",
      prompt: "Three employees tie for 2nd place by sales. What do row_number(), rank() and dense_rank() assign them (and the next, 4th-place employee)?",
      options: [
        { text: "All three functions give the tied group the same number", correct: false, feedback: "Each treats ties differently — that is why all three exist." },
        { text: "row_number(): 2, 3, 4 then 5 (arbitrary order within the tie, no repeats); rank(): 2, 2, 2 then 5 (repeats, gaps); dense_rank(): 2, 2, 2 then 3 (repeats, no gaps)", correct: true, feedback: "Exactly — lesson i-01's ladder: arbitrary, gapped, and dense — three answers to 'what does a tie mean?'" },
        { text: "row_number(): 2, 2, 2; rank(): 2, 3, 4; dense_rank(): 2, 2, 2", correct: false, feedback: "Swapped: repeats-with-gaps is rank(); the never-repeating one is row_number()." },
        { text: "All three skip the tie and continue from 5 for everyone", correct: false, feedback: "Only rank() leaves the gap; the others do not." },
      ],
      explanation: "row_number() numbers rows (ties broken arbitrarily), rank() numbers equals equally and leaves gaps after them, dense_rank() numbers equals equally with no gap. Choosing between them is choosing what 'top 10' means when there are ties — a business decision the SQL must encode.",
    },
    {
      id: "sx-25",
      prompt: "What is a view, in one honest sentence, and what happens when the base tables change?",
      options: [
        { text: "A snapshot copy of a query's results; base-table changes do not show until the view is refreshed", correct: false, feedback: "Views store the QUERY, not the results — there is no refresh to forget." },
        { text: "A saved query under a name, queried like a table — and because it stores no data, base-table updates show through instantly on every use", correct: true, feedback: "Exactly lesson i-04: the view is the query; the data always comes fresh from the base tables." },
        { text: "A separate table kept in sync by triggers", correct: false, feedback: "That describes materialized views' cousins or replication — an ordinary view copies nothing." },
        { text: "A permission mask that hides all changes from viewers", correct: false, feedback: "Views CAN restrict columns and rows, but they hide nothing from the engine — changes flow through." },
      ],
      explanation: "CREATE VIEW stores a SELECT under a name. Every query against it runs that SELECT against the live tables — joins included — so it is always current and never stale. CREATE OR REPLACE evolves the definition in place; that is the whole maintenance story.",
    },
    {
      id: "sx-26",
      prompt: "You indexed last_name, but `WHERE lower(last_name) = 'nguyen'` still seq-scans. Then you try `LIKE '%son'` — also slow. Why does the index not help either query?",
      options: [
        { text: "The index is broken and should be rebuilt", correct: false, feedback: "The index is fine; the queries ask it a question it cannot answer." },
        { text: "A B-tree indexes the raw values; a function around the column (lower(...)) or a LEADING wildcard ('%...') transforms or hides the sort order the index lives on — index the expression instead, or anchor the pattern", correct: true, feedback: "Exactly lesson i-05: functions on the column and leading wildcards strand you back in a sequential scan." },
        { text: "Indexes only work on numeric columns", correct: false, feedback: "B-trees index text perfectly — when the query uses the raw column." },
        { text: "LIKE never uses indexes under any circumstances", correct: false, feedback: "An ANCHORED pattern like 'Ng%' can use one; the leading wildcard is what kills it." },
      ],
      explanation: "An index is a sorted structure over the column's actual values. lower(last_name) sorts differently, and '%son' does not say where the string starts — neither can ride the B-tree. The fixes: an index on the expression, or a pattern anchored at its start.",
    },
    // ----- Part J: professional PostgreSQL (sx-27 … sx-28) -----
    {
      id: "sx-27",
      prompt: "A report query got slow. You run it under EXPLAIN ANALYZE and the plan's most expensive node is a Sort. What are you actually reading, and what is the classic next move?",
      options: [
        { text: "A list of syntax errors with line numbers", correct: false, feedback: "The query ran; a plan is not an error report." },
        { text: "The recipe the planner chose — scans, sorts, joins — with cost/rows per node and ANALYZE's real timings; an expensive Sort points at either an index that could supply the order, or a missing one", correct: true, feedback: "Exactly lesson j-01: find the expensive node, then ask why the work exists at all." },
        { text: "The number of rows the query returned, nothing more", correct: false, feedback: "Row counts appear, but the node tree with costs is the point." },
        { text: "A list of unused columns, ranked", correct: false, feedback: "The plan describes work, not style." },
      ],
      explanation: "EXPLAIN shows the plan the planner chose; ANALYZE executes it and records what each node really cost. Reading top-down for the expensive node — a Sort an index could have supplied, a Seq Scan an index could have skipped — is the optimization loop: measure, then change one thing.",
    },
    {
      id: "sx-28",
      prompt: "A bank transfer is two UPDATEs: debit one account, credit another. After the debit, the process dies. What does the transactions discipline of the course save you, and what are the magic words?",
      options: [
        { text: "Nothing — the debit is a committed fact the moment the UPDATE runs", correct: false, feedback: "Only if each UPDATE ran in its own autocommit transaction; the whole point is to wrap BOTH in one." },
        { text: "Wrap both in BEGIN ... COMMIT: all or nothing — an abort ROLLBACKs everything, so a half-transfer cannot exist; ACID's atomicity, in plain words", correct: true, feedback: "Exactly lesson j-02: the debit must never exist without its credit — BEGIN, COMMIT, ROLLBACK are the ritual." },
        { text: "AUTOCOMMIT OFF makes every statement atomic", correct: false, feedback: "Autocommit off just batches statements; atomicity needs the explicit transaction around BOTH updates." },
        { text: "An UPSERT with ON CONFLICT would have prevented it", correct: false, feedback: "UPSERT is for idempotent re-delivered INSERTs — a different lesson's tool for a different problem." },
      ],
      explanation: "BEGIN opens the all-or-nothing box: every statement inside commits together at COMMIT or vanishes at ROLLBACK — death, error, or deliberate abandonment. The transfer lands whole or not at all; the same discipline makes feeds idempotent when paired with ON CONFLICT.",
    },
  ],
};
