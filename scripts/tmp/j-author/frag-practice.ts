/**
 * Part J (capstone) — EXERCISES, ASSESSMENT and MINI PROJECT.
 *
 * Exercises j-b1, j-b3, j-b4, j-i1, j-i3, j-i4, j-a1, j-a3, j-a4 use the
 * probe-j5.ts / probe-j5b.ts solutions verbatim (plus DROP TABLE IF EXISTS
 * guards so re-runs stay clean); j-b2, j-i2 and j-a2 were pre-flighted in
 * scripts/tmp/j-author/probe-j6.ts. `expected` is left empty on purpose —
 * the expected-output tool fills it by executing each solution.
 */
import type { SqlExercise, QuizQuestion, MiniProject } from "@/lib/sqlcourse/types";

export const EXERCISES: SqlExercise[] = [
  {
    id: "j-b1",
    tier: "beginner",
    mode: "sql",
    title: "Move money safely",
    prompt:
      "A Meridian Trust customer asks you to move 250.00 from their checking account (account_id 1) to their savings account (account_id 2) — two UPDATEs that must land together or not at all. Wrap the pair in a transaction: BEGIN, subtract 250.00 from account 1's balance, add 250.00 to account 2's balance, then COMMIT. Finally confirm the result with account_id, account_type and balance for accounts 1 and 2, ordered by account_id. Expected columns: account_id, account_type, balance.",
    dataset: "banking",
    sampleTables: ["accounts"],
    hint: "BEGIN ... COMMIT fence the two UPDATEs; the confirming SELECT lives after the COMMIT, outside the transaction.",
    starter: `BEGIN;

-- TODO: subtract 250.00 from account 1's balance
-- TODO: add 250.00 to account 2's balance

COMMIT;

-- TODO: account_id, account_type, balance for accounts 1 and 2,
--       ordered by account_id
`,
    solution: `BEGIN;

UPDATE accounts SET balance = balance - 250.00 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 250.00 WHERE account_id = 2;

COMMIT;

SELECT account_id, account_type, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "Step by step: BEGIN opens the transaction, the first UPDATE drops account 1's checking balance to 10689.50, the second lifts account 2's savings to 29150.00, and COMMIT makes both permanent at the same instant. Had anything failed in between, a ROLLBACK would have restored both balances — no half-completed transfer can ever be visible. The final SELECT is deliberately outside the transaction: it reads the committed state and shows the two updated rows in account_id order.",
    concepts: ["transactions", "BEGIN/COMMIT", "atomicity", "UPDATE"],
  },
  {
    id: "j-b2",
    tier: "beginner",
    mode: "sql",
    title: "Fix the repeated discount",
    prompt:
      "ShopSphere's merchandising sheet j_promo_flat stores one row per product, but the promo discount depends only on the category — the same category_discount repeats on every product in a category, so updating one row leaves its siblings stale (a classic update anomaly). Keep the starter's flat-table build in your submission — it must run on a fresh copy of the database — and add the normalization fix: create j_category_discounts (category TEXT PRIMARY KEY, category_discount NUMERIC(4,2) NOT NULL), load it from j_promo_flat with a SELECT DISTINCT splitting query, then return category and category_discount ordered by category. Expected columns: category, category_discount.",
    dataset: "ecommerce",
    sampleTables: ["j_promo_flat", "j_category_discounts"],
    hint: "SELECT DISTINCT category, category_discount FROM j_promo_flat hands you exactly the lookup rows; the PRIMARY KEY on category enforces one row per category from now on.",
    starter: `DROP TABLE IF EXISTS j_promo_flat CASCADE;
-- drop the fix table too, so re-runs stay clean
-- DROP TABLE IF EXISTS j_category_discounts CASCADE;

CREATE TABLE j_promo_flat (
  product_id        INT PRIMARY KEY,
  product_name      TEXT NOT NULL,
  category          TEXT NOT NULL,
  category_discount NUMERIC(4,2) NOT NULL
);

INSERT INTO j_promo_flat (product_id, product_name, category, category_discount) VALUES
  (1,  'Aurora 14 Laptop',     'laptops',   0.05),
  (2,  'Aurora 16 Pro Laptop', 'laptops',   0.05),
  (6,  'PulseBuds Earbuds',    'audio',     0.10),
  (11, 'Halo Smartwatch',      'wearables', 0.12),
  (12, 'Halo Watch Strap',     'wearables', 0.12);

-- See the anomaly: the discount repeats for every product in a category
SELECT * FROM j_promo_flat ORDER BY product_id;

-- TODO: create j_category_discounts (category TEXT PRIMARY KEY,
--       category_discount NUMERIC(4,2) NOT NULL)
-- TODO: load it with SELECT DISTINCT ... FROM j_promo_flat
-- TODO: return category, category_discount ordered by category
`,
    solution: `DROP TABLE IF EXISTS j_promo_flat, j_category_discounts CASCADE;

CREATE TABLE j_promo_flat (
  product_id        INT PRIMARY KEY,
  product_name      TEXT NOT NULL,
  category          TEXT NOT NULL,
  category_discount NUMERIC(4,2) NOT NULL
);

INSERT INTO j_promo_flat (product_id, product_name, category, category_discount) VALUES
  (1,  'Aurora 14 Laptop',     'laptops',   0.05),
  (2,  'Aurora 16 Pro Laptop', 'laptops',   0.05),
  (6,  'PulseBuds Earbuds',    'audio',     0.10),
  (11, 'Halo Smartwatch',      'wearables', 0.12),
  (12, 'Halo Watch Strap',     'wearables', 0.12);

CREATE TABLE j_category_discounts (
  category          TEXT PRIMARY KEY,
  category_discount NUMERIC(4,2) NOT NULL
);

INSERT INTO j_category_discounts (category, category_discount)
SELECT DISTINCT category, category_discount
FROM j_promo_flat;

SELECT category, category_discount
FROM j_category_discounts
ORDER BY category;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The flat table violates 3NF: product_id determines category, and category determines category_discount, so the discount reaches the table only through a transitive dependency — which is why it repeats and goes stale. The fix gives that dependency its own home: j_category_discounts with category as PRIMARY KEY (one row per category, enforced), loaded by SELECT DISTINCT so each category/discount pair is extracted exactly once. The final SELECT shows the three surviving lookup rows; from now on a repricing touches one row, not five.",
    concepts: ["normalization", "3NF", "update anomaly", "lookup tables"],
  },
  {
    id: "j-b3",
    tier: "beginner",
    mode: "sql",
    title: "Sync the stock feed",
    prompt:
      "ShopSphere's warehouse sends a nightly stock feed that must land in the scratch table stock_sync: brand-new products get their first row, products already present get their stock overwritten — one statement, no pre-checking which is which. Build stock_sync (product_id INT PRIMARY KEY, stock INT NOT NULL), seed it from the first three products in products (their current stock), then apply the feed as a single INSERT of rows (1, 20) and (4, 5) with ON CONFLICT (product_id) DO UPDATE SET stock = EXCLUDED.stock, returning the receipt. Your submission must run on a fresh copy of the database, so include the build and seed statements. Expected columns: product_id, stock.",
    dataset: "ecommerce",
    sampleTables: ["stock_sync", "products"],
    hint: "One INSERT ... VALUES ... ON CONFLICT (product_id) DO UPDATE SET stock = EXCLUDED.stock RETURNING product_id, stock — EXCLUDED is the row you just tried to insert.",
    starter: `DROP TABLE IF EXISTS stock_sync;

CREATE TABLE stock_sync (
  product_id INT PRIMARY KEY,
  stock      INT NOT NULL
);

-- Seed: current stock for the first three products
INSERT INTO stock_sync (product_id, stock)
SELECT product_id, stock
FROM products
WHERE product_id <= 3;

-- TODO: upsert the feed rows (1, 20) and (4, 5)
--       ON CONFLICT (product_id) DO UPDATE SET stock = EXCLUDED.stock
--       RETURNING product_id, stock
`,
    solution: `DROP TABLE IF EXISTS stock_sync;

CREATE TABLE stock_sync (
  product_id INT PRIMARY KEY,
  stock      INT NOT NULL
);

INSERT INTO stock_sync (product_id, stock)
SELECT product_id, stock
FROM products
WHERE product_id <= 3;

INSERT INTO stock_sync (product_id, stock)
VALUES (1, 20), (4, 5)
ON CONFLICT (product_id) DO UPDATE SET stock = EXCLUDED.stock
RETURNING product_id, stock;`,
    expected: { columns: [], rows: [] },
    explanation:
      "The PRIMARY KEY on product_id is what ON CONFLICT needs: when the feed row (1, 20) collides with the seeded product 1, the DO UPDATE branch fires and overwrites stock with EXCLUDED.stock — EXCLUDED being the row the INSERT proposed, not the one already stored. Product 4 has no row yet, so it takes the plain INSERT path. RETURNING prints one receipt row per affected product, both touched by the same single statement — that is the upsert flow nightly feeds are built on.",
    concepts: ["upsert", "ON CONFLICT", "EXCLUDED", "RETURNING"],
  },
  {
    id: "j-b4",
    tier: "beginner",
    mode: "sql",
    title: "The rollback drill",
    prompt:
      "A tired on-call analyst 'cleans up' the lab system by deleting every row from lab_results — then panics before anyone notices. Rebuild the incident to show why the panic is optional: open a transaction with BEGIN, DELETE all rows from lab_results, issue ROLLBACK instead of COMMIT, and then verify the table survived by counting its rows. Report the count in a single column named lab_results. Expected columns: lab_results.",
    dataset: "hospital",
    sampleTables: ["lab_results"],
    hint: "BEGIN ... ROLLBACK is the undo fence: the DELETE really executes (its row count is even reported), but ROLLBACK discards every change the transaction made, so the follow-up SELECT sees the table untouched.",
    starter: `BEGIN;

-- TODO: delete every row from lab_results

ROLLBACK;

-- TODO: count the surviving rows as lab_results
`,
    solution: `BEGIN;

DELETE FROM lab_results;

ROLLBACK;

SELECT count(*) AS lab_results FROM lab_results;`,
    expected: { columns: [], rows: [] },
    explanation:
      "The DELETE runs inside the transaction and PostgreSQL reports how many rows it removed — but none of it is permanent yet. ROLLBACK aborts the transaction, and the write-ahead log is replayed backward: every deleted row comes back exactly as it was, indexes and all. The final count proves it: lab_results still holds its full original row count, the same number you would have seen without the incident. Compare with j-b1, where COMMIT was the point — the same fencing, opposite exit.",
    concepts: ["transactions", "ROLLBACK", "atomicity", "undo"],
  },
  {
    id: "j-i1",
    tier: "intermediate",
    mode: "sql",
    title: "Products nobody ordered",
    prompt:
      "ShopSphere's catalog team is pruning the warehouse and needs the cleanup list: products that exist in the products table but have never appeared on a single order line in order_items. Build the set difference with EXCEPT — product ids in products EXCEPT product ids in order_items — then join the survivors back to products for the readable name. Return product_id and name ordered by product_id. Expected columns: product_id, name.",
    dataset: "ecommerce",
    sampleTables: ["products", "order_items"],
    hint: "EXCEPT keeps what the left side has that the right side lacks; one column is enough for the set operation, and you join products afterwards for the name.",
    starter: `SELECT product_id
FROM products
-- TODO: EXCEPT the product_ids that appear in order_items
-- TODO: join the survivor set back to products for the name
-- TODO: product_id, name ordered by product_id
`,
    solution: `SELECT p.product_id, p.name
FROM (SELECT product_id FROM products
      EXCEPT
      SELECT product_id FROM order_items) AS never_ordered
JOIN products p ON p.product_id = never_ordered.product_id
ORDER BY p.product_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The inner subquery is pure set logic: every product_id from products, minus every product_id that order_items has ever referenced — what survives has never been purchased. EXCEPT also de-duplicates, so a product ordered a hundred times cancels out with a single match. Only then do we join the surviving ids back to products to fetch the name; doing the set operation first keeps the join small. The result is the pruning list, two slow movers that no order has ever touched, in product_id order.",
    concepts: ["EXCEPT", "set operations", "anti-patterns", "subqueries"],
  },
  {
    id: "j-i2",
    tier: "intermediate",
    mode: "sql",
    title: "Watch the planner change its mind",
    prompt:
      "Trailhead's fulfillment analytics team wants proof, not theory, that an index changes the plan. Build the scratch table j_scans with CREATE TABLE AS SELECT from generate_series(1, 20000): scan_id as g and lane as 'lane-' || ((g % 12) + 1). Run ANALYZE so the planner has statistics, then EXPLAIN (COSTS OFF) the lookup SELECT * FROM j_scans WHERE scan_id = 4242 to see the Seq Scan. Add a PRIMARY KEY on scan_id, and EXPLAIN the exact same lookup again — the final plan is your answer. Include every setup statement in your submission (it must run on a fresh database). Expected columns: QUERY PLAN — the plan of the LAST EXPLAIN.",
    dataset: "retail",
    sampleTables: ["j_scans"],
    hint: "EXPLAIN (COSTS OFF) keeps the plan down to its node names and conditions; ALTER TABLE j_scans ADD PRIMARY KEY (scan_id) builds the unique b-tree index for you.",
    starter: `DROP TABLE IF EXISTS j_scans CASCADE;

CREATE TABLE j_scans AS
SELECT g AS scan_id,
       'lane-' || ((g % 12) + 1) AS lane
FROM generate_series(1, 20000) AS g;

ANALYZE j_scans;

-- Before the index: the only way in is to read every block
EXPLAIN (COSTS OFF) SELECT * FROM j_scans WHERE scan_id = 4242;

-- TODO: add a PRIMARY KEY on scan_id
-- TODO: EXPLAIN (COSTS OFF) the same lookup again -- that plan is the answer
`,
    solution: `DROP TABLE IF EXISTS j_scans CASCADE;

CREATE TABLE j_scans AS
SELECT g AS scan_id,
       'lane-' || ((g % 12) + 1) AS lane
FROM generate_series(1, 20000) AS g;

ANALYZE j_scans;

EXPLAIN (COSTS OFF) SELECT * FROM j_scans WHERE scan_id = 4242;

ALTER TABLE j_scans ADD PRIMARY KEY (scan_id);

EXPLAIN (COSTS OFF) SELECT * FROM j_scans WHERE scan_id = 4242;`,
    expected: { columns: [], rows: [] },
    explanation:
      "Reading it step by step: the first EXPLAIN (whose output is discarded — only the last statement's plan counts) shows a Seq Scan, because without an index the planner's only path to scan_id 4242 is reading all 20000 rows. ALTER TABLE ... ADD PRIMARY KEY quietly builds a unique b-tree on scan_id. The final EXPLAIN shows the new plan: an Index Scan using j_scans_pkey with the Index Cond (scan_id = 4242) — the planner descends the tree to the one matching row instead of sweeping the table. Note EXPLAIN never runs the lookup; it only prices the possible routes.",
    concepts: ["EXPLAIN", "Seq Scan", "Index Scan", "primary key index"],
  },
  {
    id: "j-i3",
    tier: "intermediate",
    mode: "sql",
    title: "Apply the risk batch",
    prompt:
      "Meridian Trust's compliance team sends a nightly risk-rating batch that must be applied to EXISTING customers only — a feed id that matches nothing means the batch is wrong and must never invent a customer. Build the scratch feed table risk_updates (customer_id INT PRIMARY KEY, risk_rating TEXT NOT NULL), load rows (3, 'low'), (5, 'medium') and (14, 'medium'), then MERGE the feed INTO customers matching on customer_id: WHEN MATCHED, copy the new risk_rating. Finish with customer_id, first_name, last_name and risk_rating for those three customers, ordered by customer_id. Your submission must run on a fresh database — include the feed build. Expected columns: customer_id, first_name, last_name, risk_rating.",
    dataset: "banking",
    sampleTables: ["risk_updates", "customers"],
    hint: "MERGE INTO customers t USING risk_updates s ON t.customer_id = s.customer_id WHEN MATCHED THEN UPDATE SET risk_rating = s.risk_rating — with no WHEN NOT MATCHED clause, unmatched feed rows simply do nothing.",
    starter: `DROP TABLE IF EXISTS risk_updates;

CREATE TABLE risk_updates (
  customer_id INT PRIMARY KEY,
  risk_rating TEXT NOT NULL
);

INSERT INTO risk_updates (customer_id, risk_rating) VALUES
  (3, 'low'),
  (5, 'medium'),
  (14, 'medium');

-- TODO: MERGE INTO customers, matching on customer_id,
--       WHEN MATCHED THEN UPDATE SET risk_rating = s.risk_rating

-- TODO: customer_id, first_name, last_name, risk_rating for the
--       three customers, ordered by customer_id
`,
    solution: `DROP TABLE IF EXISTS risk_updates;

CREATE TABLE risk_updates (
  customer_id INT PRIMARY KEY,
  risk_rating TEXT NOT NULL
);

INSERT INTO risk_updates (customer_id, risk_rating) VALUES
  (3, 'low'),
  (5, 'medium'),
  (14, 'medium');

MERGE INTO customers AS t
USING risk_updates AS s
ON t.customer_id = s.customer_id
WHEN MATCHED THEN
  UPDATE SET risk_rating = s.risk_rating;

SELECT customer_id, first_name, last_name, risk_rating
FROM customers
WHERE customer_id IN (3, 5, 14)
ORDER BY customer_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The feed table exists to be joined, not trusted: MERGE pairs every risk_updates row with customers ON customer_id, and only pairs that matched reach WHEN MATCHED THEN UPDATE, which copies s.risk_rating over the target's. Because the statement has no WHEN NOT MATCHED branch, a bogus feed id falls through silently instead of inserting a phantom customer — exactly the fail-safe compliance asked for. The closing SELECT reads back the three re-rated customers in id order to confirm the batch landed.",
    concepts: ["MERGE", "WHEN MATCHED", "batch updates", "feed tables"],
  },
  {
    id: "j-i4",
    tier: "intermediate",
    mode: "sql",
    title: "Read the spec sheet",
    prompt:
      "ShopSphere's engineering team stores product spec sheets as JSONB documents in the scratch table product_specs (product_id INT PRIMARY KEY REFERENCES products, specs JSONB NOT NULL). Build it with the four rows from the starter, then answer a compatibility question: which Linux products ship a usb-c port? Filter with the containment operator specs @> '{\"ports\": [\"usb-c\"]}'::jsonb AND specs ->> 'os' = 'Linux', join products for the name, and return product_id, name and os (via specs ->> 'os') ordered by product_id. Include the build statements in your submission — it must run on a fresh database. Expected columns: product_id, name, os.",
    dataset: "ecommerce",
    sampleTables: ["product_specs", "products"],
    hint: "@> asks 'does this document contain that structure?' — the whole {\"ports\": [\"usb-c\"]} shape must be inside specs; ->> pulls a key back as plain text so you can compare it with =.",
    starter: `DROP TABLE IF EXISTS product_specs;

CREATE TABLE product_specs (
  product_id INT PRIMARY KEY REFERENCES products(product_id),
  specs      JSONB NOT NULL
);

INSERT INTO product_specs (product_id, specs) VALUES
  (1,  '{"os": "Linux", "ports": ["usb-c", "hdmi"], "weight_g": 1120}'),
  (2,  '{"os": "Linux", "ports": ["usb-c", "sd"], "weight_g": 980}'),
  (6,  '{"bluetooth": true, "ports": ["usb-c"], "weight_g": 250}'),
  (20, '{"os": "Android", "ports": ["usb-c"], "weight_g": 460}');

-- TODO: which Linux products ship a usb-c port?
--       specs @> '{"ports": ["usb-c"]}'::jsonb  AND  specs ->> 'os' = 'Linux'
-- TODO: join products for the name; return product_id, name, os
`,
    solution: `DROP TABLE IF EXISTS product_specs;

CREATE TABLE product_specs (
  product_id INT PRIMARY KEY REFERENCES products(product_id),
  specs      JSONB NOT NULL
);

INSERT INTO product_specs (product_id, specs) VALUES
  (1,  '{"os": "Linux", "ports": ["usb-c", "hdmi"], "weight_g": 1120}'),
  (2,  '{"os": "Linux", "ports": ["usb-c", "sd"], "weight_g": 980}'),
  (6,  '{"bluetooth": true, "ports": ["usb-c"], "weight_g": 250}'),
  (20, '{"os": "Android", "ports": ["usb-c"], "weight_g": 460}');

SELECT p.product_id, p.name, ps.specs ->> 'os' AS os
FROM product_specs ps
JOIN products p ON p.product_id = ps.product_id
WHERE ps.specs @> '{"ports": ["usb-c"]}'::jsonb
  AND ps.specs ->> 'os' = 'Linux'
ORDER BY p.product_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "Two jsonb operators do all the work. The containment test specs @> '{\"ports\": [\"usb-c\"]}'::jsonb asks whether the document contains that exact structure — a ports array holding the element \"usb-c\" — which is true whether the array has one port or three, so it passes the laptops AND the earbuds AND the Android tablet. The AND with specs ->> 'os' = 'Linux' is the filter that bites: the earbuds have no os key at all (->> 'os' returns NULL, and NULL = 'Linux' is never true), while the tablet runs Android. The same ->> 'os' reappears in the SELECT to unwrap the os value as text for display, so the output reads 'Linux', not '\"Linux\"'.",
    concepts: ["jsonb", "containment (@>)", "->> operator", "documents"],
  },
  {
    id: "j-a1",
    tier: "advanced",
    mode: "sql",
    title: "Transfer with a paper trail",
    prompt:
      "Meridian Trust's core-banking rule: a transfer is not just two balance changes — the ledger must record it, all four writes succeeding or none at all. In one transaction move 1000.00 from account 1 to account 2 (two UPDATEs), then insert the ledger rows: txn 101 on account 1, type 'transfer_out', amount 1000.00, balance_after 9939.50, occurred_at TIMESTAMP '2026-11-14 12:00:00', channel 'online', description 'Transfer to savings'; txn 102 on account 2, type 'transfer_in', amount 1000.00, balance_after 29900.00, same timestamp and channel, description 'From checking'. COMMIT, then return txn_id, account_id, txn_type, amount, balance_after for txns 101 and 102, ordered by txn_id. Expected columns: txn_id, account_id, txn_type, amount, balance_after.",
    dataset: "banking",
    sampleTables: ["accounts", "transactions"],
    hint: "All four statements — two UPDATEs, two INSERTs — share one BEGIN ... COMMIT. If any of them fails, the transaction aborts and no balance moves without its ledger row.",
    starter: `BEGIN;

-- TODO: 1000.00 out of account 1, 1000.00 into account 2

-- TODO: ledger row 101: account 1, 'transfer_out', 1000.00,
--       balance_after 9939.50, TIMESTAMP '2026-11-14 12:00:00',
--       channel 'online', description 'Transfer to savings'
-- TODO: ledger row 102: account 2, 'transfer_in', 1000.00,
--       balance_after 29900.00, same timestamp/channel, 'From checking'

COMMIT;

-- TODO: txn_id, account_id, txn_type, amount, balance_after
--       for txns 101 and 102, ordered by txn_id
`,
    solution: `BEGIN;

UPDATE accounts SET balance = balance - 1000.00 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 1000.00 WHERE account_id = 2;

INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description)
VALUES (101, 1, 'transfer_out', 1000.00, 9939.50, TIMESTAMP '2026-11-14 12:00:00', 'online', 'Transfer to savings');

INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description)
VALUES (102, 2, 'transfer_in', 1000.00, 29900.00, TIMESTAMP '2026-11-14 12:00:00', 'online', 'From checking');

