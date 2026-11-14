/* Dataset integrity check: load a dataset file into fresh PGlite, verify
 * row counts, and run dataset-specific consistency assertions. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const id = process.argv[2];
if (!id) {
  console.error("usage: bun scripts/check-dataset.ts <dataset-id>");
  process.exit(1);
}
const sql = readFileSync(`public/sql-lab/datasets/${id}.sql`, "utf8");
const db = new PGlite();
await db.exec(sql);

const tables = await db.query<{ table_name: string }>(
  `SELECT table_name FROM information_schema.tables
   WHERE table_schema = 'public' ORDER BY table_name`
);
for (const { table_name } of tables.rows) {
  const c = await db.query<{ n: string }>(`SELECT count(*)::text AS n FROM "${table_name}"`);
  console.log(`  ${table_name.padEnd(24)} ${c.rows[0].n} rows`);
}

/* dataset-specific assertions */
if (id === "ecommerce") {
  const bad = await db.query<{ order_id: number }>(`
    SELECT o.order_id
    FROM orders o
    JOIN (SELECT order_id, sum(quantity * unit_price) AS s FROM order_items GROUP BY order_id) i
      ON i.order_id = o.order_id
    WHERE o.total <> i.s`
  );
  if (bad.rows.length > 0) {
    console.error("ORDERS WITH MISMATCHED TOTALS:", bad.rows.map((r) => r.order_id));
    process.exit(1);
  }
  console.log("consistency: all order totals equal line-item sums");
  const noOrders = await db.query<{ c: string }>(`
    SELECT count(*)::text AS c FROM customers c
    WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)`);
  console.log("customers with no orders:", noOrders.rows[0].c);
}
if (id === "banking") {
  // Invariant: within an account, balance_after always equals the previous
  // balance_after plus (deposit/transfer_in) or minus (withdrawal/
  // transfer_out/fee) the amount. And the final balance_after equals the
  // account's current balance.
  const rows = await db.query<{
    txn_id: number; account_id: number; txn_type: string;
    amount: string; balance_after: string;
  }>(`SELECT txn_id, account_id, txn_type, amount::text, balance_after::text
      FROM transactions ORDER BY account_id, occurred_at, txn_id`);
  const last = new Map<number, string>();
  for (const r of rows.rows) {
    const prev = last.get(r.account_id);
    if (prev !== undefined) {
      const delta = r.txn_type === "deposit" || r.txn_type === "transfer_in" ? +r.amount : -r.amount;
      const expect = (parseFloat(prev) + delta).toFixed(2);
      if (expect !== r.balance_after) {
        console.error(`CHAIN BREAK txn ${r.txn_id}: prev ${prev} ${delta >= 0 ? "+" : ""}${delta} = ${expect}, got ${r.balance_after}`);
        process.exit(1);
      }
    }
    last.set(r.account_id, r.balance_after);
  }
  const mism = await db.query<{ account_id: number }>(`
    SELECT a.account_id FROM accounts a
    JOIN (SELECT account_id, balance_after,
                 row_number() OVER (PARTITION BY account_id ORDER BY occurred_at DESC, txn_id DESC) rn
          FROM transactions) t ON t.account_id = a.account_id AND t.rn = 1
    WHERE a.balance <> t.balance_after`);
  if (mism.rows.length > 0) {
    console.error("ACCOUNT BALANCE != FINAL TXN BALANCE:", mism.rows.map((r) => r.account_id));
    process.exit(1);
  }
  console.log("consistency: every running balance chain checks out");
}
console.log(`DATASET ${id}: OK`);
