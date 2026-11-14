/**
 * Prototype scratch for Part I authoring — round 2 (exercises + commands).
 * Run: bun agent-ctx/proto-i2.ts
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
let step = 0;

async function main() {
  step++;
  /* ---------- A. command tags + no-ANALYZE plan ---------- */
  {
    const db = new PGlite();
    await db.exec("SELECT 1");
    const t0 = Date.now();
    let r = await db.exec(`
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
FROM generate_series(1, 100000) AS g;`);
    console.log("insert tag:", r.map((x: any) => x.command));
    // plan WITHOUT analyze, no index yet
    let p = await db.query<{ "QUERY PLAN": string }>(`EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    console.log("no index, no analyze:", p.rows.map((x) => x["QUERY PLAN"]));
    r = await db.exec("CREATE INDEX demo_events_event_code_idx ON demo_events (event_code);");
    console.log("create index tag:", r.map((x: any) => x.command));
    p = await db.query<{ "QUERY PLAN": string }>(`EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    console.log("index, NO analyze:", p.rows.map((x) => x["QUERY PLAN"]));
    r = await db.exec("ANALYZE demo_events;");
    console.log("analyze tag:", r.map((x: any) => x.command));
    p = await db.query<{ "QUERY PLAN": string }>(`EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    console.log("index + analyze:", p.rows.map((x) => x["QUERY PLAN"]));
    // build time
    console.log(`timing: ${Date.now() - t0}ms`);
  }

  step++;
  /* ---------- B. exercise queries ---------- */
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

  // i-b1 hr top-5 earners
  await q("b1 top5 earners", "hr", `
SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       e.salary
FROM (SELECT first_name, last_name, job_title, salary,
             row_number() OVER (ORDER BY salary DESC) AS rn
      FROM employees
      WHERE terminated IS NULL) ranked
WHERE rn <= 5
ORDER BY rn;`);

  // i-b2 ecommerce rank products by price
  await q("b2 product price ranks", "ecommerce", `
SELECT name, price,
       row_number() OVER (ORDER BY price) AS rn,
       rank()       OVER (ORDER BY price) AS rnk,
       dense_rank() OVER (ORDER BY price) AS drnk
FROM products
ORDER BY price, product_id
LIMIT 12;`);

  // i-b3 banking row_number account 1 ledger
  await q("b3 account 1 ledger numbering", "banking", `
SELECT txn_id, occurred_at, txn_type, amount,
       row_number() OVER (ORDER BY occurred_at, txn_id) AS entry_no
FROM transactions
WHERE account_id = 1
ORDER BY entry_no
LIMIT 8;`);

  // i-b4 university course capacity ranks
  await q("b4 capacity ranks", "university", `
SELECT code, title, capacity,
       rank() OVER (ORDER BY capacity DESC) AS size_rank
FROM courses
ORDER BY size_rank, code
LIMIT 12;`);

  // i-i1 hr top-2 per dept
  await q("i1 top2 per dept", "hr", `
SELECT department, employee, job_title, salary
FROM (SELECT d.name AS department,
             e.first_name || ' ' || e.last_name AS employee,
             e.job_title,
             e.salary,
             row_number() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rn
      FROM employees e
      JOIN departments d ON d.dept_id = e.dept_id
      WHERE e.terminated IS NULL) ranked
WHERE rn <= 2
ORDER BY department, rn;`);

  // i-i2 banking running total account 25
  await q("i2 account 25 running total", "banking", `
SELECT occurred_at, txn_type, amount,
       round(sum(CASE WHEN txn_type IN ('deposit','transfer_in') THEN amount ELSE -amount END)
             OVER (ORDER BY occurred_at, txn_id), 2) AS running_balance,
       balance_after
FROM transactions
WHERE account_id = 25
ORDER BY occurred_at, txn_id;`);

  // i-i3 hr raises >= 20000
  await q("i3 raises >= 20000", "hr", `
SELECT e.first_name || ' ' || e.last_name AS employee,
       s.effective,
       lag(s.amount) OVER w AS previous_amount,
       s.amount - lag(s.amount) OVER w AS raise
FROM salaries s
JOIN employees e ON e.employee_id = s.employee_id
WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)
ORDER BY raise DESC
LIMIT 10;`);

  // i-i4 university CS majors vs major avg
  await q("i4 CS majors vs major avg", "university", `
SELECT s.first_name || ' ' || s.last_name AS student,
       s.gpa,
       round(avg(s.gpa) OVER (PARTITION BY s.major_dept_id), 2) AS major_avg,
       s.gpa > avg(s.gpa) OVER (PARTITION BY s.major_dept_id) AS above_major_avg
FROM students s
WHERE s.major_dept_id = 1
ORDER BY s.gpa DESC, s.student_id;`);

  // i-a1 hr biggest raises with names
  await q("a1 biggest raises", "hr", `
SELECT employee, effective, previous_amount, raise
FROM (SELECT e.first_name || ' ' || e.last_name AS employee,
             s.effective,
             lag(s.amount) OVER w AS previous_amount,
             s.amount - lag(s.amount) OVER w AS raise
      FROM salaries s
      JOIN employees e ON e.employee_id = s.employee_id
      WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)) raises
WHERE raise IS NOT NULL
ORDER BY raise DESC, employee
LIMIT 3;`);

  // i-a2 banking biggest single drop per account
  await q("a2 biggest drop per account", "banking", `
WITH deltas AS (
  SELECT account_id, occurred_at, description,
         balance_after - lag(balance_after) OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id) AS delta
  FROM transactions
),
ranked AS (
  SELECT account_id, occurred_at, description, delta,
         row_number() OVER (PARTITION BY account_id ORDER BY delta, txn_id) AS rn
  FROM deltas
  WHERE delta IS NOT NULL
)
SELECT a.account_id, a.account_type, r.occurred_at, r.description, r.delta
FROM ranked r
JOIN accounts a ON a.account_id = r.account_id
WHERE r.rn = 1
ORDER BY r.delta, a.account_id;`);

  // i-a3 ecommerce each customer's second order
  await q("a3 second orders", "ecommerce", `
