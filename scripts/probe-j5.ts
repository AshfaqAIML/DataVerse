/** Probe 5: exercise solution pre-flight (multi-statement, per-statement exec). */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}
function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let buf = "";
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const ch = sql[i];
    const two = sql.substr(i, 2);
    if (two === "--") { while (i < n && sql[i] !== "\n") buf += sql[i++]; continue; }
    if (ch === "'" || ch === '"') {
      const quote = ch; buf += ch; i++;
      while (i < n) { buf += sql[i]; if (sql[i] === quote) { if (quote === "'" && sql[i + 1] === "'") { buf += sql[i + 1]; i += 2; continue; } i++; break; } i++; }
      continue;
    }
    if (ch === ";") { const t = buf.trim(); if (t.length) out.push(t); buf = ""; i++; continue; }
    buf += ch; i++;
  }
  const tail = buf.trim();
  if (tail.length) out.push(tail);
  return out;
}
async function execLast(db: PGlite, sql: string) {
  let last: any = null;
  for (const stmt of splitStatements(sql)) {
    const results = await db.exec(stmt);
    for (const r of results) last = r;
  }
  const cols: string[] = last ? last.fields.map((f: any) => f.name) : [];
  return { command: last?.command, cols, rows: last ? last.rows.map((r: any) => cols.map((c: string) => cell(r[c]))) : [] };
}
async function fresh(ds: string) {
  const db = new PGlite();
  await db.exec("SELECT 1");
  await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
  return db;
}
async function show(label: string, ds: string, sql: string) {
  console.log(`\n=== ${label} (${ds}) ===`);
  try {
    const db = await fresh(ds);
    const r = await execLast(db, sql);
    console.log("command:", r.command, "cols:", JSON.stringify(r.cols));
    for (const row of r.rows) console.log(JSON.stringify(row));
    if (!r.rows.length) console.log("(no rows)");
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

await show("j-a2 tag matrix", "ecommerce", `
CREATE TABLE product_tags (
  product_id INT PRIMARY KEY REFERENCES products(product_id),
  tags       TEXT[] NOT NULL
);

INSERT INTO product_tags (product_id, tags) VALUES
  (1,  ARRAY['laptop', 'work']),
  (2,  ARRAY['laptop', 'creator', 'work']),
  (20, ARRAY['tablet', 'creator']),
  (21, ARRAY['tablet', 'reading']);

SELECT tag,
       count(*) AS products,
       array_agg(product_id ORDER BY product_id) AS product_ids
FROM product_tags, unnest(tags) AS tag
GROUP BY tag
ORDER BY tag;`);

await show("j-i4 jsonb specs", "ecommerce", `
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
ORDER BY p.product_id;`);

await show("j-b3 upsert staging", "ecommerce", `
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
RETURNING product_id, stock;`);

await show("j-i2 hr roster", "hr", `
SELECT d.name AS department,
       array_agg(e.email ORDER BY e.email) AS emails
FROM departments d
JOIN employees e ON e.dept_id = d.dept_id
WHERE e.terminated IS NULL
GROUP BY d.dept_id, d.name
ORDER BY d.name;`);

await show("j-a4 newcomers", "university", `
SELECT s.student_id, s.first_name, s.last_name
FROM (SELECT student_id FROM enrollments WHERE term = '2026F'
      EXCEPT
      SELECT student_id FROM enrollments WHERE term <> '2026F') AS newcomers
JOIN students s ON s.student_id = newcomers.student_id
ORDER BY s.student_id;`);

await show("j-a1 transfer + ledger", "banking", `
BEGIN;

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
ORDER BY txn_id;`);

await show("j-a3 full merge", "banking", `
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

await show("j-i3 merge risk", "banking", `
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
ORDER BY customer_id;`);

await show("j-b4 rollback drill", "hospital", `
BEGIN;

DELETE FROM lab_results;

ROLLBACK;

SELECT count(*) AS lab_results FROM lab_results;`);

await show("j-b2 union", "ecommerce", `
SELECT customer_id
FROM order_items oi
JOIN orders o ON o.order_id = oi.order_id
WHERE oi.product_id = 6
UNION
SELECT customer_id
FROM reviews
WHERE product_id = 6
ORDER BY customer_id;`);

await show("j-i1 except", "ecommerce", `
SELECT p.product_id, p.name
FROM (SELECT product_id FROM products
      EXCEPT
      SELECT product_id FROM order_items) AS never_ordered
JOIN products p ON p.product_id = never_ordered.product_id
ORDER BY p.product_id;`);

await show("j-b1 transfer", "banking", `
BEGIN;

UPDATE accounts SET balance = balance - 250.00 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 250.00 WHERE account_id = 2;

COMMIT;

SELECT account_id, account_type, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;`);
