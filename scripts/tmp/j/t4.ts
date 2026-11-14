import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const db = new PGlite();
await db.exec("SELECT 1");
await db.exec(readFileSync("public/sql-lab/datasets/banking.sql", "utf8"));
// block A: error inside transaction
try {
  await db.exec(`BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE transactions SET amount = -10 WHERE txn_id = 1;`);
} catch (e: any) { console.log("A error:", String(e.message)); }
// block B: recover + select
try {
  const r = await db.exec(`ROLLBACK;
SELECT balance FROM accounts WHERE account_id = 1;`);
  const last = r[r.length - 1];
  console.log("B rows:", JSON.stringify(last.rows), "command:", last.command);
} catch (e: any) { console.log("B error:", String(e.message)); }
