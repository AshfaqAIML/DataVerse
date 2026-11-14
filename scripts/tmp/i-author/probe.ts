import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
function canonDate(d: Date): string {
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const date = `${y}-${mo}-${day}`;
  const h = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  if (h === "00" && mi === "00" && s === "00" && d.getUTCMilliseconds() === 0) return date;
  return `${date} ${h}:${mi}:${s}`;
}
function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return canonDate(v);
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}
const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";
async function run(ds: string | null, label: string, sql: string) {
  const db = new PGlite();
  await db.exec("SELECT 1");
  if (ds) await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
  else await db.exec(RESET);
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f: any) => f.name);
    console.log(`\n== ${label} == [${cols.join(", ")}] rows=${res.rows.length}`);
    for (const r of res.rows.slice(0, 15)) console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
  } catch (e: any) {
    console.log(`\n== ${label} == ERROR: ${e.message}`);
  }
  await db.close?.();
}

// NEW: i-02 ecommerce category avg block
await run("ecommerce", "i-02 category avg", `
SELECT c.name AS category,
       p.name AS product,
       p.price,
       round(avg(p.price) OVER (PARTITION BY p.category_id), 2) AS category_avg
FROM products p
JOIN categories c ON c.category_id = p.category_id
ORDER BY category, p.price DESC
LIMIT 12;`);

// i-03 running total with explicit frame (should equal proto numbers)
await run("banking", "i-03 running total explicit frame", `
SELECT txn_id, occurred_at,
       round(sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
                      THEN amount ELSE -amount END)
             OVER (ORDER BY occurred_at
                   ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2)
         AS computed_balance,
       balance_after
FROM transactions
WHERE account_id = 22
ORDER BY occurred_at;`);

// i-02 lanes with LIMIT? check row count = 11 (no LIMIT needed, 11 <= 15)
// account 6 offset check for prose claim
await run("banking", "account 6 offset", `
SELECT txn_id, txn_type, amount, balance_after,
       balance_after - sum(CASE WHEN txn_type IN ('deposit','transfer_in') THEN amount ELSE -amount END)
         OVER (ORDER BY occurred_at, txn_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS offset
FROM transactions
WHERE account_id = 6
ORDER BY occurred_at;`);
