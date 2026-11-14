/**
 * Prototype scratch for Part I — round 3 (fixed queries).
 * Run: bun agent-ctx/proto-i3.ts
 */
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
  const ms = d.getUTCMilliseconds();
  if (h === "00" && mi === "00" && s === "00" && ms === 0) return date;
  let time = `${h}:${mi}:${s}`;
  if (ms !== 0) time += `.${String(ms).padEnd(3, "0")}`;
  return `${date} ${time}`;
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

async function main() {
  /* ---------- A. index lesson: analyze-before-explain order ---------- */
  {
    const db = new PGlite();
    await db.exec("SELECT 1");
    await db.exec(`
DROP TABLE IF EXISTS demo_events CASCADE;
CREATE TABLE demo_events (
  event_id   int PRIMARY KEY,
  event_code text NOT NULL,
  kind       text NOT NULL,
  payload    text NOT NULL,
  created_at timestamp NOT NULL
);
INSERT INTO demo_events (event_id, event_code, kind, payload, created_at)
SELECT g,
       'E-' || lpad(g::text, 5, '0'),
       (ARRAY['click','view','signup','purchase'])[1 + (g % 4)],
       'payload-' || g,
       timestamp '2026-01-01 00:00:00' + (g * interval '27 seconds')
FROM generate_series(1, 100000) AS g;
ANALYZE demo_events;`);
    const p = async (label: string, sql: string) => {
      const r = await db.query<{ "QUERY PLAN": string }>(sql);
      console.log(label, JSON.stringify(r.rows.map((x) => x["QUERY PLAN"])));
    };
    await p("A1 seq (analyzed, no index):", `EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    await db.exec("CREATE INDEX demo_events_event_code_idx ON demo_events (event_code);");
    await p("A2 after CREATE INDEX:", `EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    await p("A3 pk:", `EXPLAIN SELECT * FROM demo_events WHERE event_id = 42420`);
    await p("A4 upper:", `EXPLAIN SELECT * FROM demo_events WHERE upper(event_code) = 'E-42420'`);
    await p("A5 like-trailing:", `EXPLAIN SELECT * FROM demo_events WHERE event_code LIKE '%4240'`);
    await p("A6 like-leading:", `EXPLAIN SELECT * FROM demo_events WHERE event_code LIKE 'E-4240%'`);

    // lab starter on a smaller scratch table (exec per statement, like the verifier)
    const labSql = `
DROP TABLE IF EXISTS search_log CASCADE;
CREATE TABLE search_log (
  log_id    int PRIMARY KEY,
  query     text NOT NULL,
  user_ref  text NOT NULL
);
INSERT INTO search_log (log_id, query, user_ref)
SELECT g, 'q-' || lpad(g::text, 5, '0'), 'user-' || (g % 500)
FROM generate_series(1, 20000) AS g;
ANALYZE search_log;
EXPLAIN SELECT * FROM search_log WHERE query = 'q-19842';`;
    for (const stmt of labSql.split(";")) {
      const t = stmt.trim();
      if (t.length === 0) continue;
      const r = await db.exec(t);
      if (r.length && r[r.length - 1].rows?.length) {
        console.log("lab stmt:", JSON.stringify(r[r.length - 1].rows));
      }
    }
  }

  /* ---------- B. fixed queries ---------- */
  const dbs: Record<string, PGlite> = {};
  async function q(label: string, ds: string, sql: string) {
    if (!dbs[ds]) {
      const db = new PGlite();
      await db.exec("SELECT 1");
      await db.exec(RESET);
      await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
      dbs[ds] = db;
    }
    try {
      const res = await dbs[ds].query(sql);
      const cols = res.fields.map((f: any) => f.name);
      console.log(`\n== ${label} (${ds}) == [${cols.join(", ")}] cmd=${res.command} rows=${res.rows.length}`);
      for (const r of res.rows.slice(0, 16)) {
        console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
      }
    } catch (e: any) {
      console.log(`\n== ${label} (${ds}) == ERROR: ${e.message}`);
    }
  }

  await q("b1 fixed", "hr", `
SELECT employee, job_title, salary
FROM (SELECT first_name || ' ' || last_name AS employee,
             job_title,
             salary,
             row_number() OVER (ORDER BY salary DESC) AS rn
      FROM employees
      WHERE terminated IS NULL) ranked
WHERE rn <= 5
ORDER BY rn;`);

  await q("b2 tiebreaker", "ecommerce", `
SELECT name, price,
       row_number() OVER (ORDER BY price, product_id) AS rn,
       rank()       OVER (ORDER BY price) AS rnk,
       dense_rank() OVER (ORDER BY price) AS drnk
FROM products
ORDER BY rn
LIMIT 12;`);

  await q("i3 fixed (raises >= 20000)", "hr", `
WITH raises AS (
  SELECT e.first_name || ' ' || e.last_name AS employee,
         s.effective,
         lag(s.amount) OVER w AS previous_amount,
         s.amount - lag(s.amount) OVER w AS raise
  FROM salaries s
  JOIN employees e ON e.employee_id = s.employee_id
  WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)
)
SELECT employee, effective, previous_amount, raise
FROM raises
WHERE raise >= 20000
ORDER BY raise DESC, employee;`);

  await q("a2 fixed", "banking", `
WITH deltas AS (
  SELECT txn_id, account_id, occurred_at, description,
         balance_after - lag(balance_after) OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id) AS delta
  FROM transactions
),
ranked AS (
  SELECT account_id, occurred_at, description, delta,
         row_number() OVER (PARTITION BY account_id ORDER BY delta) AS rn
  FROM deltas
  WHERE delta IS NOT NULL
)
SELECT a.account_id, a.account_type, r.occurred_at, r.description, r.delta
FROM ranked r
JOIN accounts a ON a.account_id = r.account_id
WHERE r.rn = 1
ORDER BY r.delta, a.account_id;`);

  await q("i4 order fixed", "university", `
SELECT s.first_name || ' ' || s.last_name AS student,
       s.gpa,
       round(avg(s.gpa) OVER (PARTITION BY s.major_dept_id), 2) AS major_avg,
       s.gpa > avg(s.gpa) OVER (PARTITION BY s.major_dept_id) AS above_major_avg
FROM students s
WHERE s.major_dept_id = 1
ORDER BY s.gpa DESC NULLS LAST, s.student_id;`);

  /* ---------- C. i-04 view lesson flow on hr ---------- */
  {
    const db = new PGlite();
    await db.exec("SELECT 1");
    await db.exec(RESET);
    await db.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
    const q = async (label: string, sql: string) => {
      try {
        const res = await db.query(sql);
        const cols = res.fields.map((f: any) => f.name);
        console.log(`\n== ${label} == [${cols.join(", ")}] cmd=${res.command} rows=${res.rows.length}`);
        for (const r of res.rows.slice(0, 12)) {
          console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
        }
      } catch (e: any) {
        console.log(`\n== ${label} == ERROR: ${e.message}`);
      }
    };
    await q("c1 create view", `CREATE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
    await q("c2 count via view", `SELECT count(*) AS current_staff FROM current_employees;`);
    await q("c3 via view list", `SELECT employee_id, first_name || ' ' || last_name AS employee, job_title
FROM current_employees
ORDER BY employee_id
LIMIT 4;`);
    await q("c4 or replace", `CREATE OR REPLACE VIEW current_employees AS
SELECT employee_id,
       first_name || ' ' || last_name AS employee,
       dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
    await q("c5 via replaced view", `SELECT employee, job_title, salary
FROM current_employees
ORDER BY employee_id
LIMIT 4;`);
    await q("c6 dup create (should fail)", `CREATE VIEW current_employees AS SELECT * FROM employees;`);
    await q("c7 directory create", `CREATE VIEW employee_directory AS
SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       d.name AS department,
       d.location,
       e.salary
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL;`);
    await q("c8 group via view", `SELECT department, count(*) AS headcount
FROM employee_directory
GROUP BY department
ORDER BY headcount DESC, department;`);
    await q("c9 freshness", `UPDATE employees SET salary = 78000 WHERE employee_id = 27;

SELECT employee, job_title, salary
FROM current_employees
WHERE employee_id = 27;`);
    await q("c10 list views", `SELECT table_name FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;`);
    await q("c11 drop + list", `DROP VIEW employee_directory;

SELECT table_name FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;`);
    // lab starter on ecommerce
    const db2 = new PGlite();
    await db2.exec("SELECT 1");
    await db2.exec(RESET);
    await db2.exec(readFileSync("public/sql-lab/datasets/ecommerce.sql", "utf8"));
    const res = await db2.query(`
DROP VIEW IF EXISTS premium_products;
CREATE VIEW premium_products AS
SELECT product_id, name, brand, price
FROM products
WHERE price >= 300;

SELECT name, price FROM premium_products ORDER BY price DESC, product_id LIMIT 6;`);
    const cols = res.fields.map((f: any) => f.name);
    console.log(`\n== lab i-04 (ecommerce) == [${cols.join(", ")}] cmd=${res.command}`);
    for (const r of res.rows) console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
  }

  /* ---------- D. i-02 lesson queries ---------- */
  await q("d1 rank per dept 3 lanes", "hr", `
SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       rank() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
  AND d.name IN ('Sales', 'Product', 'Marketing')
ORDER BY d.name, dept_rank;`);
  await q("d2 group payroll (GROUP BY)", "hr", `
SELECT d.name AS department, sum(e.salary) AS payroll
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
GROUP BY d.name
ORDER BY payroll DESC;`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
