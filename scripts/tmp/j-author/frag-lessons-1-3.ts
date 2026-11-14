import type { Lesson } from "@/lib/sqlcourse/types";

export const LESSONS_A: Lesson[] = [
  // j-01, j-02, j-03 — three complete Lesson objects

  {
    slug: "j-01",
    title: "Query optimization — reading the plan",
    minutes: 15,
    summary:
      "Every query becomes a plan — a recipe of scans, sorts and joins. Learn to read it with EXPLAIN and a pinned-down EXPLAIN ANALYZE: cost, rows, width, finding the expensive node, and the classic ways queries get slow.",
    kind: "coding",
    objectives: [
      "Explain what a query plan is and why the planner compiles one before a single row moves",
      "Read an EXPLAIN plan: nodes, cost (startup..total), estimated rows and width",
      "Run EXPLAIN ANALYZE with TIMING OFF, SUMMARY OFF and BUFFERS OFF — and say why each option is pinned off",
      "Spot the classic plan-killers: SELECT *, leading-wildcard LIKE, and functions wrapped around indexed columns",
    ],
    why: "You wrote a query and it works — on the laptop, on ten thousand rows, in under a second. Then production ships it against two million rows and the dashboard grinds. Nothing in the SQL is wrong; the way PostgreSQL executes it is. Every query gets compiled into a plan — a recipe of scans, sorts and joins — and reading that plan is the difference between guessing why something is slow and knowing. This lesson gives you the one skill every tuning conversation starts with: EXPLAIN, the numbers it prints, and the discipline of measuring before touching anything.",
    blocks: [
      {
        kind: "text",
        text: "Every query you have written in this course ended the same way: PostgreSQL thought for a moment, then returned rows. That *thinking* is the subject of this lesson. Before a single row moves, the **planner** compiles your SQL into a **query plan** — a recipe of steps, each step a *node*: scan this table, sort those rows, join these two. `EXPLAIN` shows you the recipe; `EXPLAIN ANALYZE` also cooks it and reports what really happened. To have something worth measuring, you first need data big enough to matter, so we build a 20,000-row transaction table from pure arithmetic — no dataset, no randomness, every run identical.",
      },
      {
        kind: "sql",
        title: "A 20,000-row playground from pure arithmetic",
        code: `CREATE TABLE big_transactions (
  txn_id      INT PRIMARY KEY,
  account_id  INT NOT NULL,
  amount      NUMERIC(10,2) NOT NULL,
  description TEXT NOT NULL,
  occurred_at TIMESTAMP NOT NULL
);
INSERT INTO big_transactions
SELECT g,
       1 + (g % 50),
       ((g % 900) + 1)::numeric + 0.99,
       'txn-' || lpad(g::text, 6, '0'),
       TIMESTAMP '2026-01-01' + (g % 360) * INTERVAL '1 day'
FROM generate_series(1, 20000) AS g;
ANALYZE big_transactions;
CREATE TABLE accounts_dim (
  account_id INT PRIMARY KEY,
  tier       TEXT NOT NULL,
  city       TEXT NOT NULL
);
INSERT INTO accounts_dim
SELECT g, CASE WHEN g = 50 THEN 'gold' ELSE 'basic' END, 'Springfield'
FROM generate_series(1, 50) AS g;
ANALYZE accounts_dim;`,
        result: { columns: [], rows: [] },
        explain: [
          "`generate_series(1, 20000)` fabricates the rows with arithmetic only: account_id cycles 1 through 50, amounts run a fixed pattern from 1.99 to 900.99, and descriptions are txn-000001 to txn-020000 — no randomness anywhere, so every run of this lesson builds identical data.",
          "occurred_at advances one day per row from `TIMESTAMP '2026-01-01'` — pinned dates, the same determinism doctrine this course uses everywhere.",
          "`ANALYZE` (the command, not EXPLAIN ANALYZE) samples the fresh table and updates the planner's statistics. Without it the planner would be guessing; with it, the estimates you are about to see are grounded in the real data.",
          "accounts_dim adds a small 50-row lookup table — the classic big-fact-table-plus-tiny-dimension shape — so the playground feels like a real schema.",
        ],
      },
      { kind: "heading", text: "EXPLAIN — the recipe, not the meal" },
      {
        kind: "sql",
        title: "The plan for SELECT *: one Seq Scan, three numbers",
        code: `EXPLAIN SELECT * FROM big_transactions WHERE account_id = 7;`,
        result: { columns: [], rows: [] },
        explain: [
          "One node: a **Seq Scan** — read every row of big_transactions top to bottom, keep the ones where account_id = 7. With no index on account_id there is no alternative, and PostgreSQL says so plainly.",
          "`cost=0.00..417.00` is startup cost .. total cost in the planner's internal units, where one sequential page read costs 1.0. It is a price tag for comparing strategies — not milliseconds, not seconds.",
          "`rows=400` is the planner's estimate of how many rows survive the filter, computed from the statistics ANALYZE just gathered; `width=34` is the estimated average bytes per row this node emits — five columns, all of them carried.",
          "The Filter line is your WHERE clause, applied row by row as the scan passes through. Nothing ran yet — EXPLAIN is the recipe, not the meal.",
        ],
      },
      {
        kind: "sql",
        title: "Same query, two columns: watch the width",
        code: `EXPLAIN SELECT txn_id, amount FROM big_transactions WHERE account_id = 7;`,
        result: { columns: [], rows: [] },
        explain: [
          "Same scan, same 400-row estimate — but width drops from 34 to 11. By naming only txn_id and amount, the node no longer carries description, occurred_at and account_id bytes for every row.",
          "That is the entire argument against `SELECT *`: width is not decoration. In plans with sorts and joins, cost grows with row width — bytes you never asked for get lugged through every stage.",
        ],
      },
      {
        kind: "callout",
        tone: "tip",
        title: "SELECT * is a width bomb",
        text: "Name your columns: SELECT * forces every node in the plan to carry bytes you never asked for — width 34 became 11 the moment we listed two columns, and in a plan with sorts and joins that width multiplies.",
      },
      {
        kind: "table",
        title: "The node zoo — the ones you will meet first",
        headers: ["Node", "What it does", "You will see it when…"],
        rows: [
          ["Seq Scan", "Reads every row of the table, in physical order, applying filters as it goes", "No index helps, or a large share of rows match"],
          ["Index Scan", "Seeks down a B-tree index to matching entries, then fetches those rows", "Few rows match and an index exists on the filtered column"],
          ["Sort", "Orders rows in memory (spilling to disk if large)", "ORDER BY or DISTINCT with no index that already provides the order"],
          ["Hash Join", "Builds a hash table from the smaller input, probes it with the other", "Equality joins on larger inputs"],
          ["Nested Loop", "For each row on one side, looks up matches on the other via an index", "Small outer side, indexed inner side"],
          ["Aggregate", "Collapses rows into totals — count, sum, averages", "count(*) or GROUP BY — usually sitting near the top of the plan"],
        ],
        caption: "Plans are printed parent-first but executed innermost-first — read the deepest indentation first.",
      },
      { kind: "heading", text: "EXPLAIN ANALYZE — measure, don't guess" },
      {
        kind: "text",
        text: "`EXPLAIN` only plans the query. Add `ANALYZE` and PostgreSQL *executes it for real*, printing the actual row counts next to every estimate — the difference between a forecast and a receipt. The catch: the full version also prints per-node timings and buffer counts, and those digits wobble from run to run on the same machine with the same data — machine load, cache warmth, weather (almost). This course runs every plan with the noise pinned off: `TIMING OFF, SUMMARY OFF, BUFFERS OFF`. It is the same doctrine that pins every date to `DATE '2026-11-14'`: determinism first, so what you see is what every learner sees.",
      },
      {
        kind: "table",
        title: "Why each option is pinned off",
        headers: ["Option", "What it hides", "Why we pin it off"],
        rows: [
          ["TIMING OFF", "Per-node milliseconds", "They jitter with machine load — same query, different digits every run"],
          ["SUMMARY OFF", "The planning-time / execution-time footer", "The footer's timings vary run to run and add nothing to the reading"],
          ["BUFFERS OFF", "Cache hit counts (shared hits vs reads)", "They depend on what happens to be in memory from earlier queries"],
        ],
        caption: "What survives — costs, row estimates, actual rows, loops — is deterministic.",
      },
      {
        kind: "sql",
        title: "The plan with actuals: estimate meets reality",
        code: `EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM big_transactions WHERE account_id = 7;`,
        result: { columns: [], rows: [] },
        explain: [
          "EXPLAIN ANALYZE really ran the query. Two nodes now: the Seq Scan from before, feeding an **Aggregate** that does the count(*). Read plans innermost-first: scan, then aggregate.",
          "Next to each estimate sits the actual: `(actual rows=400.00 loops=1)` beside `rows=400`. The planner's forecast was exact, because ANALYZE gave it honest statistics.",
          "`Rows Removed by Filter: 19600` is the confession line: the scan read all 20,000 rows and discarded 19,600 — 98% of the work was thrown away. At this scale that is fine; at 20 million rows it is a query you can hear.",
          "Finding the expensive node is arithmetic, not intuition: the scan costs 417.00 of the root total 418.01, so the scan effectively *is* the query. When something is slow, compare every node's cost against the root's — the biggest share is your suspect.",
        ],
      },
      {
        kind: "sql",
        title: "The leading-wildcard LIKE: honest work, no shortcut",
        code: `EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM big_transactions WHERE description LIKE '%0042%';`,
        result: { columns: [], rows: [] },
        explain: [
          "Same shape — Aggregate over Seq Scan — but the filter is printed in PostgreSQL's internal spelling: `~~` is the operator behind LIKE.",
          "The planner estimated 202 rows; reality returned 112. Pattern matches have no useful statistics, so the planner falls back to a fixed guess — estimates are estimates, and the actuals are the truth. Trust, then verify.",
          "`Rows Removed by Filter: 19888` — every row in the table was read and pattern-checked, and no index could have prevented it.",
          "A B-tree index is sorted; `'%0042%'` can match a string at any position, so there is no range to narrow to — a sequential scan is the only honest plan. The lesson is not 'LIKE is bad'; it is that PostgreSQL told you exactly what it had to do, and why.",
        ],
      },
      {
        kind: "callout",
        tone: "warning",
        title: "An index only hears queries that speak its language",
        text: "Wrapping the column in a function — `WHERE upper(email) = 'A@EXAMPLE.COM'` — hides the indexed column from the planner: the index is sorted by raw values, and upper(email) is a different expression (fix: index the expression, `CREATE INDEX ON customers (upper(email))`). A leading-wildcard `LIKE '%0042%'` meets the same fate: a B-tree is sorted, and a pattern that can match anywhere defines no range to seek into. In both cases the plan tells you honestly — with a Seq Scan.",
      },
      {
        kind: "lab",
        title: "Predict, then measure",
        task: "Rebuild the playground at a quarter of the size, then measure a query with two filters. Before running, predict: how many rows survive account_id = 7 alone (5,000 rows, account cycling 1 to 50)? Then run, and compare the planner's rows estimate with the actual rows — and read the Rows Removed by Filter line. Finally change amount > 500 to amount > 900 and re-run: which filter is doing the work now, and did the estimate get closer or further from reality?",
        code: `DROP TABLE IF EXISTS practice_txns;
CREATE TABLE practice_txns AS
SELECT g AS txn_id,
       1 + (g % 50) AS account_id,
       ((g % 900) + 1)::numeric + 0.99 AS amount
FROM generate_series(1, 5000) AS g;
ANALYZE practice_txns;
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM practice_txns
WHERE account_id = 7 AND amount > 500;`,
        hint: "Predict first, measure second — account_id = 7 keeps 1 row in 50, and the amount pattern cycles 1.99 to 900.99, so amount > 900 keeps almost nothing. The estimate drifts most when filters are rare: watch the actual rows tell on it.",
      },
    ],
    terms: [
      { term: "Query plan", definition: "The tree of steps the planner compiles your SQL into — scans, sorts, joins — printed parent-first, executed innermost-first." },
      { term: "Planner", definition: "The PostgreSQL component that compares execution strategies for a query and picks the cheapest; it works from table statistics, so ANALYZE keeps it honest." },
      { term: "Cost", definition: "The planner's score for a strategy, in units where one sequential page read is 1.0 — compare nodes and query variants with it; never read it as milliseconds." },
      { term: "EXPLAIN ANALYZE", definition: "EXPLAIN plus execution: the query really runs, and actual row counts and loops appear next to the estimates. TIMING/SUMMARY/BUFFERS OFF keep the output reproducible." },
      { term: "Rows Removed by Filter", definition: "Rows a scan read and threw away — the seq scan's confession of wasted work; big numbers here mean the scan is doing the filtering the hard way." },
    ],
    mistakes: [
      {
        mistake: "Reading cost as milliseconds",
        why: "Cost is in planner units where a sequential page read costs 1.0 — a 417.00 plan is not '417 ms'; the number exists to compare strategies, not to clock them.",
        fix: "Use cost to compare nodes and query variants against each other; when you need real seconds, run EXPLAIN ANALYZE with TIMING ON and read the actual times.",
      },
      {
        mistake: "Tuning from vibes — adding an index because a blog post said so",
        why: "The planner may ignore your index entirely: it compares costs and keeps the cheaper strategy, and you will never know without looking.",
        fix: "Run EXPLAIN ANALYZE before and after; if the plan and its costs did not move, the index is not helping.",
      },
      {
        mistake: "Writing WHERE upper(email) = '…' against a column with an index on email",
        why: "The index is sorted by the raw stored values; upper(email) is a different, unknown expression, so the planner cannot seek into it.",
        fix: "Index the expression itself — CREATE INDEX ON customers (upper(email)) — or compare against the column's stored form.",
      },
      {
        mistake: "Expecting LIKE '%pattern%' to speed up with a B-tree index",
        why: "B-trees answer range questions; a pattern that can match anywhere defines no range, so every row must be checked.",
        fix: "Anchor the pattern when you can ('prefix%'), or use a pg_trgm GIN index for true contains-search.",
      },
    ],
    takeaways: [
      "A plan is a recipe: nodes top-down, executed innermost-first — EXPLAIN shows the recipe, EXPLAIN ANALYZE also cooks it.",
      "Cost compares strategies, never seconds; rows and width are estimates until the actuals arrive.",
      "Find the expensive node before touching anything: compare each node's cost with the root total — 417.00 of 418.01 left no doubt.",
      "Pin TIMING, SUMMARY and BUFFERS off for reproducible plans — same doctrine as pinning dates: kill the noise, keep the signal.",
      "Measure, don't guess — and keep the planner's estimates honest with ANALYZE-refreshed statistics.",
    ],
    quiz: [
      {
        id: "j-01-q1",
        prompt: "In the plan line Seq Scan on big_transactions (cost=0.00..417.00 rows=400 width=34), what does the 400 tell you?",
        options: [
          { text: "The planner's estimate of how many rows the node will output, from table statistics", correct: true, feedback: "Correct — rows is the estimate; EXPLAIN ANALYZE adds (actual rows=…) beside it so you can check." },
          { text: "The number of milliseconds the scan will take", correct: false, feedback: "Neither rows nor cost are milliseconds — cost is planner units, rows counts rows." },
          { text: "The number of rows the filter removed", correct: false, feedback: "Removed rows are reported separately as Rows Removed by Filter — 19,600 in that plan." },
          { text: "The number of pages the table occupies", correct: false, feedback: "Page counts never appear in that bracket; you would read them from BUFFERS output, which we pinned off." },
        ],
        explanation: "rows is the estimate and width is the estimated average bytes per row; EXPLAIN ANALYZE puts the actuals next to them so the estimate can be checked against reality.",
      },
      {
        id: "j-01-q2",
        prompt: "Why can WHERE description LIKE '%0042%' not use an ordinary B-tree index on description?",
        options: [
          { text: "A B-tree is sorted, and a pattern that can start anywhere matches anywhere — there is no range to narrow to", correct: true, feedback: "Correct — B-trees answer range questions; '%0042%' defines no range, so every row must be checked." },
          { text: "LIKE never uses indexes of any kind", correct: false, feedback: "False — an anchored prefix like 'txn-0042%' is a range a B-tree can seek into." },
          { text: "Because TIMING OFF hides the index usage", correct: false, feedback: "EXPLAIN options change printing, never planning — the plan is chosen before any option applies." },
          { text: "Because description is TEXT, not VARCHAR", correct: false, feedback: "Both types are indexable the same way; the leading wildcard is the problem." },
        ],
        explanation: "B-trees answer range questions; '%0042%' is not a range. Prefix-anchored patterns — or a trigram (pg_trgm) index for contains-search — are the escapes.",
      },
    ],
  },

  {
    slug: "j-02",
    title: "Transactions — all or nothing",
    minutes: 14,
    summary:
      "A transfer is two UPDATEs — and a debit must never exist without its credit. BEGIN, COMMIT, ROLLBACK, the aborted-transaction ritual, ACID in plain words, and the autocommit default you are already living in.",
    kind: "coding",
    dataset: "banking",
    objectives: [
      "Wrap related statements in BEGIN … COMMIT / ROLLBACK and prove the outcome with a closing SELECT",
      "Explain what happens to writes when a statement inside a transaction fails — and how to recover",
      "State ACID in one plain sentence per letter, each anchored to something you just ran",
      "Predict what autocommit does to a bare statement — and why a later ROLLBACK cannot touch it",
    ],
    why: "Meridian Trust moves money between accounts all day, and every transfer is two UPDATE statements: take 500 from account A, add 500 to account B. Anything that interrupts between them — a crash, a power cut, a buggy import row — leaves a debit without its credit, and the books stop balancing. Banking-grade correctness cannot rest on luck or on application code hoping nothing fails. Transactions are the database's answer: wrap the pair in BEGIN, and PostgreSQL guarantees all-or-nothing — either both statements survive as one unit, or neither happened at all.",
    blocks: [
      {
        kind: "text",
        text: "Raymond Castillo banks at Meridian Trust's Downtown branch with two accounts: checking (account 1) and savings (account 2). He asks the teller to move 500 from checking to savings. In SQL that is two statements — `balance = balance - 500` on one account, `balance = balance + 500` on the other — and between those two statements live every bank's nightmares. If anything interrupts after the first UPDATE, 500 evaporates: a debit without its credit. A **transaction** makes the pair all-or-nothing: PostgreSQL buffers your writes until you say `COMMIT`, or throws them all away on `ROLLBACK`. First, the ground truth we are about to gamble with:",
      },
      {
        kind: "sql",
        title: "The balances before we touch anything",
        code: `SELECT account_id, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "Raymond's checking (account 1) holds 10939.50 and his savings (account 2) holds 28900.00 — both belong to customer 1.",
          "These two numbers are our measuring stick: every experiment in this lesson ends by selecting them again, so you can see with your own eyes what was kept and what was undone.",
        ],
      },
      { kind: "heading", text: "BEGIN — the all-or-nothing envelope" },
      {
        kind: "sql",
        title: "ROLLBACK: the transaction that never happened",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;
ROLLBACK;
SELECT account_id, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "`BEGIN` opens the transaction; both UPDATEs run inside it — checking gives up 500, savings gains 500. Nothing is permanent yet.",
          "`ROLLBACK` throws both writes away. The closing SELECT is the proof: 10939.50 and 28900.00, exactly the balances from the first block — the database has no memory of the transfer.",
          "This is the safety net: run risky multi-statement work, inspect it while it is in flight, and undo all of it with one word.",
        ],
      },
      {
        kind: "sql",
        title: "COMMIT: the same transfer, made real",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;
COMMIT;
SELECT account_id, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "The same two UPDATEs — and this time `COMMIT`, which makes the writes permanent and visible to every session.",
          "The SELECT shows 10439.50 and 29400.00: exactly 500 moved from checking to savings. There is no committed state in between — no moment where the debit exists without the credit. That is the whole point.",
          "From here on, this lesson's schema remembers this transfer: later blocks inherit it, which is itself durability in action.",
        ],
      },
      {
        kind: "visual",
        title: "One envelope, one fate",
        ascii: `            BEGIN  -- the envelope opens
              |
     +--------+--------+
     |                 |
UPDATE acct 1     UPDATE acct 2
 balance - 500     balance + 500
     |                 |
     +--------+--------+
              |
      COMMIT  or  ROLLBACK
   (both persist)  (both vanish)`,
        caption: "All or nothing: the two legs share one fate — no committed state can ever hold just one of them.",
      },
      { kind: "heading", text: "Inside the envelope" },
      {
        kind: "sql",
        title: "Inside: your own writes are visible",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE account_id = 1;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`,
        result: { columns: [], rows: [] },
        explain: [
          "`BEGIN` opens a new transaction; the UPDATE subtracts 100 from account 1 inside it — nothing is committed yet.",
          "The SELECT — still inside the transaction — reads 10339.50. You see your own writes immediately: in this session's view, the change is already real.",
          "No other session could read 10339.50: until COMMIT, your writes are private. That is the I in ACID — isolation — which the table below formalizes.",
        ],
      },
      {
        kind: "sql",
        title: "ROLLBACK closes it — no trace",
        code: `ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`,
        result: { columns: [], rows: [] },
        explain: [
          "ROLLBACK ends the open transaction and discards the -100; the SELECT confirms 10439.50 — the balance after the earlier COMMIT, untouched.",
          "The ritual is now complete: open with BEGIN, verify with SELECT while inside, then decide — COMMIT to keep, ROLLBACK to erase.",
        ],
      },
      { kind: "heading", text: "When the transaction fails" },
      {
        kind: "sql",
        title: "A bad statement aborts the whole transaction",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 250 WHERE account_id = 1;
INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description)
VALUES (201, 1, 'withdrawal', -250.00, 10189.50, TIMESTAMP '2026-11-14 10:00:00', 'online', 'Buggy import');`,
        expectError: "COMPUTE",
        explain: [
          "The UPDATE ran fine inside the transaction — then the INSERT tried to log the withdrawal with amount = -250.00, and the transactions table enforces `CHECK (amount > 0)`.",
          "PostgreSQL rejects the row — and, crucially, aborts the *entire* transaction, not just the failing statement. The error names the constraint; the INSERT is dead, and everything since BEGIN is doomed with it.",
          "Real life looks exactly like this: a buggy import row arrives mid-batch and the batch's fate is sealed. The only question left is how it ends.",
        ],
      },
      {
        kind: "sql",
        title: "Nothing runs in an aborted transaction",
        code: `SELECT account_id, balance FROM accounts WHERE account_id = 1;`,
        expectError: "COMPUTE",
        explain: [
          "The instinct is to keep going — check the balance, maybe salvage something. PostgreSQL refuses: the transaction is aborted, commands are ignored until it ends.",
          "In an aborted transaction nothing executes, not even a read. There is no 'carry on past the error'; the only exits are ROLLBACK (discard explicitly) or COMMIT (which will merely confirm the discard).",
          "The refusal is a feature: the database holds the batch's fate open for exactly one decision, and it will not let a half-broken transaction limp onward.",
        ],
      },
      {
        kind: "sql",
        title: "ROLLBACK: the clean exit",
        code: `ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`,
        result: { columns: [], rows: [] },
        explain: [
          "ROLLBACK ends the aborted transaction — and with it every statement since BEGIN: the failed INSERT and the successful UPDATE alike.",
          "The SELECT proves the account is whole: 10439.50, the exact balance after the COMMIT block. The -250 never happened — no trace, no partial state, no manual cleanup.",
          "That is atomicity in one block: all or nothing, and 'nothing' is always available as an exit.",
        ],
      },
      {
        kind: "table",
        title: "ACID, in plain words",
        headers: ["Letter", "In plain words", "Where you just saw it"],
        rows: [
          ["Atomicity", "All statements in the transaction happen, or none do — no middle, ever.", "The -250 UPDATE and the failed INSERT both vanished on ROLLBACK."],
          ["Consistency", "Constraints are never left violated: a statement that would break one is rejected — and it aborts the batch.", "CHECK (amount > 0) refused -250.00 and doomed the whole transaction."],
          ["Isolation", "Your uncommitted writes are invisible to everyone else until COMMIT.", "Inside the open transaction you read 10339.50; another session would still see 10439.50."],
          ["Durability", "Once COMMIT returns, the change survives crashes and power cuts.", "The 500 transfer stayed moved in every later block — that permanence is durability."],
        ],
        caption: "Four guarantees, one mechanism: the transaction envelope.",
      },
      {
        kind: "sql",
        title: "Autocommit: the default you live in",
        code: `UPDATE accounts SET balance = balance + 100 WHERE account_id = 31;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 31;`,
        result: { columns: [], rows: [] },
        explain: [
          "No BEGIN anywhere: PostgreSQL runs in **autocommit** by default — every statement is its own transaction, committed the moment it succeeds.",
          "The UPDATE lifted account 31 from 745.00 to 845.00 and sealed itself instantly. The ROLLBACK that follows has nothing open to undo — at most a warning that no transaction is in progress.",
          "The SELECT confirms it: 845.00 stuck. Autocommit is convenient and unforgiving in equal measure — anything you run without BEGIN is a promise you cannot take back.",
        ],
      },
      {
        kind: "lab",
        title: "The full transfer ritual",
        task: "Run the full transaction ritual for Kwame Mensah: move 250 from his checking (account 6) to his savings (account 7) inside a transaction. The mid-transaction SELECT should show 642.40 and 5650.00; the final SELECT, after ROLLBACK, should show the original 892.40 and 5400.00 — the transfer that never happened. Then swap ROLLBACK for COMMIT and run it once; predict what a *second* run would show before you try it.",
        code: `BEGIN;
UPDATE accounts SET balance = balance - 250 WHERE account_id = 6;
UPDATE accounts SET balance = balance + 250 WHERE account_id = 7;
SELECT account_id, balance FROM accounts WHERE account_id IN (6, 7) ORDER BY account_id;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id IN (6, 7) ORDER BY account_id;`,
        dataset: "banking",
        hint: "The editor shows the last statement's result. To linger on the in-flight balances, comment out the last two statements with -- and re-run, then restore them. After a COMMIT, the next run starts from the committed balances — predict, then look.",
      },
    ],
    terms: [
      { term: "Transaction", definition: "A batch of statements wrapped in BEGIN that succeeds or fails as one unit — the debit and its credit, or neither." },
      { term: "COMMIT", definition: "Ends the transaction and makes its writes permanent and visible to everyone; after COMMIT the only undo is another UPDATE." },
      { term: "ROLLBACK", definition: "Ends the transaction and discards every write it made, leaving the database exactly as it was before BEGIN." },
      { term: "Aborted transaction", definition: "The poisoned state after any statement fails inside a transaction: nothing further executes until you end it, and only rollback remains." },
      { term: "Autocommit", definition: "The default mode: without BEGIN, every statement is its own transaction, committed the instant it succeeds — there is nothing to roll back afterwards." },
    ],
    mistakes: [
      {
        mistake: "Running an UPDATE without BEGIN, then trying to ROLLBACK when you spot the mistake",
        why: "Autocommit committed the UPDATE the moment it succeeded; there is no open transaction for ROLLBACK to undo.",
        fix: "Open with BEGIN anything you might want to take back; commit only after a closing SELECT proves it is right.",
      },
      {
        mistake: "After an error inside BEGIN, continuing to type statements",
        why: "The transaction is aborted — every statement, even a plain SELECT, is rejected until the transaction ends.",
        fix: "End it with ROLLBACK, then start a fresh transaction with the bug fixed.",
      },
      {
        mistake: "Assuming other sessions can see your uncommitted writes",
        why: "Isolation: your in-flight changes are visible only inside your own transaction until COMMIT.",
        fix: "COMMIT first, then signal readers — the data they need becomes visible the instant the commit lands.",
      },
      {
        mistake: "Treating a 0-row UPDATE inside a transaction as a failure",
        why: "Matching no rows is not an error; the statement succeeds and the transaction stays healthy — a transfer can silently do half its work.",
        fix: "Verify the affected rows afterwards (a closing SELECT, or RETURNING) and decide whether a missing account should abort the batch.",
      },
    ],
    takeaways: [
      "BEGIN opens the envelope; COMMIT seals it; ROLLBACK burns it — and the closing SELECT is your proof either way.",
      "One failed statement aborts the whole transaction: nothing else runs until you ROLLBACK, and nothing commits.",
      "Inside the transaction you see your own writes; nobody else does until COMMIT — that is isolation.",
      "Without BEGIN you live in autocommit: every statement commits itself, and a later ROLLBACK is a no-op.",
    ],
    quiz: [
      {
        id: "j-02-q1",
        prompt: "Inside a BEGIN, your first UPDATE succeeds and your second statement raises an error. You now run COMMIT. What is committed?",
        options: [
          { text: "Nothing — the error aborted the transaction; COMMIT merely confirms the end, and every change is discarded", correct: true, feedback: "Correct — one failure dooms the batch; the 'successful' UPDATE is discarded with it." },
          { text: "Only the successful UPDATE", correct: false, feedback: "Partial commits are exactly what transactions exist to prevent; the batch shares one fate." },
          { text: "Both statements — COMMIT overrides the error", correct: false, feedback: "No override exists: an aborted transaction has exactly one future, and it is rollback." },
          { text: "COMMIT itself fails with an error", correct: false, feedback: "PostgreSQL accepts it and reports ROLLBACK — the outcome is quiet, not noisy." },
        ],
        explanation: "An error poisons the whole transaction: nothing commits, not even statements that had succeeded. ROLLBACK — or COMMIT-as-rollback — is the only exit.",
      },
      {
        id: "j-02-q2",
        prompt: "You run UPDATE accounts SET balance = balance + 100 WHERE account_id = 31; with no BEGIN before it, then run ROLLBACK. What does account 31 show?",
        options: [
          { text: "845.00 — the UPDATE committed itself the moment it succeeded (autocommit); ROLLBACK had nothing to undo", correct: true, feedback: "Correct — without an open transaction there is nothing to roll back." },
          { text: "745.00 — the ROLLBACK undid the UPDATE", correct: false, feedback: "Autocommit already sealed the change; ROLLBACK cannot reach a finished transaction." },
          { text: "An error — you cannot ROLLBACK outside a transaction", correct: false, feedback: "PostgreSQL only warns that no transaction is in progress; it is not an error, and the change stays." },
          { text: "845.00, but only until the session ends", correct: false, feedback: "Committed is committed — durability means it survives the session, the crash, the power cut." },
        ],
        explanation: "Autocommit makes every bare statement its own transaction. Anything you might want to undo needs an explicit BEGIN first.",
      },
    ],
  },

  {
    slug: "j-03",
    title: "Normalization — every fact once",
    minutes: 14,
    summary:
      "Lists in cells, repeated facts, one product with two names: the flat-table horror cured one normal form at a time — 1NF atomic values, 2NF whole-key facts, 3NF no facts about facts. Every fact stored once; keys link everything.",
    kind: "coding",
    objectives: [
      "Recognize the symptoms of a flat table: comma lists in cells, repeated facts, mixed levels of detail",
      "Apply 1NF: one atomic value per cell, one row per line item",
      "Apply 2NF: move facts that depend on part of a composite key into their own table — and cure the update anomaly",
      "Apply 3NF: give transitive dependencies (zip → city) their own table, with a foreign key to police them",
      "Say when denormalizing is a deliberate trade rather than an accident",
    ],
    why: "ShopSphere's order system began life as a spreadsheet, and when it was imported into PostgreSQL it arrived exactly as typed: one row per order, the products crammed into a comma-separated text cell, quantities and line totals following along in lists of their own. The data was all there — and almost none of it was queryable. 'Which product sold the most?' needed string surgery. 'Rename the SoundCore headphones' needed a hunt through every row. Normalization is the cure, and it is one idea wearing three name tags: store every fact exactly once, make each table describe one kind of thing, and let keys link everything back together.",
    blocks: [
      {
        kind: "text",
        text: "Every company's first database is a spreadsheet, and ShopSphere was no exception: one row per order, products crammed into a single cell, quantities and totals following along as comma lists. Imported into PostgreSQL as-is, it became `flat_orders` below — all the data present, almost none of it usable. Normalization is the discipline that fixes this, and despite the intimidating name it is a single idea: **every fact stored once, keys link everything.** The three normal forms are that idea applied three times, each pass catching what the previous one let slip.",
      },
      {
        kind: "sql",
        title: "flat_orders: the spreadsheet, imported as-is",
        code: `CREATE TABLE flat_orders (
  order_id      INT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  city          TEXT NOT NULL,
  product_names TEXT NOT NULL,
  quantities    TEXT NOT NULL,
  line_totals   TEXT NOT NULL,
  order_total   NUMERIC(10,2) NOT NULL
);
INSERT INTO flat_orders VALUES
  (101, 'Amelia Watson', 'Portland', 'AeroBook 14 Laptop, ChargeHub 100W GaN', '1, 1', '1299.00, 59.00', 1358.00),
  (102, 'Marcus Chen',   'Seattle',  'SoundCore ANC Headphones, SoundCore Lite Earbuds', '1, 1', '249.00, 129.00', 378.00),
  (103, 'Priya Sharma',  'Austin',   'SoundCore ANC Headphones', '1', '249.00', 249.00),
  (104, 'Amelia Watson', 'Portland', 'TabSlate 11 Tablet, ProPad Elite Controller', '1, 1', '649.00, 69.00', 718.00);
SELECT * FROM flat_orders ORDER BY order_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "Four orders, and the disease is visible on sight: product_names, quantities and line_totals are comma-separated lists wearing TEXT costumes.",
          "The coupling is positional — the only reason '1, 1' means 'one of each product' is that both lists happen to be in the same order. Nothing in the schema enforces that; one mis-typed import row silently breaks the pairing.",
          "Ask SQL anything about products and it can only shrug: equality on product_names only finds orders that bought nothing else (order 102 is invisible to it), and sum(quantities) is impossible — the column is text, not numbers.",
          "Note also that Amelia's Portland is stored twice — a smaller symptom that will matter again in third normal form.",
        ],
      },
      {
        kind: "table",
        title: "The horror up close",
        headers: ["order_id", "customer_name", "city", "product_names", "quantities", "line_totals", "order_total"],
        rows: [
          ["101", "Amelia Watson", "Portland", "AeroBook 14 Laptop, ChargeHub 100W GaN", "1, 1", "1299.00, 59.00", "1358.00"],
          ["102", "Marcus Chen", "Seattle", "SoundCore ANC Headphones, SoundCore Lite Earbuds", "1, 1", "249.00, 129.00", "378.00"],
          ["103", "Priya Sharma", "Austin", "SoundCore ANC Headphones", "1", "249.00", "249.00"],
          ["104", "Amelia Watson", "Portland", "TabSlate 11 Tablet, ProPad Elite Controller", "1, 1", "649.00, 69.00", "718.00"],
        ],
        caption: "Three lists in text cells, one city stored twice — and not a single product you can filter, join or sum.",
      },
      { kind: "heading", text: "First normal form — one value per cell" },
      {
        kind: "sql",
        title: "1NF: one value per cell, one row per line item",
        code: `CREATE TABLE orders_1nf (
  order_id     INT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  city         TEXT NOT NULL,
  order_total  NUMERIC(10,2) NOT NULL
);
CREATE TABLE items_1nf (
  order_id    INT NOT NULL,
  product_name TEXT NOT NULL,
  quantity    INT NOT NULL,
  line_total  NUMERIC(10,2) NOT NULL
);
INSERT INTO orders_1nf VALUES
  (101, 'Amelia Watson', 'Portland', 1358.00),
  (102, 'Marcus Chen',   'Seattle',  378.00),
  (103, 'Priya Sharma',  'Austin',   249.00),
  (104, 'Amelia Watson', 'Portland', 718.00);
INSERT INTO items_1nf VALUES
  (101, 'AeroBook 14 Laptop', 1, 1299.00),
  (101, 'ChargeHub 100W GaN', 1, 59.00),
  (102, 'SoundCore ANC Headphones', 1, 249.00),
  (102, 'SoundCore Lite Earbuds', 1, 129.00),
  (103, 'SoundCore ANC Headphones', 1, 249.00),
  (104, 'TabSlate 11 Tablet', 1, 649.00),
  (104, 'ProPad Elite Controller', 1, 69.00);
SELECT * FROM items_1nf ORDER BY order_id, product_name;`,
        result: { columns: [], rows: [] },
        explain: [
          "orders_1nf keeps the order-level facts — who, where, the total — one row per order. items_1nf keeps the line-level facts: one row per product per order, with quantity as a real INT.",
          "The comma lists are gone: order 101 is two rows in items_1nf (AeroBook and ChargeHub), order 103 is one. order_id links them — the same key that did all the work in Part A's drawings.",
          "Atomicity is the whole rule of 1NF: one value per cell. Every later normal form is the same idea applied to bigger structures.",
        ],
      },
      {
        kind: "sql",
        title: "The impossible question, answered",
        code: `SELECT product_name, sum(quantity) AS sold
FROM items_1nf
GROUP BY product_name
ORDER BY sold DESC, product_name;`,
        result: { columns: [], rows: [] },
        explain: [
          "Against flat_orders this question needed string surgery — split the lists, keep the alignment, hope the data was typed consistently. Against items_1nf it is one GROUP BY.",
          "SoundCore ANC Headphones wins with 2 — sold in orders 102 and 103. No parsing, no hoping: the shape of the table does the work.",
          "That is the recurring lesson of normalization: shape first, queries second. When a question is hard, the table is usually the problem.",
        ],
      },
      { kind: "heading", text: "Second normal form — no facts about half the key" },
      {
        kind: "sql",
        title: "The update anomaly: one product, two names",
        code: `CREATE TABLE order_lines (
  order_id     INT NOT NULL,
  product_id   INT NOT NULL,
  product_name TEXT NOT NULL,
  quantity     INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_lines VALUES
  (101, 1,  'AeroBook 14 Laptop', 1),
  (102, 6,  'SoundCore ANC Headphones', 1),
  (103, 6,  'SoundCore ANC Headphones', 1),
  (104, 20, 'TabSlate 11 Tablet', 1);
UPDATE order_lines SET product_name = 'SoundCore ANC Headphones (2026)'
WHERE order_id = 102 AND product_id = 6;
SELECT product_id, product_name FROM order_lines WHERE product_id = 6 ORDER BY order_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "order_lines is 1NF-clean: atomic cells, composite primary key (order_id, product_id). But product_name depends only on product_id — HALF the key — so the name is stored once per order that contains the product.",
          "The UPDATE renames the headphones for order 102 only. The SELECT shows the damage: order 102 says 'SoundCore ANC Headphones (2026)' while order 103 still says the old name. One product, two names — which one is true?",
          "That is the **update anomaly**: a duplicated fact drifting apart. It is not a bug in your UPDATE — the UPDATE did exactly what it was told. The table shape made the error inevitable.",
        ],
      },
      {
        kind: "sql",
        title: "2NF: product facts move out of the line items",
        code: `CREATE TABLE catalog_products (
  product_id INT PRIMARY KEY,
  name       TEXT NOT NULL
);
INSERT INTO catalog_products VALUES
  (1, 'AeroBook 14 Laptop'),
  (6, 'SoundCore ANC Headphones'),
  (20, 'TabSlate 11 Tablet');
CREATE TABLE order_items_norm (
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_items_norm VALUES
  (101, 1, 1), (102, 6, 1), (103, 6, 1), (104, 20, 1);
UPDATE catalog_products SET name = 'SoundCore ANC Headphones (2026)' WHERE product_id = 6;
SELECT oi.order_id, cp.name, oi.quantity
FROM order_items_norm oi
JOIN catalog_products cp ON cp.product_id = oi.product_id
ORDER BY oi.order_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "Second normal form: in a table with a composite key, every non-key column must depend on the WHOLE key. product_name fails — it hangs off product_id alone — so it moves to catalog_products, keyed by product_id.",
          "order_items_norm shrinks to what truly depends on the pair: the quantity of that product in that order.",
          "The rename now touches exactly one row in catalog_products, and the join shows every order instantly agreeing — '(2026)' across the board. The anomaly is structurally impossible: there is no second copy to forget.",
        ],
      },
      { kind: "heading", text: "Third normal form — no facts about facts" },
      {
        kind: "sql",
        title: "3NF candidate: city depends on zip, not on the customer",
        code: `CREATE TABLE customers_denorm (
  customer_id INT PRIMARY KEY,
  name        TEXT NOT NULL,
  zip         TEXT NOT NULL,
  city        TEXT NOT NULL
);
INSERT INTO customers_denorm VALUES
  (1, 'Amelia Watson',   '97205', 'Portland'),
  (2, 'Marcus Chen',     '98101', 'Seattle'),
  (3, 'Priya Sharma',    '78701', 'Austin'),
  (4, 'Hannah Kowalski', '97205', 'Portland');
SELECT * FROM customers_denorm ORDER BY customer_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "customers_denorm looks harmless — atomic cells, one row per customer. But look at what depends on what: customer_id → zip, and zip → city. City is a fact about a fact — a **transitive dependency**.",
          "The symptom is repetition: 97205 → Portland is stored for both Amelia and Hannah. Multiply by a million customers and 'Portland' lives a million times.",
          "The same anomaly waits here as in the line items: typo one Portland row and the table holds two truths about one zip.",
        ],
      },
      {
        kind: "sql",
        title: "3NF: zips own the zip-to-city fact",
        code: `CREATE TABLE zips (
  zip  TEXT PRIMARY KEY,
  city TEXT NOT NULL
);
INSERT INTO zips VALUES
  ('97205', 'Portland'),
  ('98101', 'Seattle'),
  ('78701', 'Austin');
CREATE TABLE customers_norm (
  customer_id INT PRIMARY KEY,
  name        TEXT NOT NULL,
  zip         TEXT NOT NULL REFERENCES zips(zip)
);
INSERT INTO customers_norm VALUES
  (1, 'Amelia Watson',   '97205'),
  (2, 'Marcus Chen',     '98101'),
  (3, 'Priya Sharma',    '78701'),
  (4, 'Hannah Kowalski', '97205');
SELECT c.customer_id, c.name, c.zip, z.city
FROM customers_norm c
JOIN zips z ON z.zip = c.zip
ORDER BY c.customer_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "zips now owns the zip-to-city fact — stored exactly once. customers_norm keeps only what depends on its key: who the customer is and their zip.",
          "The `REFERENCES` clause makes PostgreSQL police the link: insert a customer whose zip is not in zips and the database refuses — the Part A shape, enforced instead of hoped for.",
          "The join reassembles the customer-plus-city view on demand — the same information as before, stored once, impossible to contradict.",
        ],
      },
      {
        kind: "visual",
        title: "Three cuts, one rule",
        ascii: `  flat_orders  (lists stuffed into TEXT cells)
      |
      |  1NF: one value per cell
      v
  orders_1nf -------------.
  (order-level facts)     |
      |                   v
      |              items_1nf
      |          (one row per line item)
      |
      |  2NF: no facts about half the key
      v
  order_items --------------------> products
  (order_id, product_id, qty)      (name stored once)

  customers_denorm
      |  3NF: no facts about facts
      v
  customers ---------------------> zips
  (customer_id, name, zip)        (zip -> city, once)`,
        caption: "Every fact stored once, keys link everything — the arrows are the keys.",
      },
      {
        kind: "callout",
        tone: "info",
        title: "When to denormalize — honestly",
        text: "Normalized tables are the correct default, but they are not a religion. A reporting table that stores city next to every customer row lets a dashboard skip a join; a counter column maintained by a trigger makes 'how many?' instant. Those are deliberate trades: a measured reason, a refresh story for the copied facts, and a source of truth that is still stored exactly once. Denormalizing by accident is a bug; denormalizing on purpose, with a reason you can write down, is engineering.",
      },
      {
        kind: "text",
        text: "Normalization is one idea, worn three ways: **every fact stored once, keys link everything** — the promise Part A made when it drew the first primary-key-to-foreign-key arrow. 1NF asks *is each cell atomic?* 2NF asks *does each column depend on the whole key?* 3NF asks *does it depend on nothing but the key?* Three passes of the same question — and the payoff is that the update anomaly, the impossible question and the million stored Portlands all become structurally impossible rather than carefully avoided.",
      },
      {
        kind: "lab",
        title: "note_orders: find the echoes",
        task: "note_orders is 1NF-shaped — every cell atomic — but two facts are still stored more than once. Find them (one belongs to Grace Kim, one to HomeEye). Then answer the impossible question from the top of the lesson with your own SQL: how many HomeEye Indoor Cameras were ordered in total? Stretch: create a products table so each product name lives exactly once, and rebuild the order list with a join.",
        code: `DROP TABLE IF EXISTS note_orders CASCADE;
CREATE TABLE note_orders (
  order_id   INT PRIMARY KEY,
  customer   TEXT NOT NULL,
  city       TEXT NOT NULL,
  product    TEXT NOT NULL,
  quantity   INT NOT NULL
);
INSERT INTO note_orders VALUES
  (201, 'Grace Kim', 'Seattle', 'HomeEye Indoor Camera', 1),
  (202, 'Grace Kim', 'Seattle', 'SmartPlug 4-Pack', 2),
  (203, 'Owen Davis', 'Portland', 'HomeEye Indoor Camera', 1);
SELECT customer, product, quantity FROM note_orders ORDER BY order_id;`,
        hint: "GROUP BY product with sum(quantity) is the 1NF payoff again. For the stretch, copy what catalog_products and order_items_norm did: one table for the product, one for the line, a key between them.",
      },
    ],
    terms: [
      { term: "First normal form (1NF)", definition: "Every cell holds a single atomic value — no comma lists; a list in a TEXT cell is positional coupling SQL cannot query." },
      { term: "Second normal form (2NF)", definition: "In a table with a composite key, every non-key column must depend on the whole key — facts about part of the key move to their own table." },
      { term: "Third normal form (3NF)", definition: "Non-key columns depend on the key, the whole key, and nothing but the key — facts about other facts (zip → city) get their own table." },
      { term: "Update anomaly", definition: "The denormalization smoking gun: one real-world fact stored in several rows, so an UPDATE changes some copies and leaves others stale." },
      { term: "Transitive dependency", definition: "A non-key column that depends on another non-key column (city depends on zip) rather than on the key itself — the target of 3NF." },
    ],
    mistakes: [
      {
        mistake: "Keeping comma lists in a TEXT column because the data 'looks fine' when you SELECT it",
        why: "SQL cannot filter, join or sum inside the list — quantities and totals are locked in positional coupling that nothing enforces.",
        fix: "1NF: one row per line item, one value per cell; link back to the order with its key.",
      },
      {
        mistake: "Fixing the lists and declaring victory (stopping at 1NF)",
        why: "order_lines still stores product_name once per order containing the product — it depends on half the composite key, so renames go stale.",
        fix: "2NF: move product facts to a products table keyed by product_id; keep only order_id, product_id and quantity in the lines.",
      },
      {
        mistake: "Splitting every repeating value into its own table by reflex",
        why: "A value repeating across rows is not automatically a violation — customers may legitimately share a city; the smell is a fact depending on the wrong thing.",
        fix: "Test each column with the one question: does it depend on the key, the whole key, and nothing but the key?",
      },
      {
        mistake: "Denormalizing 'for performance' before measuring",
        why: "Joins are cheap and well planned; guessing that a join is slow is the same sin as guessing a query is slow.",
        fix: "Normalize for correctness first; denormalize a specific, measured bottleneck — and keep the source of truth stored once.",
      },
    ],
    takeaways: [
      "A list in a cell is a costume, not a value — 1NF gives every fact its own row.",
      "Ask of every column: does it depend on the key, the whole key, and nothing but the key? — 1NF, 2NF and 3NF in one sentence.",
      "The update anomaly is the tell: one product, two names means a fact is stored twice.",
      "Facts about facts (zip → city) belong in their own table, policed by a foreign key.",
      "Normalize for correctness; denormalize only on purpose, for a measured reason, never by accident.",
    ],
    quiz: [
      {
        id: "j-03-q1",
        prompt: "Which rule does flat_orders break — the one first normal form polices?",
        options: [
          { text: "Atomic values: product_names, quantities and line_totals hold comma-separated lists inside single cells", correct: true, feedback: "Correct — more than one value per cell is exactly what 1NF forbids." },
          { text: "It has no foreign keys", correct: false, feedback: "Foreign keys are about linking tables — real and important, but not what 1NF is about." },
          { text: "order_total is NUMERIC while line_totals is TEXT", correct: false, feedback: "Type choice is style, not form — the disease is the list, not the spelling." },
          { text: "customer_name repeats across orders 101 and 104", correct: false, feedback: "Repeating a value across rows is fine — the same customer really did place both orders." },
        ],
        explanation: "1NF: one value per cell. Lists in text cells force positional coupling — which quantity belongs to which product? — that SQL cannot query.",
      },
      {
        id: "j-03-q2",
        prompt: "In order_lines (PRIMARY KEY (order_id, product_id)), product_name depends only on product_id. Renaming the headphones for order 102 but not 103 is an…",
        options: [
          { text: "update anomaly — the fact is stored once per order that contains the product, so copies drift apart", correct: true, feedback: "Correct — one real-world fact, several stored copies, and an UPDATE touches only some of them." },
          { text: "insert anomaly — new products cannot be added without an order", correct: false, feedback: "That is also a denormalization symptom, but the demo showed an existing fact going stale on UPDATE." },
          { text: "index anomaly — the composite primary key cannot enforce it", correct: false, feedback: "The key is doing its job; the problem is a non-key column depending on half of it." },
          { text: "isolation anomaly — another session would have blocked you", correct: false, feedback: "No concurrency involved: one session, one UPDATE, two disagreeing copies." },
        ],
        explanation: "2NF: non-key columns must depend on the WHOLE key. product_name depends on product_id alone, so it belongs in a products table keyed by product_id.",
      },
      {
        id: "j-03-q3",
        prompt: "customers_denorm stores zip and city per customer. To reach third normal form you…",
        options: [
          { text: "Move zip → city into a zips table keyed by zip, and keep only zip with the customer", correct: true, feedback: "Correct — one table per dependency, joined on the key; the fact is stored once." },
          { text: "Delete the city column entirely", correct: false, feedback: "Losing the fact is not normalization — it still belongs somewhere, exactly once." },
          { text: "Add city to the primary key", correct: false, feedback: "The key already identifies the customer; the problem is a non-key fact hanging off another non-key fact." },
          { text: "Store all cities for a zip in an array next to the customer", correct: false, feedback: "That smuggles the list back in — 1NF's rule applies to arrays-as-lists too." },
        ],
        explanation: "3NF removes transitive dependencies: customer_id → zip → city. The fix is a table per dependency, joined on the key — keys link everything.",
      },
    ],
  },
];
