/** Probe 6: pre-flight the NEW Part-J practice solutions (not in probe-j5). */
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
    buf += ch;
    i++;
  }
  const tail = buf.trim();
  if (tail.length) out.push(tail);
  return out;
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
    let last: any = null;
    for (const stmt of splitStatements(sql)) {
      const results = await db.exec(stmt);
      for (const r of results) last = r;
    }
    const cols: string[] = last ? last.fields.map((f: any) => f.name) : [];
    const rows = last ? last.rows.map((r: any) => cols.map((c: string) => cell(r[c]))) : [];
    console.log("command:", last?.command, "cols:", JSON.stringify(cols), "rows:", rows.length);
    for (const row of rows) console.log(JSON.stringify(row));
    if (!rows.length) console.log("(no rows)");
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

await show("j-b2 normalize (NEW)", "ecommerce", `
DROP TABLE IF EXISTS j_promo_flat, j_category_discounts CASCADE;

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
ORDER BY category;`);

await show("j-i2 explain (NEW)", "retail", `
DROP TABLE IF EXISTS j_scans CASCADE;

CREATE TABLE j_scans AS
SELECT g AS scan_id,
       'lane-' || ((g % 12) + 1) AS lane
FROM generate_series(1, 20000) AS g;

ANALYZE j_scans;

EXPLAIN (COSTS OFF) SELECT * FROM j_scans WHERE scan_id = 4242;

ALTER TABLE j_scans ADD PRIMARY KEY (scan_id);

EXPLAIN (COSTS OFF) SELECT * FROM j_scans WHERE scan_id = 4242;`);

await show("j-a2 top-2 per branch (NEW)", "banking", `
SELECT branch, position, account_id, account_type, balance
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
ORDER BY branch, position;`);

await show("j-i1 except (COUNT CHECK)", "ecommerce", `
SELECT p.product_id, p.name
FROM (SELECT product_id FROM products
      EXCEPT
      SELECT product_id FROM order_items) AS never_ordered
JOIN products p ON p.product_id = never_ordered.product_id
ORDER BY p.product_id;`);

await show("j-a4 newcomers (COUNT CHECK)", "university", `
SELECT s.student_id, s.first_name, s.last_name
FROM (SELECT student_id FROM enrollments WHERE term = '2026F'
      EXCEPT
      SELECT student_id FROM enrollments WHERE term <> '2026F') AS newcomers
JOIN students s ON s.student_id = newcomers.student_id
ORDER BY s.student_id;`);

console.log("\nprobe 6 done");
