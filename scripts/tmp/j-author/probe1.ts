/** Part J authoring probe — final pre-flight for exact block outputs.
 *  Uses SHARED engines (one PGlite, schema reset between sections) to avoid
 *  the multi-instance OOM crash seen in probe-j5.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
await db.exec("SELECT 1");
const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";
async function load(ds: string) {
  await db.exec(RESET);
  await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
}
function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}
async function run(label: string, sql: string) {
  console.log(`\n=== ${label} ===`);
  try {
    const res = await db.exec(sql);
    const last = res[res.length - 1];
    if (!last) return console.log("(no result)");
    const cols: string[] = last.fields.map((f: any) => f.name);
    console.log("command:", last.command, "cols:", JSON.stringify(cols));
    for (const r of last.rows) console.log(JSON.stringify(cols.map((c: any) => cell(r[c]))));
    if (!last.rows.length) console.log("(no rows)");
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

/* ---------- A. j-02 aborted transaction messages (banking) ---------- */
await load("banking");
await run("A1 before", `SELECT account_id, balance FROM accounts WHERE account_id IN (1, 2) ORDER BY account_id;`);
await run("A2 rollback demo", `
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id IN (1, 2) ORDER BY account_id;`);
await run("A3 commit demo", `
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;
COMMIT;
SELECT account_id, balance FROM accounts WHERE account_id IN (1, 2) ORDER BY account_id;`);
await run("A4 see own writes (tx left open)", `
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE account_id = 1;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
await run("A5 rollback the open one", `
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
await run("A6 mid-tx failure [expect error]", `
BEGIN;
UPDATE accounts SET balance = balance - 250 WHERE account_id = 1;
INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description)
VALUES (201, 1, 'withdrawal', -250.00, 10189.50, TIMESTAMP '2026-11-14 10:00:00', 'online', 'Buggy import');`);
await run("A7 SELECT in aborted tx [expect error]", `
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
await run("A8 rollback recovery", `
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
await run("A9 autocommit", `
UPDATE accounts SET balance = balance + 100 WHERE account_id = 31;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 31;`);
await run("A10 transfer ledger for j-a1 (fresh values check)", `
BEGIN;
UPDATE accounts SET balance = balance - 1000.00 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 1000.00 WHERE account_id = 2;
COMMIT;
SELECT account_id, balance FROM accounts WHERE account_id IN (1, 2) ORDER BY account_id;`);

/* ---------- B. j-05 upsert / merge (scratch) ---------- */
await db.exec(RESET);
await run("B1 build prices", `
CREATE TABLE prices (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0),
  updated    DATE NOT NULL
);
INSERT INTO prices (product_id, price, updated) VALUES
  (1, 1299.00, DATE '2026-01-10'),
  (2, 2199.00, DATE '2026-01-10'),
  (3,  899.00, DATE '2026-01-10');
SELECT product_id, price FROM prices ORDER BY product_id;`);
await run("B2 do nothing", `
INSERT INTO prices (product_id, price, updated)
VALUES (1, 1199.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING;
SELECT product_id, price FROM prices ORDER BY product_id;`);
await run("B3 do update", `
INSERT INTO prices (product_id, price, updated)
VALUES (1, 1199.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated;
SELECT product_id, price, updated FROM prices ORDER BY product_id;`);
await run("B4 returning receipts", `
INSERT INTO prices (product_id, price, updated)
VALUES (2, 2099.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated
RETURNING product_id, price;
INSERT INTO prices (product_id, price, updated)
VALUES (2, 2099.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING
RETURNING product_id, price;`);
await run("B5 conflict target error [expect error]", `
CREATE TABLE stock_notes (note_id INT PRIMARY KEY, sku TEXT, qty INT);
INSERT INTO stock_notes VALUES (1, 'A-1', 10), (2, 'B-2', 20);
INSERT INTO stock_notes (note_id, sku, qty) VALUES (3, 'A-1', 30)
ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty;`);
await run("B6 merge", `
CREATE TABLE price_updates (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0)
);
INSERT INTO price_updates (product_id, price) VALUES
  (1, 1099.00),
  (3,  849.00),
  (4,  399.00);
MERGE INTO prices AS t
USING price_updates AS s
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET price = s.price, updated = DATE '2026-11-14'
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated)
  VALUES (s.product_id, s.price, DATE '2026-11-14');
SELECT product_id, price, updated FROM prices ORDER BY product_id;`);
await run("B7 merge not matched by source (PG17+)", `
MERGE INTO prices AS t
USING price_updates AS s
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET price = s.price
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated) VALUES (s.product_id, s.price, t.updated)
WHEN NOT MATCHED BY SOURCE THEN DELETE;
SELECT product_id, price FROM prices ORDER BY product_id;`);
await run("B8 conditional upsert (lab candidate)", `
INSERT INTO prices (product_id, price, updated)
VALUES (3, 849.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated
  WHERE prices.price <> EXCLUDED.price
RETURNING product_id, price;
INSERT INTO prices (product_id, price, updated)
VALUES (3, 849.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated
  WHERE prices.price <> EXCLUDED.price
RETURNING product_id, price;`);

/* ---------- C. j-06 set ops + jsonb/arrays (ecommerce) ---------- */
await load("ecommerce");
await run("C1 union vs union all counts", `
SELECT count(*) AS distinct_customers FROM (
  SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
  UNION
  SELECT customer_id FROM reviews WHERE created_at >= DATE '2026-01-01'
) AS u;
SELECT count(*) AS all_rows FROM (
  SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
  UNION ALL
  SELECT customer_id FROM reviews WHERE created_at >= DATE '2026-01-01'
) AS u;`);
await run("C2 intersect returning customers", `
SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
ORDER BY customer_id;`);
await run("C3 except lapsed customers", `
SELECT c.first_name || ' ' || c.last_name AS customer
FROM (SELECT customer_id FROM orders
      WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'
      EXCEPT
      SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01') AS s
JOIN customers c ON c.customer_id = s.customer_id
ORDER BY customer_id;`);
await run("C4 gear build + arrows", `
DROP TABLE IF EXISTS gear CASCADE;
CREATE TABLE gear (
  gear_id  INT PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  specs    JSONB NOT NULL,
  tags     TEXT[] NOT NULL
);
INSERT INTO gear VALUES
 (1, 'TerraLight 30 Pack',  'packs',   '{"weight_g": 890, "color": "orange", "waterproof": true, "materials": {"body": "ripstop", "frame": "alloy"}}', ARRAY['ultralight','rain']),
 (2, 'NimbusShell Jacket',  'apparel', '{"weight_g": 320, "color": "blue", "waterproof": true, "materials": {"body": "nylon"}}', ARRAY['rain','packable']),
 (3, 'BaseCamp Stove',      'camp',    '{"weight_g": 1200, "color": "silver", "fuel": "gas", "materials": {"body": "steel"}}', ARRAY['car-camping']);
SELECT name, specs -> 'materials' AS materials_jsonb, specs ->> 'materials' AS materials_text
FROM gear
ORDER BY gear_id;`);
await run("C5 containment + build_object", `
SELECT name FROM gear WHERE specs @> '{"waterproof": true}'::jsonb ORDER BY gear_id;
SELECT jsonb_build_object('item', name, 'weight_g', specs -> 'weight_g', 'tags', to_jsonb(tags)) AS listing
FROM gear
ORDER BY gear_id;`);
await run("C6 arrays any + agg + unnest", `
SELECT name, tags FROM gear WHERE 'rain' = ANY (tags) ORDER BY gear_id;
SELECT array_agg(name ORDER BY gear_id) AS rain_gear FROM gear WHERE 'rain' = ANY (tags);
SELECT tag, count(*) AS items
FROM (SELECT unnest(tags) AS tag FROM gear) AS t
GROUP BY tag
ORDER BY tag;`);

/* ---------- D. j-03 normalization (scratch) ---------- */
await db.exec(RESET);
await run("D1 flat orders", `
CREATE TABLE flat_orders (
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
SELECT * FROM flat_orders ORDER BY order_id;`);
await run("D2 update anomaly (2NF)", `
CREATE TABLE order_lines (
  order_id     INT NOT NULL,
  product_id   INT NOT NULL,
  product_name TEXT NOT NULL,
  quantity     INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_lines VALUES
  (101, 1, 'AeroBook 14 Laptop', 1),
  (102, 6, 'SoundCore ANC Headphones', 1),
  (103, 6, 'SoundCore ANC Headphones', 1),
  (104, 20, 'TabSlate 11 Tablet', 1);
UPDATE order_lines SET product_name = 'SoundCore ANC Headphones (2026)'
WHERE order_id = 102 AND product_id = 6;
SELECT product_id, product_name FROM order_lines WHERE product_id = 6 ORDER BY order_id;`);
await run("D3 2NF fix", `
CREATE TABLE catalog_products (
  product_id INT PRIMARY KEY,
  name       TEXT NOT NULL
);
INSERT INTO catalog_products VALUES (1, 'AeroBook 14 Laptop'), (6, 'SoundCore ANC Headphones'), (20, 'TabSlate 11 Tablet');
CREATE TABLE order_items_norm (
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_items_norm VALUES (101, 1, 1), (102, 6, 1), (103, 6, 1), (104, 20, 1);
UPDATE catalog_products SET name = 'SoundCore ANC Headphones (2026)' WHERE product_id = 6;
SELECT oi.order_id, cp.name, oi.quantity
FROM order_items_norm oi
JOIN catalog_products cp ON cp.product_id = oi.product_id
ORDER BY oi.order_id;`);
await run("D4 3nf transitive", `
CREATE TABLE customers_denorm (
  customer_id INT PRIMARY KEY,
  name        TEXT NOT NULL,
  zip         TEXT NOT NULL,
  city        TEXT NOT NULL
);
INSERT INTO customers_denorm VALUES
  (1, 'Amelia Watson', '97205', 'Portland'),
  (2, 'Marcus Chen',   '98101', 'Seattle'),
  (3, 'Priya Sharma',  '78701', 'Austin'),
  (4, 'Hannah Kowalski', '97205', 'Portland');
SELECT * FROM customers_denorm ORDER BY customer_id;`);
await run("D5 3nf fix", `
CREATE TABLE zips (zip TEXT PRIMARY KEY, city TEXT NOT NULL);
INSERT INTO zips VALUES ('97205', 'Portland'), ('98101', 'Seattle'), ('78701', 'Austin');
CREATE TABLE customers_norm (
  customer_id INT PRIMARY KEY,
  name        TEXT NOT NULL,
  zip         TEXT NOT NULL REFERENCES zips(zip)
);
INSERT INTO customers_norm VALUES (1, 'Amelia Watson', '97205'), (2, 'Marcus Chen', '98101'),
                                  (3, 'Priya Sharma', '78701'), (4, 'Hannah Kowalski', '97205');
SELECT c.customer_id, c.name, c.zip, z.city
FROM customers_norm c
JOIN zips z ON z.zip = c.zip
ORDER BY c.customer_id;`);

/* ---------- E. j-01 remaining plan checks (scratch) ---------- */
await db.exec(RESET);
await db.exec(`CREATE TABLE big_transactions (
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
ANALYZE big_transactions;`);
await run("E1 estimate miss on LIKE", `
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT count(*) FROM big_transactions WHERE description LIKE '%0042%';`);
await run("E2 actual rows on equality", `
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT count(*) FROM big_transactions WHERE account_id = 7;`);
await run("E3 select star width", `EXPLAIN SELECT * FROM big_transactions WHERE account_id = 7;`);
await run("E4 full EXPLAIN ANALYZE transcript (display only)", `
EXPLAIN ANALYZE SELECT count(*) FROM big_transactions WHERE account_id = 7;`);

/* ---------- F. exercise re-checks (j-a3 merge on fresh banking) ---------- */
await load("banking");
await run("F1 j-a3 full merge", `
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
ORDER BY customer_id;`);

console.log("\nprobe done");
