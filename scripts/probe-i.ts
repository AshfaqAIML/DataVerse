/**
 * probe-i.ts — pre-flight checks for Part I authoring.
 * 1. EXPLAIN plan determinism across fresh engines (stats via ANALYZE).
 * 2. Exact error messages for the planned expectError blocks.
 * 3. A few query outputs to validate prose claims.
 */
import { PGlite } from "@electric-sql/pglite";

const SETUP = `
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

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
`;

const QUERIES = [
  `EXPLAIN SELECT * FROM demo_users WHERE email = 'user17321@example.test'`,
  `EXPLAIN SELECT * FROM demo_users WHERE user_id = 4242`,
  `EXPLAIN SELECT * FROM demo_users WHERE upper(email) = 'USER17321@EXAMPLE.TEST'`,
  `EXPLAIN SELECT * FROM demo_users WHERE email LIKE '%17321%'`,
  `EXPLAIN SELECT count(*) FROM demo_users WHERE city = 'Springfield'`,
];

async function plans(): Promise<string> {
  const db = new PGlite();
  await db.exec("SELECT 1");
  await db.exec(SETUP);
  const out: string[] = [];
  for (const q of QUERIES) {
    const r = await db.exec(q);
    const lines = (r[0]?.rows as any[]).map((row) => String(row["QUERY PLAN"] ?? row["query plan"] ?? JSON.stringify(row)));
    out.push(`--- ${q.slice(0, 60)}\n` + lines.join("\n"));
  }
  await db.close?.();
  return out.join("\n");
}

const p1 = await plans();
const p2 = await plans();
console.log("=== PLANS RUN 1 ===");
console.log(p1);
console.log("\n=== DETERMINISTIC?", p1 === p2 ? "YES — identical" : "NO — DIFFER");

// error messages
const db = new PGlite();
await db.exec("SELECT 1");
await db.exec(SETUP);

async function err(sql: string) {
  try {
    await db.exec(sql);
    console.log(`\n[NO ERROR] ${sql.slice(0, 70)}`);
  } catch (e: any) {
    console.log(`\n[ERROR] ${sql.slice(0, 70)}\n  => ${String(e?.message)}`);
  }
}

await err(`SELECT user_id FROM demo_users WHERE row_number() OVER (ORDER BY user_id) <= 3`);
await err(`CREATE INDEX idx_demo_users_email ON demo_users (email)`);
await err(`CREATE INDEX idx_demo_users_email ON demo_users (email)`); // duplicate
await err(`CREATE INDEX ON demo_users (upper(email))`);
await err(`EXPLAIN SELECT * FROM demo_users WHERE upper(email) = 'USER17321@EXAMPLE.TEST'`);
