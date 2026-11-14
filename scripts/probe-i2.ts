/**
 * probe-i2.ts — pre-flight #2: index plan flip, view lifecycle errors,
 * ledger mismatch query (i-a2 candidate), and the expression-index fix.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
await db.exec("SELECT 1");

async function run(label: string, sql: string) {
  try {
    const r = await db.exec(sql);
    const last = r[r.length - 1];
    const cols: string[] = last?.fields?.map((f: any) => f.name) ?? [];
    console.log(`\n=== ${label} (command=${last?.command})`);
    if (cols.length) {
      for (const row of last.rows as any[]) {
        console.log("  " + cols.map((c) => `${c}=${row[c]}`).join(" | "));
      }
    }
  } catch (e: any) {
    console.log(`\n=== ${label}\n  ERROR => ${String(e?.message)}`);
  }
}

// --- index plan flip on the scratch table ---
await db.exec(`DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;`);
await db.exec(`
CREATE TABLE demo_users (
  user_id    INT PRIMARY KEY,
  email      TEXT NOT NULL,
  city       TEXT NOT NULL,
  signed_up  DATE NOT NULL
);
INSERT INTO demo_users (user_id, email, city, signed_up)
SELECT g,
       'user' || g || '@example.test',
       CASE WHEN g % 2 = 0 THEN 'Springfield' ELSE 'Riverton' END,
       DATE '2025-01-01' + (g % 180)
FROM generate_series(1, 20000) AS g;
ANALYZE demo_users;
`);
await run("CREATE INDEX email", `CREATE INDEX idx_demo_users_email ON demo_users (email)`);
await run("EXPLAIN email eq AFTER index", `EXPLAIN SELECT * FROM demo_users WHERE email = 'user17321@example.test'`);
await run("CREATE expression index", `CREATE INDEX idx_demo_users_email_upper ON demo_users (upper(email))`);
await run("EXPLAIN upper(email) AFTER expr index", `EXPLAIN SELECT * FROM demo_users WHERE upper(email) = 'USER17321@EXAMPLE.TEST'`);

// --- view lifecycle on banking ---
await db.exec(readFileSync("public/sql-lab/datasets/banking.sql", "utf8"));
await run("CREATE VIEW", `
CREATE VIEW customer_balances AS
SELECT cu.customer_id,
       cu.first_name || ' ' || cu.last_name AS customer,
       count(*) AS accounts,
       round(sum(a.balance), 2) AS total_balance
FROM customers cu
JOIN accounts a ON a.customer_id = cu.customer_id
GROUP BY cu.customer_id, cu.first_name, cu.last_name`);
await run("SELECT top 6 from view", `SELECT customer, accounts, total_balance FROM customer_balances ORDER BY total_balance DESC LIMIT 6`);
await run("CREATE OR REPLACE (append column)", `
CREATE OR REPLACE VIEW customer_balances AS
SELECT cu.customer_id,
       cu.first_name || ' ' || cu.last_name AS customer,
       count(*) AS accounts,
       round(sum(a.balance), 2) AS total_balance,
       count(*) FILTER (WHERE a.is_active) AS active_accounts
FROM customers cu
JOIN accounts a ON a.customer_id = cu.customer_id
GROUP BY cu.customer_id, cu.first_name, cu.last_name`);
await run("closed-account customers", `SELECT customer, accounts, active_accounts, total_balance FROM customer_balances WHERE accounts <> active_accounts`);
await run("CREATE OR REPLACE (rename column) — expect ERROR", `
CREATE OR REPLACE VIEW customer_balances AS
SELECT cu.customer_id,
       cu.first_name || ' ' || cu.last_name AS customer,
       count(*) FILTER (WHERE a.is_active) AS active_accounts,
       round(sum(a.balance) FILTER (WHERE a.is_active), 2) AS total_balance
FROM customers cu
JOIN accounts a ON a.customer_id = cu.customer_id
GROUP BY cu.customer_id, cu.first_name, cu.last_name`);
await run("DROP VIEW", `DROP VIEW IF EXISTS customer_balances`);

// --- ledger mismatch (i-a2 candidate) ---
await run("ledger mismatches", `
WITH ledger AS (
    SELECT account_id,
           txn_id,
           balance_after,
           sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
                    THEN amount ELSE -amount END)
               OVER (PARTITION BY account_id
                     ORDER BY occurred_at, txn_id
                     ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_net
    FROM transactions
)
SELECT account_id, txn_id, running_net, balance_after
FROM ledger
WHERE running_net <> balance_after
ORDER BY account_id, txn_id
LIMIT 15;`);
