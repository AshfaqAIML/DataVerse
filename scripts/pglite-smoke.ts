/* Smoke test: does PGlite work under bun and node? */
import { PGlite } from "@electric-sql/pglite";

const t0 = performance.now();
const db = new PGlite();
const boot = performance.now() - t0;

const t1 = performance.now();
await db.exec(`
  CREATE TABLE greetings (id int primary key, msg text);
  INSERT INTO greetings VALUES (1, 'hello'), (2, 'world');
`);
const ddl = performance.now() - t1;

const t2 = performance.now();
const res = await db.query<{ id: number; msg: string; up: string }>(
  "SELECT id, msg, upper(msg) AS up FROM greetings ORDER BY id"
);
const q = performance.now() - t2;

console.log("boot ms:", boot.toFixed(1));
console.log("ddl ms:", ddl.toFixed(1));
console.log("query ms:", q.toFixed(1));
console.log("rows:", JSON.stringify(res.rows));
console.log("fields:", JSON.stringify(res.fields));

// Type fidelity checks — how do values come back?
await db.exec(`
  CREATE TABLE types (
    n int, big bigint, num numeric(10,2), r real, d double precision,
    t text, vc varchar(8), b boolean, dt date, ts timestamp, tz timestamptz,
    j jsonb, u uuid, ar text[], iv interval
  );
`);
await db.exec(`
  INSERT INTO types VALUES (
    42, 9223372036854775800, 12345.67, 1.5, 2.25,
    'plain', 'varchar', true, '2026-11-14', '2026-11-14 10:30:00',
    '2026-11-14 10:30:00+00',
    '{"a": 1}'::jsonb, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    ARRAY['x','y'], '1 day 2 hours'
  );
`);
const tr = await db.query("SELECT * FROM types");
console.log("typed values:");
for (const [k, v] of Object.entries(tr.rows[0] as Record<string, unknown>)) {
  const shown = typeof v === "bigint" ? `${v}n` : JSON.stringify(v);
  console.log(`  ${k} = ${shown} (${typeof v})`);
}

// Error shape check
try {
  await db.query("SELECT * FROM missing_table");
} catch (e) {
  const err = e as { message?: string; results?: unknown };
  console.log("error message:", err.message);
}

// PG version
const ver = await db.query<{ version: string }>("SELECT version()");
console.log("version:", ver.rows[0].version);

// EXPLAIN works?
const ex = await db.query<{ qep: string }>("EXPLAIN SELECT * FROM types WHERE n = 42");
console.log("EXPLAIN:", JSON.stringify(ex.rows));

// Window function + CTE + FILTER + recursive
const wf = await db.query(`
  WITH RECURSIVE nums(n) AS (
    SELECT 1 UNION ALL SELECT n+1 FROM nums WHERE n < 5
  )
  SELECT n, sum(n) OVER (ORDER BY n) AS running,
         count(*) FILTER (WHERE n % 2 = 0) OVER () AS evens
  FROM nums
`);
console.log("recursive+window+filter:", JSON.stringify(wf.rows));

// Transactions
await db.exec("BEGIN");
await db.exec("UPDATE types SET n = 99 WHERE n = 42");
await db.exec("ROLLBACK");
const back = await db.query<{ n: number }>("SELECT n FROM types");
console.log("after rollback n =", JSON.stringify(back.rows));

// information_schema + pg_catalog introspection
const cols = await db.query(`
  SELECT table_name, column_name, data_type
  FROM information_schema.columns
  WHERE table_name = 'types' ORDER BY ordinal_position
`);
console.log("introspect rows:", cols.rows.length);

// String/date function coverage
const fns = await db.query(`
  SELECT initcap('hello world') a,
         split_part('a,b,c', ',', 2) b,
         date_trunc('month', DATE '2026-11-14') c,
         extract(year from DATE '2026-11-14') d,
         age(DATE '2026-11-14', DATE '2020-02-29') e,
         to_char(DATE '2026-11-14', 'DD Mon YYYY') f,
         'x' || repeat('y', 3) g,
         regexp_replace('abc123', '[0-9]+', '#') h,
         coalesce(NULL, 7) i,
         nullif(3, 3) j,
         round(2.567, 2) k,
         generate_series(1, 3) l
`);
console.log("fn row:", JSON.stringify(fns.rows[0]));

// VIEW + INDEX
await db.exec(`
  CREATE VIEW v_types AS SELECT n, t FROM types;
  CREATE INDEX idx_types_n ON types (n);
`);
const iv = await db.query<{ n: number }>("SELECT * FROM v_types ORDER BY n LIMIT 1");
console.log("view ok:", JSON.stringify(iv.rows));

// DROP SCHEMA reset pattern
await db.exec("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
const gone = await db.query<{ c: string }>(
  "SELECT count(*)::text AS c FROM pg_tables WHERE schemaname = 'public'"
);
console.log("tables after reset:", gone.rows[0].c);

console.log("ALL SMOKE TESTS DONE");
