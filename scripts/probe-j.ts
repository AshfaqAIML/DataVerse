/** Probe PGlite behaviors needed for Part J: EXPLAIN, MERGE, transactions, jsonb, arrays. */
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec("SELECT 1");

async function run(label: string, sql: string) {
  console.log(`\n=== ${label} ===`);
  try {
    const res = await db.exec(sql);
    for (const r of res) {
      console.log("command:", r.command, "fields:", r.fields.map((f: any) => f.name));
      for (const row of r.rows) console.log(JSON.stringify(row));
      if (!r.rows.length) console.log("(no rows)");
    }
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

// 1. generate_series table
await run("create table", `
CREATE TABLE demo_events (
  event_id INT PRIMARY KEY,
  user_email TEXT NOT NULL,
  kind TEXT NOT NULL,
  happened_at TIMESTAMP NOT NULL
);`);

await run("insert via generate_series", `
INSERT INTO demo_events (event_id, user_email, kind, happened_at)
SELECT g,
       'user' || g || '@example.com',
       CASE WHEN g % 3 = 0 THEN 'signup' ELSE 'purchase' END,
       TIMESTAMP '2026-01-01 10:00:00' + (g || ' minutes')::interval
FROM generate_series(1, 5000) AS g;`);

// 2. EXPLAIN deterministic?
await run("EXPLAIN #1", `EXPLAIN SELECT * FROM demo_events WHERE user_email = 'user42@example.com';`);
await run("EXPLAIN #2", `EXPLAIN SELECT * FROM demo_events WHERE user_email = 'user42@example.com';`);

await run("EXPLAIN with index", `CREATE INDEX ON demo_events (user_email); EXPLAIN SELECT * FROM demo_events WHERE user_email = 'user42@example.com';`);

await run("EXPLAIN ANALYZE (timing check)", `EXPLAIN ANALYZE SELECT count(*) FROM demo_events WHERE kind = 'purchase';`);

// 3. Transactions
await run("begin insert rollback select", `
BEGIN;
INSERT INTO demo_events (event_id, user_email, kind, happened_at) VALUES (9999, 'ghost@example.com', 'signup', TIMESTAMP '2026-02-01 09:00:00');
ROLLBACK;
SELECT count(*) FROM demo_events WHERE user_email = 'ghost@example.com';`);

await run("begin update err (expect error)", `
BEGIN;
UPDATE demo_events SET kind = 'oops' WHERE event_id = 1;
UPDATE demo_events SET kind = 'nope' WHERE event_id = 1/0;`);

await run("rollback then select", `
ROLLBACK;
SELECT kind FROM demo_events WHERE event_id = 1;`);

// 4. MERGE
await run("merge setup", `
CREATE TABLE stock_current (sku TEXT PRIMARY KEY, on_hand INT NOT NULL);
CREATE TABLE stock_feed (sku TEXT PRIMARY KEY, on_hand INT NOT NULL);
INSERT INTO stock_current VALUES ('A', 10), ('B', 5);
INSERT INTO stock_feed VALUES ('A', 12), ('C', 7);`);

await run("merge", `
MERGE INTO stock_current AS t
USING stock_feed AS s
ON t.sku = s.sku
WHEN MATCHED THEN
  UPDATE SET on_hand = s.on_hand
WHEN NOT MATCHED THEN
  INSERT (sku, on_hand) VALUES (s.sku, s.on_hand);`);

await run("merge result", `SELECT * FROM stock_current ORDER BY sku;`);

await run("merge returning", `
MERGE INTO stock_current AS t
USING stock_feed AS s
ON t.sku = s.sku
WHEN MATCHED THEN UPDATE SET on_hand = s.on_hand + 100
RETURNING t.sku, t.on_hand;`);

// 5. UPSERT
await run("upsert do nothing", `
INSERT INTO stock_current (sku, on_hand) VALUES ('A', 99), ('Z', 1)
ON CONFLICT (sku) DO NOTHING
RETURNING sku, on_hand;`);

await run("upsert do update", `
INSERT INTO stock_current (sku, on_hand) VALUES ('A', 50)
ON CONFLICT (sku) DO UPDATE SET on_hand = stock_current.on_hand + 1
RETURNING sku, on_hand;`);

// 6. jsonb
await run("jsonb build + operators", `
SELECT jsonb_build_object('sku', 'A', 'tags', jsonb_build_array('new', 'sale')) AS doc,
       '{"a": 1, "b": {"c": 2}}'::jsonb -> 'b' AS sub_json,
       '{"a": 1}'::jsonb ->> 'a' AS sub_text,
       '{"tags": ["x", "y"]}'::jsonb @> '{"tags": ["x"]}'::jsonb AS contains;`);

// 7. arrays
await run("arrays", `
SELECT ARRAY['new', 'sale'] AS tags,
       'new' = ANY (ARRAY['new', 'sale']) AS is_new,
       array_agg(x) AS xs
FROM (VALUES (1), (2), (3)) AS t(x);`);

await run("unnest", `
SELECT unnest(ARRAY['a', 'b', 'c']) AS letter, generate_series(1, 1) AS dummy;`);

await run("unnest with ordinality", `
SELECT * FROM unnest(ARRAY['a','b','c']) WITH ORDINALITY AS u(letter, pos);`);

// 8. text[] column
await run("text[] table", `
CREATE TABLE product_tags (sku TEXT PRIMARY KEY, tags TEXT[] NOT NULL);
INSERT INTO product_tags VALUES ('A', ARRAY['new', 'sale']), ('B', ARRAY['clearance']);
SELECT sku, tags FROM product_tags WHERE 'sale' = ANY (tags);`);

// 9. SET ops on ecommerce-ish scratch
await run("set ops", `
SELECT * FROM (VALUES (1), (2), (3)) a(v)
INTERSECT
SELECT * FROM (VALUES (2), (3), (4)) b(v);`);

// 10. EXPLAIN text rows count
await run("EXPLAIN plain plan rows", `EXPLAIN SELECT count(*) FROM demo_events;`);
