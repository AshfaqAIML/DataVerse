/**
 * Part I fragment B — lessons i-04..i-05 (Views; Indexes).
 *
 * i-04 runs on "hr" (HeliosWorks). Its blocks accumulate state: it
 * CREATEs the views current_employees and employee_directory,
 * fails a duplicate CREATE (the one deliberate-error block), replaces
 * current_employees with the is_remote column appended, UPDATEs
 * employee 27's salary to 78000 mid-lesson, and DROPs employee_directory
 * before the end. Final state on hr: view current_employees + the
 * salary change. The lab switches to "ecommerce" (ShopSphere) and
 * creates the premium_products view (guarded with IF EXISTS).
 *
 * i-05 has NO dataset — an empty scratch schema whose state
 * accumulates across blocks: table demo_orders (10,000 rows via
 * generate_series, ANALYZEd) carrying index demo_orders_email_idx on
 * (customer_email) beside the automatic demo_orders_pkey. The lab
 * builds search_log (20,000 rows) behind DROP TABLE IF EXISTS guards
 * so it re-runs cleanly after the lesson's blocks. Neither table name
 * collides with any sample-dataset table.
 *
 * Every executable sql block carries the empty-result placeholder that
 * scripts/compute-part-results.ts replaces with the real output in
 * document order; the one deliberate-failure block carries the COMPUTE
 * error placeholder. The tooling fills both in — never by hand — and
 * this comment deliberately avoids writing those two literals out so
 * the document-order replacement stays aligned with the blocks below.
 */
import type { Lesson } from "@/lib/sqlcourse/types";