SELECT customer, order_id, order_date, total
FROM (SELECT cu.first_name || ' ' || cu.last_name AS customer,
             o.order_id, o.order_date, o.total,
             row_number() OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.order_id) AS rn
      FROM orders o
      JOIN customers cu ON cu.customer_id = o.customer_id) numbered
WHERE rn = 2
ORDER BY order_date, order_id
LIMIT 8;`);

  // i-a4 university retakes
  await q("a4 retakes", "university", `
WITH history AS (
  SELECT s.first_name || ' ' || s.last_name AS student,
         c.code AS course,
         e.term,
         e.grade,
         lag(e.grade) OVER w AS previous_grade
  FROM enrollments e
  JOIN students s ON s.student_id = e.student_id
  JOIN courses c ON c.course_id = e.course_id
  WINDOW w AS (PARTITION BY e.student_id, e.course_id ORDER BY e.term)
)
SELECT student, course, term, grade AS new_grade, previous_grade
FROM history
WHERE previous_grade IS NOT NULL
ORDER BY student;`);

  // labs
  await q("lab i-01 ecommerce top products", "ecommerce", `
SELECT name, price,
       row_number() OVER (ORDER BY price DESC, product_id) AS price_rank
FROM products
ORDER BY price_rank
LIMIT 5;`);

  await q("lab i-02 university top per major", "university", `
SELECT major, student, gpa
FROM (SELECT d.code AS major,
             s.first_name || ' ' || s.last_name AS student,
             s.gpa,
             row_number() OVER (PARTITION BY s.major_dept_id ORDER BY s.gpa DESC) AS rn
      FROM students s
      JOIN departments d ON d.dept_id = s.major_dept_id) ranked
WHERE rn = 1
ORDER BY major;`);

  await q("lab i-03 ecommerce product 6 review stars", "ecommerce", `
SELECT created_at, stars,
       lag(stars) OVER (ORDER BY created_at) AS previous_stars,
       stars - lag(stars) OVER (ORDER BY created_at) AS change
FROM reviews
WHERE product_id = 6
ORDER BY created_at;`);

  await q("lab i-04 ecommerce premium view", "ecommerce", `
DROP VIEW IF EXISTS premium_products;
CREATE VIEW premium_products AS
SELECT product_id, name, brand, price
FROM products
WHERE price >= 300;

SELECT name, price FROM premium_products ORDER BY price DESC, product_id LIMIT 6;`);

  // i-04 freshness demo
  await q("i-04 freshness", "hr", `
UPDATE employees SET salary = 78000 WHERE employee_id = 27;

SELECT employee, salary FROM current_employees_dummy;`);
}

main().catch((e) => {
  console.error("FAILED at step", step, e);
  process.exit(1);
});
