/** Probe 5b: exercise pre-flight with SHARED engines per dataset (verifier-style). */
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
const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";
const engines = new Map<string, PGlite>();
async function reset(ds: string) {
  if (!engines.has(ds)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    engines.set(ds, db);
  }
  const db = engines.get(ds)!;
  await db.exec(RESET);
  await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
  return db;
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
async function show(label: string, ds: string, sql: string) {
  console.log(`\n=== ${label} (${ds}) ===`);
  try {
    const db = await reset(ds);
    const r = await execLast(db, sql);
    console.log("command:", r.command, "cols:", JSON.stringify(r.cols));
    for (const row of r.rows) console.log(JSON.stringify(row));
    if (!r.rows.length) console.log("(no rows)");
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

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
console.log("\nprobe 5b done");
