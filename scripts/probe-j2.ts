/** Probe 2: error messages, ROLLBACK-noop, ON CONFLICT errors, EXPLAIN determinism across engines, jsonb cells. */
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

async function canon(db: PGlite, label: string, sql: string) {
  console.log(`\n=== ${label} ===`);
  try {
    const res = await db.exec(sql);
    const last = res[res.length - 1];
    if (!last) return console.log("(no result)");
    const cols = last.fields.map((f: any) => f.name);
    console.log("command:", last.command, "columns:", JSON.stringify(cols));
    for (const r of last.rows) console.log(JSON.stringify(cols.map((c: any) => cell(r[c]))));
    if (!last.rows.length) console.log("(no rows)");
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

// A: check-constraint violation message on banking transactions
{
  const db = new PGlite();
  await db.exec(readFileSync("public/sql-lab/datasets/banking.sql", "utf8"));
  await canon(db, "bad insert (check violation)", `
BEGIN;
UPDATE accounts SET balance = balance - 400 WHERE account_id = 1;
INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description)
VALUES (101, 2, 'transfer_in', -400.00, 29150.00, TIMESTAMP '2026-11-14 12:00:00', 'online', 'Bad transfer');`);
  await canon(db, "rollback + select", `
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
  // B: rollback with no transaction
  await canon(db, "rollback with no open transaction", `ROLLBACK;`);
  await canon(db, "autocommit update then rollback then select", `
UPDATE accounts SET balance = balance - 10 WHERE account_id = 1;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
}

// C: ON CONFLICT with no unique constraint
{
  const db = new PGlite();
  await db.exec(`CREATE TABLE t1 (a INT PRIMARY KEY, b TEXT, c INT);
INSERT INTO t1 VALUES (1, 'x', 10), (2, 'y', 20);`);
  await canon(db, "on conflict on non-unique column", `
INSERT INTO t1 (a, b, c) VALUES (3, 'x', 30)
ON CONFLICT (b) DO UPDATE SET c = EXCLUDED.c;`);
}

// D: EXPLAIN determinism across two fresh engines
async function explainPlan() {
  const db = new PGlite();
  await db.exec("SELECT 1");
  await db.exec(`CREATE TABLE support_tickets (
  ticket_id    INT PRIMARY KEY,
  customer_email TEXT NOT NULL,
  subject      TEXT NOT NULL,
  status       TEXT NOT NULL,
  created_at   TIMESTAMP NOT NULL
);`);
  await db.exec(`INSERT INTO support_tickets (ticket_id, customer_email, subject, status, created_at)
SELECT g,
       'customer' || (g % 500) || '@example.com',
       CASE WHEN g % 7 = 0 THEN 'Refund request' ELSE 'Question about order' END,
       CASE WHEN g % 5 = 0 THEN 'open' ELSE 'closed' END,
       TIMESTAMP '2026-01-01 08:00:00' + (g || ' minutes')::interval
FROM generate_series(1, 20000) AS g;`);
  await db.exec(`CREATE INDEX idx_tickets_email ON support_tickets (customer_email);`);
  await db.exec(`CREATE INDEX idx_tickets_subject ON support_tickets (subject);`);
  const out: string[] = [];
  for (const q of [
    `EXPLAIN SELECT ticket_id FROM support_tickets WHERE customer_email = 'customer42@example.com';`,
    `EXPLAIN SELECT ticket_id FROM support_tickets WHERE subject LIKE '%Refund%';`,
    `EXPLAIN SELECT ticket_id FROM support_tickets WHERE lower(customer_email) = 'customer42@example.com';`,
    `EXPLAIN SELECT ticket_id FROM support_tickets WHERE status = 'open' ORDER BY created_at;`,
    `EXPLAIN SELECT customer_email, count(*) FROM support_tickets GROUP BY customer_email;`,
  ]) {
    const res = await db.exec(q);
    const last = res[res.length - 1];
    out.push(last.rows.map((r: any) => r["QUERY PLAN"]).join(" | "));
  }
  return out;
}
const plan1 = await explainPlan();
const plan2 = await explainPlan();
console.log("\n=== EXPLAIN determinism across engines ===");
console.log("identical:", JSON.stringify(plan1) === JSON.stringify(plan2));
plan1.forEach((p, i) => console.log(`plan ${i + 1}: ${p}`));

// E: jsonb cell rendering
{
  const db = new PGlite();
  await db.exec(`CREATE TABLE gear_items (item_id INT PRIMARY KEY, name TEXT NOT NULL, specs JSONB NOT NULL, tags TEXT[] NOT NULL);
INSERT INTO gear_items VALUES
 (1, 'TerraLight 30 Pack', '{"weight_g": 890, "color": "orange", "waterproof": true}', ARRAY['ultralight','rain']),
 (2, 'NimbusShell Jacket', '{"weight_g": 320, "color": "blue", "waterproof": true}', ARRAY['rain']),
 (3, 'BaseCamp Stove', '{"weight_g": 1200, "color": "silver", "fuel": "gas"}', ARRAY['car-camping']);`);
  await canon(db, "jsonb operators", `
SELECT name,
       specs -> 'color' AS as_jsonb,
       specs ->> 'color' AS as_text
FROM gear_items
ORDER BY item_id;`);
  await canon(db, "containment", `
SELECT name FROM gear_items WHERE specs @> '{"waterproof": true}'::jsonb ORDER BY item_id;`);
  await canon(db, "array any", `
SELECT name, tags FROM gear_items WHERE 'rain' = ANY (tags) ORDER BY item_id;`);
  await canon(db, "array_agg", `
SELECT array_agg(name ORDER BY item_id) AS rain_gear FROM gear_items WHERE 'rain' = ANY (tags);`);
  await canon(db, "unnest with ordinality", `
SELECT item_id, name, tag, pos
FROM gear_items, unnest(tags) WITH ORDINALITY AS u(tag, pos)
ORDER BY item_id, pos;`);
  await canon(db, "jsonb_build_object", `
SELECT jsonb_build_object('item', name, 'weight_g', specs->'weight_g', 'n_tags', jsonb_array_length(tags)) AS listing
FROM gear_items ORDER BY item_id;`);
}