COMMIT;

SELECT txn_id, account_id, txn_type, amount, balance_after
FROM transactions
WHERE txn_id IN (101, 102)
ORDER BY txn_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "Four writes, one decision point. The two UPDATEs move the money (account 1 down to 9939.50, account 2 up to 29900.00); the two INSERTs write the matching ledger rows with the balance_after each account shows after its leg of the transfer. Because all four sit between BEGIN and COMMIT, they are one atomic unit — a crash or an error after any statement rolls the whole set back, so the ledger can never disagree with the balances. The final SELECT reads back the two ledger rows in txn_id order: the paper trail a core-banking auditor expects.",
    concepts: ["transactions", "COMMIT", "ledger writes", "multi-statement SQL"],
  },
  {
    id: "j-a2",
    tier: "advanced",
    mode: "sql",
    title: "Each branch's two strongest accounts",
    prompt:
      "Meridian Trust's branch managers want their per-branch snapshot: the two strongest OPEN (is_active) accounts at each branch, strongest first — a classic top-N-per-group. Rank the active accounts within each branch with row_number() OVER (PARTITION BY the branch name ORDER BY balance DESC, account_id) — the account_id tie-breaker keeps the ranking deterministic — keep positions 1 and 2, and return branch, position, account_id, account_type and balance, ordered by branch then position. Expected columns: branch, position, account_id, account_type, balance.",
    dataset: "banking",
    sampleTables: ["accounts", "branches"],
    hint: "Compute row_number() inside a subquery (or CTE), then filter position <= 2 in the outer query — window results can't be referenced in the same query level's WHERE.",
    starter: `SELECT b.name AS branch,
       -- TODO: row_number() OVER (PARTITION BY b.name
       --       ORDER BY a.balance DESC, a.account_id) AS position,
       a.account_id, a.account_type, a.balance
FROM accounts a
JOIN branches b ON b.branch_id = a.branch_id
WHERE a.is_active
-- TODO: keep only positions 1 and 2 (needs a subquery)
-- TODO: order by branch, then position
`,
    solution: `SELECT branch, position, account_id, account_type, balance
FROM (
  SELECT b.name AS branch,
         row_number() OVER (PARTITION BY b.name
                            ORDER BY a.balance DESC, a.account_id) AS position,
         a.account_id, a.account_type, a.balance
  FROM accounts a
  JOIN branches b ON b.branch_id = a.branch_id
  WHERE a.is_active
) ranked
WHERE position <= 2
ORDER BY branch, position;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The window function is the engine: PARTITION BY b.name restarts the numbering at every branch, and ORDER BY balance DESC hands out position 1 to the largest balance first, with account_id as the deterministic tie-breaker. Because row_number() is computed during SELECT, it can't appear in a WHERE at the same level — so the ranking happens in the subquery and the position <= 2 cut happens outside it. Ten rows survive: five branches, two podium places each, sorted by branch name then position so every manager reads their snapshot the same way.",
    concepts: ["row_number", "top-N per group", "PARTITION BY", "window functions"],
  },
  {
    id: "j-a3",
    tier: "advanced",
    mode: "sql",
    title: "Ingest the customer feed",
    prompt:
      "A registry correction file arrives at Meridian Trust: some rows correct existing customers, others are brand-new — one statement must handle both. Build the scratch feed customer_feed (customer_id INT PRIMARY KEY, first_name, last_name, email, city, since DATE, risk_rating — all NOT NULL) and load two rows: (2, 'Diana', 'Whitmore', 'd.whitmore@meridian.example', 'Lakewood', DATE '2012-09-30', 'medium') and (30, 'Priya', 'Nair', 'p.nair@meridian.example', 'Springfield', DATE '2026-11-01', 'low'). MERGE the feed INTO customers ON customer_id: WHEN MATCHED, update only city and risk_rating; WHEN NOT MATCHED, insert the full feed row. Then return customer_id, first_name, last_name, city, risk_rating for customers 2 and 30, ordered by customer_id. Include the feed build in your submission. Expected columns: customer_id, first_name, last_name, city, risk_rating.",
    dataset: "banking",
    sampleTables: ["customer_feed", "customers"],
    hint: "MERGE carries both branches: WHEN MATCHED THEN UPDATE SET only the corrected columns (city, risk_rating); WHEN NOT MATCHED THEN INSERT the feed's values, column list and all.",
    starter: `DROP TABLE IF EXISTS customer_feed;

CREATE TABLE customer_feed (
  customer_id INT PRIMARY KEY,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  city        TEXT NOT NULL,
  since       DATE NOT NULL,
  risk_rating TEXT NOT NULL
);

INSERT INTO customer_feed (customer_id, first_name, last_name, email, city, since, risk_rating) VALUES
  (2,  'Diana', 'Whitmore', 'd.whitmore@meridian.example', 'Lakewood',    DATE '2012-09-30', 'medium'),
  (30, 'Priya', 'Nair',     'p.nair@meridian.example',      'Springfield', DATE '2026-11-01', 'low');

-- TODO: MERGE INTO customers on customer_id:
--       WHEN MATCHED  -> update city and risk_rating from the feed
--       WHEN NOT MATCHED -> insert the full feed row

-- TODO: customer_id, first_name, last_name, city, risk_rating
--       for customers 2 and 30, ordered by customer_id
`,
    solution: `DROP TABLE IF EXISTS customer_feed;

CREATE TABLE customer_feed (
  customer_id INT PRIMARY KEY,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  city        TEXT NOT NULL,
  since       DATE NOT NULL,
  risk_rating TEXT NOT NULL
);

INSERT INTO customer_feed (customer_id, first_name, last_name, email, city, since, risk_rating) VALUES
  (2,  'Diana', 'Whitmore', 'd.whitmore@meridian.example', 'Lakewood',    DATE '2012-09-30', 'medium'),
  (30, 'Priya', 'Nair',     'p.nair@meridian.example',      'Springfield', DATE '2026-11-01', 'low');

MERGE INTO customers AS t
USING customer_feed AS s
ON t.customer_id = s.customer_id
WHEN MATCHED THEN
  UPDATE SET city = s.city, risk_rating = s.risk_rating
WHEN NOT MATCHED THEN
  INSERT (customer_id, first_name, last_name, email, city, since, risk_rating)
  VALUES (s.customer_id, s.first_name, s.last_name, s.email, s.city, s.since, s.risk_rating);

SELECT customer_id, first_name, last_name, city, risk_rating
FROM customers
WHERE customer_id IN (2, 30)
ORDER BY customer_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "MERGE walks the feed once and lets the ON clause route every row: Diana (customer 2) matches an existing customer, so WHEN MATCHED fires and overwrites only city and risk_rating — her name, email and since date stay untouched. Priya (customer 30) matches nobody, so WHEN NOT MATCHED inserts the complete feed row as a brand-new customer. One statement, both behaviors, no pre-check query. The read-back shows Diana's corrected profile and Priya's first appearance side by side, in customer_id order.",
    concepts: ["MERGE", "upsert", "WHEN NOT MATCHED", "data ingestion"],
  },
  {
    id: "j-a4",
    tier: "advanced",
    mode: "sql",
    title: "True first-term newcomers",
    prompt:
      "Northgate's registrar wants the TRUE first-term students of Fall 2026: students enrolled in term '2026F' who have NEVER enrolled in any other term — newcomers, not returning students. Build the newcomer set with EXCEPT — student ids enrolled in '2026F' EXCEPT student ids enrolled in any other term (term <> '2026F') — then join students for the readable names. Return student_id, first_name and last_name ordered by student_id. Expected columns: student_id, first_name, last_name.",
    dataset: "university",
    sampleTables: ["enrollments", "students"],
    hint: "The right side of the EXCEPT is 'every term that is not 2026F' — term <> '2026F'. Anyone who survives the subtraction has 2026F as their only enrollment ever.",
    starter: `SELECT student_id
FROM enrollments
WHERE term = '2026F'
-- TODO: EXCEPT the student_ids enrolled in any other term (term <> '2026F')
-- TODO: join the newcomer set to students for first_name, last_name
-- TODO: student_id, first_name, last_name ordered by student_id
`,
    solution: `SELECT s.student_id, s.first_name, s.last_name
FROM (SELECT student_id FROM enrollments WHERE term = '2026F'
      EXCEPT
      SELECT student_id FROM enrollments WHERE term <> '2026F') AS newcomers
JOIN students s ON s.student_id = newcomers.student_id
ORDER BY s.student_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The left side of the EXCEPT is the Fall-2026 roster; the right side is everyone who has ever enrolled in any other term. Subtract, and what remains is exactly the students whose entire enrollment history is 2026F — the true newcomers. A returning student appears on both sides and cancels out no matter how many 2026F courses they take, because EXCEPT works on distinct values. The join to students only then fetches names for the short survivor list, ordered by student_id for the registrar's roster.",
    concepts: ["EXCEPT", "set difference", "new-vs-returning", "joins on sets"],
  },
];

export const ASSESSMENT: QuizQuestion[] = [
  {
    id: "j-as-1",
    prompt: "A query plan shows: Seq Scan on j_scans (cost=0.00..375.00 rows=20000 width=14). What is PostgreSQL telling you?",
    options: [
      {
        text: "It will read every row of j_scans because no cheaper path (such as a usable index) exists for this query",
        correct: true,
        feedback: "Correct — Seq Scan is the full-table read, chosen when the planner prices it below every alternative.",
      },
      {
        text: "It will scan only the 20000 rows the query returns",
        correct: false,
        feedback: "rows is the planner's estimate of what the scan emits, not a limit — a Seq Scan still visits the whole table.",
      },
      {
        text: "The query will cost 375.00 dollars to run",
        correct: false,
        feedback: "cost is a unit-less internal estimate (startup..total effort), never money.",
      },
      {
        text: "It is using an index but hiding it from you",
        correct: false,
        feedback: "Plans never hide nodes — an index would appear as Index Scan or Bitmap Heap Scan.",
      },
    ],
    explanation:
      "Reading a plan starts with the node type: Seq Scan means full-table, chosen when no index path is cheap enough. cost=0.00..375.00 is the planner's estimated effort (startup..total) and rows the estimated output — all estimates, all comparable between plans.",
  },
  {
    id: "j-as-2",
    prompt: "What is the difference between EXPLAIN and EXPLAIN ANALYZE?",
    options: [
      {
        text: "EXPLAIN ANALYZE actually executes the statement and reports real timings and row counts; EXPLAIN only predicts them",
        correct: true,
        feedback: "Correct — ANALYZE adds actual time, actual rows and loops next to every estimate.",
      },
      {
        text: "EXPLAIN ANALYZE shows the same estimates, just formatted differently",
        correct: false,
        feedback: "The extra numbers are measured, not reformatted — the statement really runs.",
      },
      {
        text: "EXPLAIN runs the query and caches the plan for later",
        correct: false,
        feedback: "EXPLAIN never executes anything — it stops at planning.",
      },
      {
        text: "EXPLAIN ANALYZE is always safe on an UPDATE because it rolls the change back",
        correct: false,
        feedback: "Dangerous assumption — ANALYZE executes the UPDATE for real and keeps its effects.",
      },
    ],
    explanation:
      "EXPLAIN shows the plan the planner intends; EXPLAIN ANALYZE runs the statement and shows what actually happened (timings, row counts, loops). That power cuts both ways: on INSERT/UPDATE/DELETE the writes really land.",
  },
  {
    id: "j-as-3",
    prompt: "Inside one transaction you have run two UPDATEs, one INSERT and one DELETE. What does a bare ROLLBACK undo?",
    options: [
      {
        text: "All four statements — everything since BEGIN vanishes as if it never ran",
        correct: true,
        feedback: "Correct — a bare ROLLBACK aborts the whole transaction, every statement in it.",
      },
      {
        text: "Only the most recent statement before the ROLLBACK",
        correct: false,
        feedback: "Undoing one statement needs ROLLBACK TO SAVEPOINT — a bare ROLLBACK is all-or-nothing.",
      },
      {
        text: "Only the INSERT and DELETE, because UPDATEs are not transactional",
        correct: false,
        feedback: "PostgreSQL is fully transactional — UPDATEs roll back like everything else (even most DDL does).",
      },
      {
        text: "Nothing yet — the changes only disappear when you also run COMMIT",
        correct: false,
        feedback: "ROLLBACK ends the transaction on the spot; there is nothing left to commit afterwards.",
      },
    ],
    explanation:
      "A transaction is one all-or-nothing unit: bare ROLLBACK discards every change made since BEGIN — two UPDATEs, an INSERT and a DELETE alike — restoring the database to the moment the transaction opened.",
  },
  {
    id: "j-as-4",
    prompt: "A transfer debits account 1 and credits account 2 inside one transaction. Which ACID guarantee ensures the bank can never end up with the debit applied and the credit missing?",
    options: [
      {
        text: "Atomicity — the transaction is all-or-nothing",
        correct: true,
        feedback: "Correct — atomicity makes the two writes one indivisible unit that lands completely or not at all.",
      },
      {
        text: "Consistency — the database must move between valid states only",
        correct: false,
        feedback: "Consistency keeps constraints true across the transaction, but the pairing of the two writes is atomicity's job.",
      },
      {
        text: "Isolation — concurrent transactions must not see half-done work",
        correct: false,
        feedback: "Isolation hides the half-done state from others; the guarantee that both writes land together is atomicity.",
      },
      {
        text: "Durability — committed work survives crashes",
        correct: false,
        feedback: "Durability protects work AFTER it commits; the debit-plus-credit pairing is settled by atomicity.",
      },
    ],
    explanation:
      "Atomicity is the all-or-nothing letter of ACID: the debit and the credit form one unit, so a failure anywhere in the transaction restores both accounts — the half-applied transfer is impossible by construction.",
  },
  {
    id: "j-as-5",
    prompt: "INSERT INTO stock_sync VALUES (4, 5) ON CONFLICT (product_id) DO UPDATE SET stock = EXCLUDED.stock — what does EXCLUDED refer to?",
    options: [
      {
        text: "The row this INSERT proposed — the new values that could not be inserted",
        correct: true,
        feedback: "Correct — EXCLUDED is the losing candidate row, exactly what you usually want to write into the update.",
      },
      {
        text: "The row already stored in stock_sync",
        correct: false,
        feedback: "That is the target row — you reach it through the table's own name, as in stock_sync.stock.",
      },
      {
        text: "The rows the conflict automatically deleted",
        correct: false,
        feedback: "Nothing is deleted — ON CONFLICT either updates the existing row or leaves it alone.",
      },
      {
        text: "A system catalog of rejected inserts",
        correct: false,
        feedback: "EXCLUDED is a virtual alias bound for this one statement, not a stored table anywhere.",
      },
    ],
    explanation:
      "EXCLUDED names the row the INSERT tried and failed to place; the conflict target's table name refers to the row that blocked it. DO UPDATE SET stock = EXCLUDED.stock is the classic 'the new value wins' sync pattern.",
  },
  {
    id: "j-as-6",
    prompt: "A nightly sync must insert new customers, update matched ones, AND delete matched customers who have left the company. Why does MERGE fit better than a single INSERT ... ON CONFLICT?",
    options: [
      {
        text: "MERGE supports WHEN MATCHED THEN DELETE (and several matched clauses with extra conditions); ON CONFLICT can only DO UPDATE or DO NOTHING",
        correct: true,
        feedback: "Correct — MERGE is the multi-action statement: update, delete and insert branches in one command.",
      },
      {
        text: "MERGE is always faster than ON CONFLICT",
        correct: false,
        feedback: "Neither is inherently faster — the difference is which actions each statement can express.",
      },
      {
        text: "ON CONFLICT cannot update existing rows at all",
        correct: false,
        feedback: "It can — DO UPDATE is the U in upsert; what it lacks is a delete branch.",
      },
      {
        text: "MERGE skips constraint checking, so bad feed rows slip in silently",
        correct: false,
        feedback: "MERGE enforces constraints exactly like any other write — skipping checks would be a bug, not a feature.",
      },
    ],
    explanation:
      "ON CONFLICT is the insert-or-update shortcut; MERGE is the SQL-standard Swiss army knife — WHEN MATCHED THEN UPDATE / DELETE (even several clauses with WHEN conditions) plus WHEN NOT MATCHED THEN INSERT. The moment a sync needs a delete branch, MERGE is the right tool.",
  },
  {
    id: "j-as-7",
    prompt: "specs -> 'ports' returns jsonb while specs ->> 'os' returns text. What is the practical difference?",
    options: [
      {
        text: "-> keeps the value as jsonb (quotes, nesting and further jsonb operators intact); ->> unwraps it to plain text with the JSON quotes stripped",
        correct: true,
        feedback: "Correct — the extra > of ->> flattens the value to text, which is why ->> 'os' = 'Linux' can compare at all.",
      },
      {
        text: "-> returns text and ->> returns jsonb",
        correct: false,
        feedback: "Exactly backwards — the double arrow ->> is the one that produces text.",
      },
      {
        text: "They are synonyms and the choice is cosmetic",
        correct: false,
        feedback: "Different return types, different rules: comparing -> 'os' = 'Linux' never matches because jsonb isn't text.",
      },
      {
        text: "->> only works on arrays, -> only on objects",
        correct: false,
        feedback: "Both arrows work on objects and arrays alike — the split is the return type, not the input kind.",
      },
    ],
    explanation:
      "Use -> when you want to keep navigating (chained arrows, containment, more jsonb); use ->> when you want a plain text value for display or comparison. Mixing them up is the classic silent-zero-rows bug.",
  },
  {
    id: "j-as-8",
    prompt: "You create a b-tree index on customers(email). Which of these WHERE clauses CANNOT use that index?",
    options: [
      {
        text: "WHERE lower(email) = 'diana@meridian.example'",
        correct: true,
        feedback: "Correct — the index is sorted by email, not by lower(email); the function hides the column from it.",
      },
      {
        text: "WHERE email = 'diana@meridian.example'",
        correct: false,
        feedback: "That is the textbook index hit: equality on the bare, indexed column.",
      },
      {
        text: "WHERE email LIKE 'd.%'",
        correct: false,
        feedback: "A left-anchored LIKE behaves like a range scan from 'd.' to 'd/', which the b-tree serves happily.",
      },
      {
        text: "WHERE email = 'a@x.example' OR email = 'b@y.example'",
        correct: false,
        feedback: "The planner can run both index probes and merge them with a BitmapOr — still index-driven.",
      },
    ],
    explanation:
      "An index can only serve expressions it was built on: wrapping the column in a function — lower(email), substring(email ...) — makes the index on email useless unless you create a matching expression index on that function.",
  },
];

export const PROJECT: MiniProject = {
  title: "The Analytics Warehouse View Layer",
  brief:
    "Meridian Trust's analysts keep pasting the same five queries into dashboards, and every copy drifts a little from the last. Your job is to stop the drift: turn the recurring questions into a maintainable reporting layer of views — one view per question, each a named, reviewed, reusable SELECT. You will build the customer totals, the account leaderboard, each branch's flagship account, a per-branch podium and the monthly ledger pulse, then prove the layer composes by reading several views in one dashboard query. This is the capstone in miniature: joins, window functions, aggregation and date bucketing, all hidden behind clean names that outlive any single dashboard.",
  requirements: [
    "v_customer_totals — one row per customer, all 20 prospects included: customer_id, customer, accounts (count), total_balance (coalesce to 0.00 for customers with no accounts)",
    "v_account_leaderboard — the ten strongest accounts: position (row_number over balance DESC, account_id), customer, account_id, account_type, balance",
    "v_branch_flagships — each branch's single strongest OPEN (is_active) account: branch, city, account_id, balance",
    "v_branch_top3 — the per-branch podium, positions 1-3 of active accounts: branch, position, account_id, account_type, balance",
    "v_monthly_pulse — one row per month of the ledger: month (date_trunc('month', occurred_at)), txns, accounts_active (count distinct), total_amount",
    "Every view is deterministic: rankings and ORDER BYs break ties with a stable key (account_id or customer_id), and no view touches now() or current_date",
    "A final dashboard SELECT that reads at least three of the views in one query — proof that the layer composes like tables",
  ],
  steps: [
    "Survey the ground first: SELECT * FROM accounts LIMIT 5, then branches, customers and transactions — note accounts.branch_id, is_active and transactions.occurred_at.",
    "Create v_customer_totals with a LEFT JOIN from customers to accounts and a GROUP BY on the customer; check that a prospect still shows 0 accounts and $0.00.",
    "Create v_account_leaderboard: row_number() OVER (ORDER BY balance DESC, account_id) in a subquery, keep position <= 10, join customers for the name.",
    "Create v_branch_flagships with the same pattern plus PARTITION BY the branch (join branches for its name and city), keeping only position = 1.",
    "Generalize into v_branch_top3 by keeping position <= 3 — build it as its own view so both snapshots coexist.",
    "Create v_monthly_pulse: GROUP BY date_trunc('month', occurred_at) with count(*), count(DISTINCT account_id) and sum(amount).",
    "Re-read every CREATE VIEW: does each ranking have a tie-breaker? Any now() or current_date? Use CREATE OR REPLACE VIEW so re-running your script is safe.",
    "Finish with the dashboard: one SELECT that combines at least three views (flagships next to their podium counts, the leaderboard next to customer totals) — the layer should read like a report, not like plumbing.",
  ],
  starter: `-- The Analytics Warehouse View Layer (Part J mini project)
-- Database: banking (Meridian Trust)   "Today": DATE '2026-11-14'
-- Use CREATE OR REPLACE VIEW throughout so re-runs stay clean.

-- 1. One row per customer, prospects keep their zero row
CREATE OR REPLACE VIEW v_customer_totals AS
SELECT cu.customer_id,
       cu.first_name || ' ' || cu.last_name AS customer,
       -- TODO accounts: count of the customer's accounts
       -- TODO total_balance: coalesce(sum(balance), 0.00)
       NULL::bigint  AS accounts,
       NULL::numeric AS total_balance
FROM customers cu
LEFT JOIN accounts a ON a.customer_id = cu.customer_id
GROUP BY cu.customer_id, cu.first_name, cu.last_name;

-- 2. The ten strongest accounts (tie-break with account_id)
CREATE OR REPLACE VIEW v_account_leaderboard AS
-- TODO: row_number() OVER (ORDER BY balance DESC, account_id) AS position
--       in a subquery; keep position <= 10; join customers for the name
SELECT NULL::int AS position, NULL::int AS customer_id, NULL::text AS customer,
       NULL::int AS account_id, NULL::text AS account_type, NULL::numeric AS balance
WHERE false;

-- 3. Each branch's flagship: position 1 per branch, active accounts only
CREATE OR REPLACE VIEW v_branch_flagships AS
-- TODO: row_number() OVER (PARTITION BY b.name
--       ORDER BY a.balance DESC, a.account_id) AS position; keep position = 1
SELECT NULL::text AS branch, NULL::text AS city,
       NULL::int AS account_id, NULL::numeric AS balance
WHERE false;

-- 4. The podium per branch: positions 1-3
CREATE OR REPLACE VIEW v_branch_top3 AS
-- TODO: same ranking as the flagship view, but keep position <= 3
SELECT NULL::text AS branch, NULL::int AS position,
       NULL::int AS account_id, NULL::text AS account_type, NULL::numeric AS balance
WHERE false;

-- 5. The monthly ledger pulse
CREATE OR REPLACE VIEW v_monthly_pulse AS
-- TODO: GROUP BY date_trunc('month', occurred_at) AS month
--       with txns, accounts_active, total_amount
SELECT NULL::date   AS month,
       NULL::bigint AS txns,
       NULL::bigint AS accounts_active,
       NULL::numeric AS total_amount
WHERE false;

-- 6. The dashboard: prove the layer composes
-- TODO: one SELECT reading at least three of the views above
`,
  concepts: ["views", "window functions", "aggregation", "date bucketing"],
  extension:
    "Build a view OF views: v_pulse_change selects from v_monthly_pulse and adds month-over-month movement with lag() — txns_last_month, total_change — so the pulse explains itself. Then wrap one v_exec_summary that joins v_branch_flagships to v_customer_totals (each flagship holder's total relationship) and check that every column a dashboard would sort on is typed, never formatted text.",
};