export const LESSONS_B: Lesson[] = [
  {
    slug: "i-04",
    title: "Views — saved queries",
    minutes: 13,
    summary:
      "CREATE VIEW saves a query under a name you query like a table — over joins too; CREATE OR REPLACE swaps the definition in place, base-table updates show through instantly, DROP VIEW cleans up, and none of it makes anything faster.",
    kind: "coding",
    dataset: "hr",
    objectives: [
      "Save a query under a name with CREATE VIEW — and query the view like any table",
      "Wrap a JOIN in a view so consumers see one simple table with the plumbing hidden",
      "Change a view the safe way: plain CREATE refuses, CREATE OR REPLACE swaps the query in place",
      "Prove a view is live: UPDATE the base table and watch the view reflect it immediately",
      "Clean up with DROP VIEW and list what exists in information_schema.views",
    ],
    why:
      "People Ops at HeliosWorks asks about 'current staff' constantly — headcount, payroll, anniversaries — and at HeliosWorks 'current' means exactly one thing: terminated IS NULL. Without a view, that condition is copy-pasted into every report, and copy-pasted business rules drift: one dashboard forgets the filter, another adds an extra one, and the day the definition changes (contractors excluded, say) nobody can find all the copies to fix. CREATE VIEW names the query once, and every report queries the name instead — one definition, always in agreement. The same move hides a two-table JOIN behind a plain 'table' for the new analyst, and hands the reporting tool exactly the columns it should see and not one more. Views will not make anything faster — they make queries simpler, consistent and safer, which is usually what the question was actually suffering from.",
    blocks: [
      {
        kind: "text",
        text: "People Ops at HeliosWorks asks questions about *current staff* — and 'current' is doing quiet work in that phrase. Peter Novak and Lucia Moreno have left the company, but their rows stay in `employees` (carrying a `terminated` date) so history keeps making sense. So every current-staff report opens the same way — `WHERE terminated IS NULL` — the headcount, the payroll by department, the anniversary list you ranked in i-01. Copy-pasted conditions like that drift: one report forgets the filter, another adds an extra one, and when the rule changes nobody can find all the copies. A **view** is the fix: `CREATE VIEW` saves a query under a name, and the name then behaves like a table. Three things improve at once — queries get *simpler* (the boilerplate lives in the view), reports get *consistent* (one definition of current staff), and access gets *safer* (expose exactly the columns a consumer should see). You will watch all three happen in this lesson.",
      },
      {
        kind: "sql",
        title: "CREATE VIEW — a query with a name",
        code: `CREATE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id,
       job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`,
        result: { columns: [], rows: [] },
        explain: [
          "Two halves, one statement: a name — current_employees — and, after AS, the query to save. The query is the exact one you have been copy-pasting all course long; CREATE VIEW adds no magic to it, it just stores it under the name.",
          "Nothing came back, because nothing was read. The result is a bare CREATE command tag: the database filed the query text in its catalog and did no other work.",
          "From this moment, current_employees sits in the schema beside employees and departments. It was never declared with columns or types — its columns ARE the saved query's output columns.",
          "And the view's WHERE is now part of the furniture: anyone querying current_employees gets current staff without ever seeing the filter.",
        ],
      },
      {
        kind: "sql",
        title: "The view answers, with zero boilerplate",
        code: `SELECT count(*) AS current_staff
FROM current_employees;`,
        result: { columns: [], rows: [] },
        explain: [
          "It reads like a query against a table, because it is one: FROM names the view, and there is no WHERE clause because the view already owns that job.",
          "The answer is 28 — 30 people have rows in employees, and the view's saved filter removed Peter Novak and Lucia Moreno, the only two with a terminated date, before counting.",
          "Everything you know about SELECT works through a view: WHERE, ORDER BY, LIMIT, aggregates, even joining the view to other tables. Several of those appear before this lesson ends.",
        ],
      },
      { kind: "heading", text: "A view over a JOIN" },
      {
        kind: "sql",
        title: "Hide the join inside a view",
        code: `CREATE VIEW employee_directory AS
SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       d.name AS department,
       d.location,
       e.salary
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL;`,
        result: { columns: [], rows: [] },
        explain: [
          "The saved query is a full Part-D join — employees to departments — plus the same current-staff filter and a label built with ||. Nothing in it is new; what is new is where it lives.",
          "Consumers of this view never see the plumbing. FROM employee_directory reads like one flat table: id, employee, job title, department name, location, salary — no join, no aliases, no ON clause.",
          "The view also chose its columns deliberately: email, manager_id and terminated stayed behind in employees. Keep that in mind for the security note below.",
          "Same shape as the first block: the only output is the CREATE command tag, because the work was filing the query, not running it.",
        ],
      },
      {
        kind: "sql",
        title: "The directory answers questions like a table",
        code: `SELECT department, count(*) AS headcount
FROM employee_directory
GROUP BY department
ORDER BY headcount DESC, department;`,
        result: { columns: [], rows: [] },
        explain: [
          "A GROUP BY over a view — the planner unfolds the saved join and aggregates over its rows, exactly as if you had written the join yourself. To this query, employee_directory IS a table.",
          "Engineering leads with 12 current staff, Product has 5, Sales 4 — the numbers the raw join would have produced, from a query with one FROM clause instead of two tables and a join condition.",
          "The two-person teams (Customer Success, Marketing) and the three one-person shops (Data, Executive, People Ops) fill out the list: eight departments, one query.",
          "And because this report and every future report read the same view, they cannot disagree about what a department is. That consistency is half of what views are for.",
        ],
      },
      {
        kind: "callout",
        tone: "info",
        title: "Views as a security wall",
        text: "The third reason views exist is security. A database user needs SELECT on the *view*, never on the tables beneath it — so a reporting tool given `employee_directory` can read the directory but is physically unable to SELECT `email` or `terminated` from `employees`. Hiding columns comes free with choosing the view's column list; PostgreSQL's GRANT system enforces the rest. At HeliosWorks scale it is a convenience — at a bank, it is policy.",
      },
      { kind: "heading", text: "Changing a view without breaking it" },
      {
        kind: "sql",
        title: "The reflex — create it again — refused",
        code: `CREATE VIEW current_employees AS
SELECT employee_id, is_remote
FROM employees;`,
        expectError: "COMPUTE",
        explain: [
          "The plan was to rebuild current_employees with is_remote added — but PostgreSQL stops before touching anything: relation \"current_employees\" already exists.",
          "The refusal is protection. If plain CREATE could silently overwrite, any script or teammate could replace a view that dozens of reports depend on, without a word.",
          "Views and tables share one namespace of names — current_employees is just as taken as if it were a table, and a table of that name would be blocked just the same.",
          "Two legal paths exist: DROP the view and create it fresh, or — better — replace it in place, which is the very next block.",
        ],
      },
      {
        kind: "sql",
        title: "CREATE OR REPLACE: swap the query in place",
        code: `CREATE OR REPLACE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id,
       job_title, hire_date, salary,
       is_remote
FROM employees
WHERE terminated IS NULL;

SELECT employee_id, first_name || ' ' || last_name AS employee,
       job_title, salary, is_remote
FROM current_employees
ORDER BY employee_id
LIMIT 5;`,
        result: { columns: [], rows: [] },
        explain: [
          "OR REPLACE changes the deal: if no view exists, create one; if one exists, swap its saved query for this one — same name, new definition, in place.",
          "The definition is the original with a single change: is_remote, appended after the original seven columns. That order is a rule, not a style preference — CREATE OR REPLACE may add columns at the end, but never drop, rename or reorder existing ones, because queries that depend on the view must keep finding their columns.",
          "The query underneath reads through the refreshed view: five leaders, with Priya Nair now flagged true for remote — the new column arrived without ceremony.",
          "The command tag still reads CREATE — both spellings of the statement report the same tag.",
        ],
      },
      {
        kind: "sql",
        title: "Update the table, watch the view",
        code: `UPDATE employees SET salary = 78000 WHERE employee_id = 27;

SELECT employee_id, first_name || ' ' || last_name AS employee,
       job_title, salary
FROM current_employees
WHERE employee_id = 27;`,
        result: { columns: [], rows: [] },
        explain: [
          "The UPDATE touches employees — the base table — not the view: Sam Whitfield, the Support Specialist, rises from 76000.00 to 78000.00. The block's visible result belongs to the SELECT that follows it.",
          "The view was never told. No refresh, no schedule, no sync job — yet the very next statement reads 78000.00 straight through it.",
          "Nothing needed refreshing, because nothing is stored. The view IS its query; running it reads employees as the table is right now.",
          "This is what 'always fresh' means for a view — and it is also the proof that a view is not a copy. A copy would have gone stale right here.",
        ],
      },
      {
        kind: "visual",
        title: "What the database stores for a view",
        ascii: `   TABLE: employees            VIEW: current_employees
   30 real rows on disk        a name + a saved query

   SELECT ... FROM current_employees
        |
        |  runs the saved query
        |  against employees, now
        v
   fresh rows - never a copy,
   nothing to go stale`,
        caption:
          "The left drawer holds data; the right drawer holds a question. One drawer can go stale; the other cannot, because it never held rows in the first place.",
      },
      {
        kind: "callout",
        tone: "warning",
        title: "A view is not a cache",
        text: "Because a view stores the query and not the rows, it never makes anything faster: every use re-runs the saved SELECT against the base tables — the same work you would have done by hand, just better organized and impossible to get inconsistent. If a query through a view feels slow, the fix is not a different view. It is an index — the subject of the very next lesson.",
      },
      {
        kind: "sql",
        title: "DROP VIEW — and what survived",
        code: `DROP VIEW employee_directory;

SELECT table_name FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;`,
        result: { columns: [], rows: [] },
        explain: [
          "DROP VIEW removes the name and its stored query — the command tag reads DROP. The listing that follows is information_schema.views, PostgreSQL's catalog of the views living in the public schema.",
          "One name survived: current_employees. employee_directory is gone from the catalog as if it never existed.",
          "The base tables never noticed: dropping a view touches no data. The reverse direction is protected, though — PostgreSQL refuses to drop a table that a view depends on (it is in the mistakes list for a reason).",
          "DROP VIEW IF EXISTS is the tolerant spelling — it skips names that are not there, which is exactly what lets the lab below run twice in a row.",
        ],
      },
      {
        kind: "lab",
        title: "The premium catalog, saved once",
        task:
          "ShopSphere's merchandising team keeps re-typing the same filter: premium products are those priced at 300 or more. Save it as a view. The starter drops any old premium_products (a guard, so the lab re-runs), creates the view over products (product_id, name, brand, price — only the rows with price >= 300), then lists the six most expensive. Expected columns: name, price.",
        code: `DROP VIEW IF EXISTS premium_products;
CREATE VIEW premium_products AS
SELECT product_id, name, brand, price
FROM products
WHERE price >= 300;

SELECT name, price
FROM premium_products
ORDER BY price DESC, product_id
LIMIT 6;`,
        dataset: "ecommerce",
        hint:
          "Run the whole lab twice — the DROP VIEW IF EXISTS guard is what makes the second run clean. Then change the definition without dropping anything: CREATE OR REPLACE VIEW premium_products with price >= 1000, and re-run the final SELECT — the view narrows, and the products table never changes.",
      },
    ],
    terms: [
      { term: "View", definition: "A named, saved query that behaves like a table when selected from. Stores the query text — never rows." },
      { term: "Base table", definition: "A real table with rows on disk that a view reads from — employees underneath current_employees." },
      { term: "CREATE OR REPLACE VIEW", definition: "Swaps a view's saved query in place under the same name. May append columns at the end; may never drop, rename or reorder existing ones." },
      { term: "DROP VIEW", definition: "Removes a view's name and query from the catalog. The base tables and their data are untouched." },
      { term: "information_schema", definition: "PostgreSQL's catalog of itself, written as views — information_schema.views lists the views your schema holds." },
    ],
    mistakes: [
      {
        mistake: "Expecting a view to make a query faster",
        why: "The view stores the query, not results — every use re-runs it against the base tables, doing the same work you would have done by hand.",
        fix: "Reach for an index on the base table's filter columns (next lesson); views organize queries, indexes speed them up.",
      },
      {
        mistake: "Running CREATE VIEW to change an existing view",
        why: "Plain CREATE refuses with 'relation already exists' — the refusal protects every query and report that depends on the current definition.",
        fix: "CREATE OR REPLACE VIEW swaps the definition in place (appending new columns at the end), or DROP VIEW first when the change is radical.",
      },
      {
        mistake: "Expecting CREATE OR REPLACE to drop or rename columns",
        why: "Replacement may only append columns at the end — dropping or renaming would break every query that selects the view's existing columns.",
        fix: "Keep the original column list intact and add to it; if a column truly must go, DROP VIEW and create the view fresh, then fix the dependents.",
      },
      {
        mistake: "Dropping a base table that a view depends on",
        why: "The view is a stored query that names the table — PostgreSQL blocks the drop rather than leave the view broken.",
        fix: "Drop the view first (views are cheap to re-create), or let the error name the dependents so you can plan the cleanup.",
      },
    ],
    takeaways: [
      "A view is a saved query with a table's name — query it with everything SELECT already knows.",
      "The view stores the question, never the rows: base-table updates show through instantly, and there is nothing to refresh.",
      "CREATE VIEW never overwrites; CREATE OR REPLACE swaps the definition in place, appending columns only at the end.",
      "Views earn their keep three ways — simpler queries, one shared definition, and a wall that hides columns.",
      "DROP VIEW removes the name and the query; the base tables and their data never notice.",
    ],
    quiz: [
      {
        id: "i-04-q1",
        prompt: "What does PostgreSQL actually store when you run CREATE VIEW current_employees AS SELECT ... FROM employees WHERE terminated IS NULL?",
        options: [
          { text: "The view's name and the query text — no rows are copied; every use re-runs the query", correct: true, feedback: "Correct — a view is a saved question, and its answers are computed fresh each time." },
          { text: "A snapshot of the matching rows, refreshed on a schedule", correct: false, feedback: "Nothing is copied and no schedule exists — the view reads the live table every time." },
          { text: "The query text plus an automatic index on employees", correct: false, feedback: "No index is created; making queries faster is the next lesson's job, not the view's." },
          { text: "A second table PostgreSQL keeps synchronized with employees", correct: false, feedback: "It is not a table and nothing is synchronized — one name, one stored query." },
        ],
        explanation: "A view is a name plus a query. The rows it 'contains' are read from the base tables at query time — which is why base-table changes show through instantly and why the view itself is never a cache.",
      },
      {
        id: "i-04-q2",
        prompt: "employees is updated: Sam Whitfield's salary becomes 78000. What does SELECT salary FROM current_employees WHERE employee_id = 27 show?",
        options: [
          { text: "78000.00 — the view re-runs its saved query and reads the row as it is now", correct: true, feedback: "Correct — the view is its query; running it reads the current employees table." },
          { text: "76000.00 — the view kept the value from when it was created", correct: false, feedback: "Views keep nothing: there is no stored copy that could grow stale." },
          { text: "NULL — the row was invalidated by the update", correct: false, feedback: "Nothing is invalidated, because the view holds no cached rows to invalidate." },
          { text: "An error: the base table changed under the view", correct: false, feedback: "Changing data under a view is completely legal — it is the view's whole design." },
        ],
        explanation: "Views are live by construction: they store the question, not the answer, so the answer is always computed from the base table's current state.",
      },
      {
        id: "i-04-q3",
        prompt: "current_employees already exists. What happens when you run CREATE VIEW current_employees AS SELECT employee_id FROM employees;?",
        options: [
          { text: "It fails: relation \"current_employees\" already exists — CREATE never overwrites", correct: true, feedback: "Correct — and the refusal protects every query and report that depends on the existing view." },
          { text: "It replaces the view with the new, shorter definition", correct: false, feedback: "Replacing is CREATE OR REPLACE's job; plain CREATE is deliberately deaf to existing names." },
          { text: "It creates a second view alongside the first", correct: false, feedback: "One namespace, one name: PostgreSQL will not hold two relations called current_employees." },
          { text: "It renames the old view and creates the new one", correct: false, feedback: "PostgreSQL never renames on your behalf — it stops and lets you decide." },
        ],
        explanation: "Plain CREATE VIEW refuses when the name is taken; CREATE OR REPLACE VIEW is the statement built for changing a view in place, and it can only append columns at the end.",
      },
    ],
  },
  {
    slug: "i-05",
    title: "Indexes — how PostgreSQL finds rows fast",
    minutes: 15,
    summary:
      "A sequential scan reads the whole table to find one row; a B-tree index turns that sweep into a few hops — CREATE INDEX flips the plan before your eyes — but functions on the column and leading wildcards strand you back in the scan, every index taxes writes, and primary keys come indexed automatically.",
    kind: "coding",
    objectives: [
      "Read an EXPLAIN plan — strategy, cost, rows, width — and describe what a Seq Scan does",
      "Speed up a filtered lookup with CREATE INDEX and verify it in the plan: Index Scan, Index Cond, lower cost",
      "Predict when a B-tree cannot help — a function wrapped around the column, a leading wildcard in LIKE",
      "Explain the write-cost tradeoff of every index, and why primary keys are indexed automatically",
    ],
    why:
      "HeliosWorks' 28-row employees table makes finding rows look free — and at that size, it is. Production tables are cities: an order log runs to millions of rows, a bank's transaction ledger to millions more, and 'find this customer's order' asked a thousand times a day means a thousand whole-table reads without an index. This lesson builds a 10,000-row scratch table, asks PostgreSQL how it plans to find one row, and then changes the answer with a single CREATE INDEX. Just as important is when the index stays silent: a function wrapped around the column, a wildcard at the start of a pattern, a write-heavy table where every index charges rent. EXPLAIN — the planner's own plan, read out loud — is the tool that keeps every claim honest, and it is free.",
    blocks: [
      {
        kind: "text",
        text: "Every table you have queried so far was a village — 28 employees, a few dozen accounts. Finding rows in a village is free: read everything, you are done in microseconds. But the tables you will meet in production are cities: ShopSphere's order log runs to millions of rows and Meridian Trust's transaction ledger to millions more. When a support agent pulls up one customer's order, the database has exactly two ways to find it — **read the whole table** (a *sequential scan*), or **consult an index** and jump almost directly to the row. This lesson builds a 10,000-row table in an empty scratch schema (no sample database this time — the table is ours alone), asks PostgreSQL how it plans to find one row, and then changes the answer with one `CREATE INDEX`. The tool that keeps it all honest is `EXPLAIN`: it does not run the query — it makes the planner show its work.",
      },
      {
        kind: "sql",
        title: "A 10,000-row scratch table, built in one statement",
        code: `DROP TABLE IF EXISTS demo_orders CASCADE;
CREATE TABLE demo_orders (
  order_id       INT PRIMARY KEY,
  customer_email TEXT NOT NULL,
  status         TEXT NOT NULL,
  order_total    NUMERIC(10,2) NOT NULL
);
INSERT INTO demo_orders (order_id, customer_email, status, order_total)
SELECT g,
       'buyer' || g || '@shop.example',
       CASE WHEN g % 3 = 0 THEN 'shipped'
            WHEN g % 3 = 1 THEN 'processing'
            ELSE 'pending' END,
       (g % 500) * 1.5
FROM generate_series(1, 10000) AS g;
ANALYZE demo_orders;

SELECT count(*) AS orders FROM demo_orders;`,
        result: { columns: [], rows: [] },
        explain: [
          "The first line is a guard, not a mistake: DROP TABLE IF EXISTS ... CASCADE makes the block re-runnable, and on the fresh scratch schema it simply finds nothing to drop.",
          "The table is deliberately small but honest: order_id INT PRIMARY KEY (that detail matters at the end of this lesson), customer_email — the column you will search by — plus status and order_total for realism.",
          "The INSERT ... SELECT from generate_series(1, 10000) is the row factory: one row per number g, the email glued together from it, status rotating in thirds, the total cycling 0.00 to 748.50.",
          "ANALYZE samples the table and records statistics — row count, widths, how values spread — so the planner's estimates in a moment are honest rather than defaults.",
          "The count confirms the payload: 10,000 orders, every email unique. No sample database was touched: this lesson owns an empty schema, and every later block builds on this one table.",
        ],
      },
      {
        kind: "sql",
        title: "Before the index: read the plan",
        code: `EXPLAIN SELECT * FROM demo_orders
WHERE customer_email = 'buyer4242@shop.example';`,
        result: { columns: [], rows: [] },
        explain: [
          "The answer comes back as a plan: one column, QUERY PLAN, one line per step. Line 1 names the strategy — Seq Scan on demo_orders — read the table front to back, in storage order.",
          "The numbers in parentheses are the planner's price tag: 0.00 to start, 216.00 total, in its internal cost units (disk pages plus CPU work — never seconds). rows=1 is its estimate of matching rows; width=40 the estimated average row size in bytes.",
          "Line 2 is the Filter: the condition tested against every row as it passes. buyer4242 passes the test when the scan reaches the 4,242nd row; the other 9,999 are read and discarded on the way.",
          "A sequential scan is not an insult — for a small table, or a filter that matches a large share of it, one clean sweep is genuinely the cheapest route. The planner is cost-based, not fashion-based.",
          "But the shape is the story: one row wanted, ten thousand read. Scale the same query to Meridian Trust's millions of transactions and the strategy stays identical — read everything, every single time.",
        ],
      },
      { kind: "heading", text: "The back-of-the-book trick" },
      {
        kind: "visual",
        title: "Inside a B-tree index",
        ascii: `  a B-tree index keeps the indexed
  values SORTED, with signposts on top:

           [ buyer5000 ]
          /            \\
  [ buyer2500 ]     [ buyer7500 ]
    /       \\          /       \\
   leaves: buyer0001 buyer0002 ...
   (the sorted values, each with a
    pointer to its row in the table)

  buyer4242?  start at the top:
  below 5000, above 2500 - a few
  hops land you on the leaf`,
        caption:
          "Each level of the tree halves what is left to search — 10,000 rows, and any single value is a handful of hops away. The table itself stays in arrival order; the sorted copy lives in the index.",
      },
      {
        kind: "callout",
        tone: "analogy",
        title: "The index at the back of the book",
        text: "A book's index is sorted alphabetically, so 'Jackson' is findable in seconds without reading a page: jump near the middle, see you overshot, halve, repeat — two or three jumps and you are at the entry, which hands you a page number. A database B-tree is that idea with signposts every few steps; the table itself stays in arrival order, like the book's chapters. PostgreSQL builds the whole structure for you with one statement.",
      },
      {
        kind: "sql",
        title: "CREATE INDEX — then ask the planner again",
        code: `CREATE INDEX demo_orders_email_idx ON demo_orders (customer_email);

EXPLAIN SELECT * FROM demo_orders
WHERE customer_email = 'buyer4242@shop.example';`,
        result: { columns: [], rows: [] },
        explain: [
          "The first statement is the whole fix: CREATE INDEX, a name you choose, the table, the column to keep sorted. Omit the name and PostgreSQL invents one — demo_orders_customer_email_idx: table, column, idx.",
          "The second statement is the identical EXPLAIN — nothing about the query changed, the schema changed. And the strategy on line 1 changed with it: Index Scan using demo_orders_email_idx.",
          "Where the old plan said Filter, this one says Index Cond — the condition was answered by walking the sorted index to buyer4242, a few hops down from the top, instead of being tested against all 10,000 rows.",
          "The price tag agrees: 8.30 total versus 216.00 before — roughly twenty-six times less work on this table, bought with one statement of setup.",
          "rows=1 and width=40 are unchanged: same row, same estimate — only the route to it changed.",
        ],
      },
      { kind: "heading", text: "When the index can't help" },
      {
        kind: "sql",
        title: "A function on the column strands you",
        code: `EXPLAIN SELECT * FROM demo_orders
WHERE upper(customer_email) = 'BUYER4242@SHOP.EXAMPLE';`,
        result: { columns: [], rows: [] },
        explain: [
          "The index is on customer_email — but this query asks about upper(customer_email), a value computed from the column at query time. The index contains the stored values; upper(...) appears in no index, so answering the condition means computing it for every row anyway.",
          "The plan agrees: Seq Scan again, and the Filter shows the function applied row by row.",
          "Two details are worth reading. The cost rose to 241.00 — the function adds work on top of the sweep (compare 216.00 two blocks ago). And rows=50: without statistics for the expression, the planner falls back to a default guess — half a percent of the table — where the bare-equality plans said rows=1.",
          "The practical rule: when the business question allows it, compare the bare column — WHERE customer_email = '...' uses the index. There is a fix for the times it doesn't (indexing the expression itself), but that is a later lesson.",
        ],
      },
      {
        kind: "sql",
        title: "A leading wildcard has no landing zone",
        code: `EXPLAIN SELECT * FROM demo_orders
WHERE customer_email LIKE '%4242@shop.example';`,
        result: { columns: [], rows: [] },
        explain: [
          "Exactly one row matches — buyer4242@shop.example ends in 4242@shop.example — and the planner knows it (rows=1). Yet the plan is a Seq Scan, and the email index is nowhere in sight.",
          "The Filter line prints ~~ — PostgreSQL's internal name for the LIKE operator — applied to every email's ending, row after row.",
          "The reason is the shape of the pattern. A B-tree is sorted by the START of each string: 'buyer4242...' would begin somewhere specific, but '%4242@...' could begin with anything — there is no place in the sorted order to land and start looking.",
          "In book-index terms: 'terms beginning with Q' is one jump; 'terms ending in -tion' is the whole book. The query is not wrong and not an error — it is simply a whole-table question, and the planner priced it honestly.",
        ],
      },
      {
        kind: "sql",
        title: "Anchor the pattern and the index returns",
        code: `EXPLAIN SELECT * FROM demo_orders
WHERE customer_email LIKE 'buyer4242%';`,
        result: { columns: [], rows: [] },
        explain: [
          "Same column, same operator — the only change is the wildcard moving to the far end of the pattern. The plan flips back to Index Scan using demo_orders_email_idx.",
          "The Index Cond is the giveaway: the planner translated the anchored pattern into a range — customer_email >= 'buyer4242' AND customer_email < 'buyer4243' — exactly the kind of condition a sorted structure can walk.",
          "The Filter still applies the LIKE itself, but only to the rows the range delivered — a handful, not 10,000.",
          "So LIKE is not banned from indexes; unanchored patterns are. Where the pattern starts decides whether the index has a landing zone.",
        ],
      },
      {
        kind: "callout",
        tone: "warning",
        title: "Every index is a tax on writes",
        text: "An index is a data structure the database must maintain. Every INSERT must also be written into each index; every UPDATE of an indexed column must update its entry; every DELETE must remove it. A table with ten indexes pays that tax ten times per write — which is why 'index everything just in case' is not a strategy. Index the columns your queries actually filter and join on, and let the rest stay unindexed. (The planner is not index-happy either: when a filter matches a large share of the table, it compares costs and often keeps the seq scan — thousands of index hops can genuinely cost more than one sweep.)",
      },
      { kind: "heading", text: "Primary keys come pre-indexed" },
      {
        kind: "sql",
        title: "Who created demo_orders_pkey?",
        code: `SELECT indexname FROM pg_indexes
WHERE tablename = 'demo_orders'
ORDER BY indexname;`,
        result: { columns: [], rows: [] },
        explain: [
          "pg_indexes is the catalog's list of indexes; filtered to this table, it shows exactly two.",
          "demo_orders_email_idx is yours from a few blocks ago. The other, demo_orders_pkey, nobody created in this lesson — PRIMARY KEY made it the moment the table was built, back in the very first block.",
          "The naming convention <table>_pkey is automatic, the same way default index names are.",
          "UNIQUE constraints get the same treatment: a unique column is enforced through an index, so it comes with one attached.",
        ],
      },
      {
        kind: "sql",
        title: "The pkey index at work",
        code: `EXPLAIN SELECT * FROM demo_orders
WHERE order_id = 4242;`,
        result: { columns: [], rows: [] },
        explain: [
          "Index Scan using demo_orders_pkey — the same shape as the email lookup, over an index nobody had to remember to build.",
          "This is why looking a row up by its primary key is always the cheap path, on any table, in any database you will meet: the index came with the key.",
          "Index Cond: (order_id = 4242) — answered by the index, no Filter needed; and being an integer comparison, it carries none of the ::text casts the email plans showed.",
          "Fast by-id lookups are not an accident of good schema design — they are part of what PRIMARY KEY promises.",
        ],
      },
      {
        kind: "lab",
        title: "Flip one plan yourself",
        task:
          "Meridian Trust's website logs every search a visitor runs — 20,000 of them in this simulation. The starter builds search_log in the scratch schema (log ids, query codes like q-19842, a user reference) and ends with the EXPLAIN for pulling one query by its code: a sequential scan, because no index serves query yet. Add one CREATE INDEX line above the final EXPLAIN and re-run — your job is to make the plan say Index Scan.",
        code: `DROP TABLE IF EXISTS search_log CASCADE;
CREATE TABLE search_log (
  log_id    INT PRIMARY KEY,
  query     TEXT NOT NULL,
  user_ref  TEXT NOT NULL
);
INSERT INTO search_log (log_id, query, user_ref)
SELECT g,
       'q-' || lpad(g::text, 5, '0'),
       'user-' || (g % 500)
FROM generate_series(1, 20000) AS g;
ANALYZE search_log;

EXPLAIN SELECT * FROM search_log WHERE query = 'q-19842';`,
        hint:
          "CREATE INDEX search_log_query_idx ON search_log (query); — then read the new plan the way this lesson taught you: strategy on line 1, Index Cond underneath, total cost collapsed from 378.00 to 8.30. The DROP TABLE IF EXISTS CASCADE guard at the top is why you can re-run the whole lab after adding the line.",
      },
    ],
    terms: [
      { term: "Sequential scan", definition: "Read the whole table in storage order, testing the filter on every row — the no-index strategy, and genuinely cheapest for small tables or broad filters." },
      { term: "Index scan", definition: "Walk a B-tree to the matching entries, then fetch just those rows — plans read Index Scan using <index>, with an Index Cond instead of a Filter." },
      { term: "B-tree index", definition: "PostgreSQL's default index: values kept sorted in a tree of signposts, so any lookup is a few hops. Built with CREATE INDEX on a chosen column." },
      { term: "EXPLAIN", definition: "Ask the planner how it would run a query, without running it. The plan names the strategy and estimates cost (internal units, never seconds), rows and width." },
      { term: "Planner", definition: "The component that picks each query's strategy by comparing estimated costs — it is cost-based, not index-happy, and ANALYZE feeds it statistics." },
    ],
    mistakes: [
      {
        mistake: "Indexing every column 'just in case'",
        why: "Every index taxes every INSERT, UPDATE and DELETE — and an index the planner never uses is pure tax with no benefit.",
        fix: "Index the columns your queries actually filter and join on, and verify each one earns its keep with EXPLAIN.",
      },
      {
        mistake: "Writing WHERE upper(email) = '...' against an index on email",
        why: "The index holds the stored email values; upper(email) is computed at query time and appears in no index, so every row must be read and computed anyway.",
        fix: "Compare the bare column when the question allows it; when it doesn't, the expression itself can be indexed (a later lesson).",
      },
      {
        mistake: "Expecting LIKE '%thing' to use the B-tree index",
        why: "A B-tree is sorted by the start of each string — a pattern with no starting point has no landing zone in that order.",
        fix: "Anchor patterns at the start when the business question allows ('thing%' can use the index); otherwise accept that it is a whole-table question.",
      },
      {
        mistake: "Adding an index and assuming the query got faster",
        why: "You have not checked what the planner actually does — on small tables or broad filters it may rightly keep the sequential scan.",
        fix: "EXPLAIN before and after; the plan is the only honest evidence that the index changed anything.",
      },
    ],
    takeaways: [
      "Without an index, a filtered lookup is a sequential scan: every row read, most of them discarded.",
      "A B-tree keeps the indexed column sorted so a lookup is a few hops — CREATE INDEX buys that in one statement.",
      "EXPLAIN is free and honest: strategy, cost, rows, width — read it before and after every index you add.",
      "The index only speaks its own language: bare-column comparisons and start-anchored patterns — functions and leading wildcards strand you in a scan.",
      "Every index taxes writes; primary keys (and UNIQUE constraints) get theirs automatically.",
    ],
    quiz: [
      {
        id: "i-05-q1",
        prompt: "EXPLAIN shows: Seq Scan on demo_orders (cost=0.00..216.00 rows=1 width=40) with a Filter on customer_email = '...'. What is the database doing?",
        options: [
          { text: "Reading every row in the table, keeping the ones that pass the Filter", correct: true, feedback: "Correct — a sequential scan is a full sweep: every row read, most of them discarded." },
          { text: "Jumping through a sorted structure straight to the matching row", correct: false, feedback: "That is an index scan — the strategy only flips to it after CREATE INDEX." },
          { text: "Reading rows until the first match, then stopping", correct: false, feedback: "It cannot stop early: further matching rows could sit anywhere in the table." },
          { text: "Sampling a few rows to estimate the answer", correct: false, feedback: "Sampling is ANALYZE's job, feeding the planner — it is not how queries get answered." },
        ],
        explanation: "A sequential scan is the no-index strategy: read the whole table in storage order and test the Filter on every row. Cheap for a village, ruinous for a city.",
      },
      {
        id: "i-05-q2",
        prompt: "An index exists on demo_orders (customer_email). Which lookup can it NOT serve — the plan stays a Seq Scan?",
        options: [
          { text: "WHERE customer_email = 'buyer4242@shop.example'", correct: false, feedback: "Served: a bare-column equality is exactly what a B-tree answers — the plan flips to Index Scan." },
          { text: "WHERE upper(customer_email) = 'BUYER4242@SHOP.EXAMPLE'", correct: true, feedback: "Correct — upper(customer_email) is computed per row and appears in no index; the sweep returns." },
          { text: "WHERE customer_email LIKE 'buyer4242%'", correct: false, feedback: "Served: the anchored pattern becomes a range the sorted index can walk." },
          { text: "WHERE customer_email = 'buyer99@shop.example'", correct: false, feedback: "Served the same as any bare-column equality — the value differs, the route does not." },
        ],
        explanation: "The index contains the stored values of customer_email, sorted. Anything computed at query time — a function around the column, a pattern with no starting point — exists nowhere in the index.",
      },
      {
        id: "i-05-q3",
        prompt: "demo_orders carries PRIMARY KEY (order_id) plus the index you built on customer_email. A job inserts 1,000 new orders. What do the indexes cost?",
        options: [
          { text: "Every insert must also be written into both indexes — reads got faster, writes got slower", correct: true, feedback: "Correct — that is the trade: each index is one more structure to maintain on every write." },
          { text: "Nothing: indexes only affect SELECT statements", correct: false, feedback: "INSERTs must add entries to every index; UPDATEs and DELETEs maintain them too." },
          { text: "Only the primary key index is maintained; the email index fills in later", correct: false, feedback: "No index catches up on its own — all of them are updated as part of the write itself." },
          { text: "The inserts fail until the indexes are dropped", correct: false, feedback: "They run fine — slower, not broken. Indexes charge rent; they do not close the door." },
        ],
        explanation: "Fast lookups are bought with slower writes. Primary keys pay the cost automatically (their index comes with the key); every index you add by hand is a cost you chose — make sure a query is paying you back.",
      },
    ],
  },
];
