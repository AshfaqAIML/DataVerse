/** Probe 4: exact transcripts + values needed for part-j prose. */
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
async function run(db: PGlite, label: string, sql: string) {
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

// A. support_tickets lesson sequence + ANALYZE transcript
{
  const db = new PGlite();
  await db.exec("SELECT 1");
  await db.exec(`CREATE TABLE support_tickets (
  ticket_id      INT PRIMARY KEY,
  customer_email TEXT NOT NULL,
  subject        TEXT NOT NULL,
  status         TEXT NOT NULL,
  created_at     TIMESTAMP NOT NULL
);`);
  await db.exec(`INSERT INTO support_tickets
SELECT g,
       'customer' || (g % 500) || '@example.com',
       CASE WHEN g % 7 = 0 THEN 'Refund request' ELSE 'Question about order' END,
       CASE WHEN g % 5 = 0 THEN 'open' ELSE 'closed' END,
       TIMESTAMP '2026-01-01 08:00:00' + (g || ' minutes')::interval
FROM generate_series(1, 20000) AS g;`);
  await run(db, "count", `SELECT count(*) AS tickets FROM support_tickets;`);
  await run(db, "PK lookup SELECT *", `EXPLAIN SELECT * FROM support_tickets WHERE ticket_id = 42;`);
  await run(db, "PK lookup one column", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE ticket_id = 42;`);
  await run(db, "email lookup no index", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE customer_email = 'customer42@example.com';`);
  await db.exec(`CREATE INDEX idx_tickets_email ON support_tickets (customer_email);`);
  await run(db, "email lookup with index", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE customer_email = 'customer42@example.com';`);
  await run(db, "order by before index", `EXPLAIN SELECT ticket_id FROM support_tickets ORDER BY created_at LIMIT 10;`);
  await db.exec(`CREATE INDEX idx_tickets_created ON support_tickets (created_at);`);
  await run(db, "order by after index", `EXPLAIN SELECT ticket_id FROM support_tickets ORDER BY created_at LIMIT 10;`);
  console.log("\n=== EXPLAIN ANALYZE transcript (display block) ===");
  const res = await db.exec(`EXPLAIN ANALYZE SELECT ticket_id FROM support_tickets WHERE status = 'open';`);
  for (const r of res[res.length - 1].rows) console.log(r["QUERY PLAN"]);
  await db.exec(`CREATE INDEX idx_tickets_subject ON support_tickets (subject);`);
  await run(db, "LIKE leading wildcard (index exists)", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE subject LIKE '%Refund%';`);
  await run(db, "LIKE prefix wildcard (index exists)", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE subject LIKE 'Refund%';`);
  await run(db, "lower() with plain index", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE lower(customer_email) = 'customer42@example.com';`);
  await db.exec(`CREATE INDEX idx_tickets_email_lower ON support_tickets (lower(customer_email));`);
  await run(db, "lower() with expression index", `EXPLAIN SELECT ticket_id FROM support_tickets WHERE lower(customer_email) = 'customer42@example.com';`);
}

// B. ecommerce set-op values
{
  const db = new PGlite();
  await db.exec(readFileSync("public/sql-lab/datasets/ecommerce.sql", "utf8"));
  await run(db, "INTERSECT both years", `
SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
ORDER BY customer_id;`);
  await run(db, "EXCEPT 2026 only", `
SELECT c.first_name || ' ' || c.last_name AS customer
FROM (SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
      EXCEPT
      SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01') AS s
JOIN customers c ON c.customer_id = s.customer_id
ORDER BY customer_id;`);
  await run(db, "UNION count", `
SELECT count(*) AS customers FROM (
  SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
  UNION
  SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
) AS u;`);
  await run(db, "UNION ALL count", `
SELECT count(*) AS rows_kept FROM (
  SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
  UNION ALL
  SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
) AS u;`);
}

// C. misc values
{
  const db = new PGlite();
  await db.exec(readFileSync("public/sql-lab/datasets/hospital.sql", "utf8"));
  await run(db, "hospital lab_results count", `SELECT count(*) AS n FROM lab_results;`);
}
{
  const db = new PGlite();
  await db.exec(`CREATE TABLE gear_items (
  item_id  INT PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  specs    JSONB NOT NULL,
  tags     TEXT[] NOT NULL
);
INSERT INTO gear_items VALUES
 (1, 'TerraLight 30 Pack',  'packs',   '{"weight_g": 890, "color": "orange", "waterproof": true, "materials": {"body": "ripstop", "frame": "alloy"}}', ARRAY['ultralight','rain']),
 (2, 'NimbusShell Jacket',  'apparel', '{"weight_g": 320, "color": "blue", "waterproof": true, "materials": {"body": "nylon"}}', ARRAY['rain','packable']),
 (3, 'BaseCamp Stove',      'camp',    '{"weight_g": 1200, "color": "silver", "fuel": "gas", "materials": {"body": "steel"}}', ARRAY['car-camping']);`);
  await run(db, "to_jsonb + build_object", `
SELECT jsonb_build_object('item', name, 'weight_g', specs->'weight_g', 'tags', to_jsonb(tags)) AS listing
FROM gear_items
ORDER BY item_id;`);
  await run(db, "array_agg by category", `
SELECT category, array_agg(name ORDER BY item_id) AS items
FROM gear_items
GROUP BY category
ORDER BY category;`);
  await run(db, "tag census", `
SELECT tag, count(*) AS items
FROM (SELECT unnest(tags) AS tag FROM gear_items) AS t
GROUP BY tag
ORDER BY tag;`);
}
