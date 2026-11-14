/**
 * Prototype scratch for Part I authoring — NOT part of the app.
 * Run: bun agent-ctx/proto-i.ts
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
  /* ---------- 1. scratch: EXPLAIN + index behavior ---------- */
  {
    const db = new PGlite();
    await db.exec("SELECT 1");
    const build = `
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
ANALYZE demo_events;`;
    const t0 = Date.now();
    await db.exec(build);
    console.log(`build 100k rows: ${Date.now() - t0}ms`);

    const p1 = await db.query(`EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    console.log("PLAN (no index):", JSON.stringify(p1.rows));
    console.log("command:", p1.command);

    await db.exec("CREATE INDEX demo_events_event_code_idx ON demo_events (event_code);");
    const p2 = await db.query(`EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    console.log("PLAN (after index):", JSON.stringify(p2.rows));

    // pk lookup
    const p3 = await db.query(`EXPLAIN SELECT * FROM demo_events WHERE event_id = 42420`);
    console.log("PLAN (pk):", JSON.stringify(p3.rows));

    // function on column
    const p4 = await db.query(`EXPLAIN SELECT * FROM demo_events WHERE upper(event_code) = 'E-42420'`);
    console.log("PLAN (upper()):", JSON.stringify(p4.rows));

    // LIKE leading wildcard
    const p5 = await db.query(`EXPLAIN SELECT * FROM demo_events WHERE event_code LIKE '%42420'`);
    console.log("PLAN (LIKE %x):", JSON.stringify(p5.rows));

    // LIKE anchored
    const p6 = await db.query(`EXPLAIN SELECT * FROM demo_events WHERE event_code LIKE 'E-424%'`);
    console.log("PLAN (LIKE x%):", JSON.stringify(p6.rows));

    // a range that returns many rows
    const p7 = await db.query(`EXPLAIN SELECT count(*) FROM demo_events WHERE event_id BETWEEN 1 AND 50000`);
    console.log("PLAN (range half table):", JSON.stringify(p7.rows));

    // exact cost lines as text
    const r = await db.query<{ "QUERY PLAN": string }>(`EXPLAIN SELECT * FROM demo_events WHERE event_code = 'E-42420'`);
    for (const row of r.rows) console.log("  line:", JSON.stringify(row["QUERY PLAN"]));
  }

  /* ---------- 2. errors ---------- */
  {
    const db = new PGlite();
    await db.exec(RESET);
    await db.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
    try {
      await db.exec(`SELECT first_name, salary FROM employees WHERE row_number() OVER (ORDER BY salary DESC) <= 3`);
    } catch (e: any) {
      console.log("ERR window-in-where:", JSON.stringify(String(e.message)));
    }
    try {
      await db.exec(`CREATE VIEW current_employees AS SELECT * FROM employees`);
      await db.exec(`CREATE VIEW current_employees AS SELECT * FROM employees`);
    } catch (e: any) {
      console.log("ERR dup view:", JSON.stringify(String(e.message)));
    }
    try {
      await db.exec(`SELECT * FROM nope`);
    } catch (e: any) {
      console.log("ERR nope:", JSON.stringify(String(e.message)));
    }
  }

  /* ---------- 3. hr ranking prototypes ---------- */
  {
    const db = new PGlite();
    await db.exec(RESET);
    await db.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
    const q = async (label: string, sql: string) => {
      const res = await db.query(sql);
      const cols = res.fields.map((f: any) => f.name);
      console.log(`\n== ${label} == [${cols.join(", ")}] cmd=${res.command}`);
      for (const r of res.rows.slice(0, 16)) {
        console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
      }
    };
    await q("salary ladder", `
SELECT employee_id, first_name || ' ' || last_name AS employee, salary,
       row_number() OVER (ORDER BY salary DESC) AS rn
FROM employees
WHERE terminated IS NULL
ORDER BY rn
LIMIT 6;`);
    await q("rating ties 2025-H2", `
SELECT employee_id, rating,
       row_number() OVER (ORDER BY rating DESC) AS rn,
       rank()       OVER (ORDER BY rating DESC) AS rnk,
       dense_rank() OVER (ORDER BY rating DESC) AS drnk
FROM performance_reviews
WHERE review_cycle = '2025-H2'
ORDER BY rn;`);
    await q("avg beside rows", `
SELECT first_name || ' ' || e.last_name AS employee, e.salary,
       round(avg(e.salary) OVER (), 2) AS company_avg
FROM employees e
WHERE e.terminated IS NULL
ORDER BY e.salary DESC
LIMIT 5;`);
    await q("GROUP BY version", `
SELECT round(avg(salary), 2) AS company_avg
FROM employees
WHERE terminated IS NULL;`);
    await q("top 3 via subquery", `
SELECT employee
FROM (SELECT first_name || ' ' || last_name AS employee,
             row_number() OVER (ORDER BY salary DESC) AS rn
      FROM employees
      WHERE terminated IS NULL) ranked
WHERE rn <= 3
ORDER BY rn;`);
    await q("rank per dept", `
SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       rank() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY d.name, dept_rank
LIMIT 12;`);
    await q("dept payroll beside rows", `
SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       sum(e.salary) OVER (PARTITION BY e.dept_id) AS dept_payroll
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY d.name, e.salary DESC
LIMIT 10;`);
    await q("percent of payroll", `
SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       round(100 * e.salary / sum(e.salary) OVER (PARTITION BY e.dept_id), 1) AS pct_of_payroll
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY d.name, pct_of_payroll DESC
LIMIT 10;`);
    await q("lag salary raises", `
SELECT employee_id, effective, amount,
       lag(amount) OVER (PARTITION BY employee_id ORDER BY effective) AS prev_amount,
       amount - lag(amount) OVER (PARTITION BY employee_id ORDER BY effective) AS raise
FROM salaries
WHERE employee_id IN (1, 2, 3)
ORDER BY employee_id, effective;`);
    await q("ntile pay bands", `
SELECT first_name || ' ' || last_name AS employee, salary,
       ntile(4) OVER (ORDER BY salary) AS pay_band
FROM employees
WHERE terminated IS NULL
ORDER BY pay_band, salary DESC
LIMIT 12;`);
    await q("first_value/last_value on emp 1 salaries", `
SELECT effective, amount,
       first_value(amount) OVER w AS first_salary,
       last_value(amount) OVER w AS last_salary
FROM salaries
WHERE employee_id = 1
WINDOW w AS (ORDER BY effective ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING);`);
    await q("last_value default frame", `
SELECT effective, amount,
       last_value(amount) OVER (ORDER BY effective) AS last_salary_default
FROM salaries
WHERE employee_id = 1
ORDER BY effective;`);
  }

  /* ---------- 4. banking prototypes ---------- */
  {
    const db = new PGlite();
    await db.exec(RESET);
    await db.exec(readFileSync("public/sql-lab/datasets/banking.sql", "utf8"));
    const q = async (label: string, sql: string) => {
      const res = await db.query(sql);
      const cols = res.fields.map((f: any) => f.name);
      console.log(`\n== ${label} == [${cols.join(", ")}] cmd=${res.command}`);
      for (const r of res.rows.slice(0, 16)) {
        console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
      }
    };
    await q("account 22 ledger with lag delta", `
SELECT txn_id, occurred_at, txn_type, amount, balance_after,
       balance_after - lag(balance_after) OVER (ORDER BY occurred_at) AS delta
FROM transactions
WHERE account_id = 22
ORDER BY occurred_at;`);
    await q("account 22 running total vs stored", `
SELECT txn_id, occurred_at,
       round(sum(CASE WHEN txn_type IN ('deposit','transfer_in') THEN amount ELSE -amount END)
             OVER (ORDER BY occurred_at), 2) AS computed_balance,
       balance_after
FROM transactions
WHERE account_id = 22
ORDER BY occurred_at;`);
    await q("mismatch audit", `
WITH ledger AS (
  SELECT txn_id, account_id,
         round(sum(CASE WHEN txn_type IN ('deposit','transfer_in') THEN amount ELSE -amount END)
               OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id), 2) AS computed_balance,
         balance_after
  FROM transactions
)
SELECT txn_id, account_id, computed_balance, balance_after
FROM ledger
WHERE computed_balance <> balance_after;`);
    await q("account 22 first/last value", `
SELECT txn_id, occurred_at, amount, balance_after,
       first_value(balance_after) OVER w AS opening_balance,
       last_value(balance_after) OVER w AS closing_balance
FROM transactions
WHERE account_id = 22
WINDOW w AS (ORDER BY occurred_at ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)
ORDER BY occurred_at
LIMIT 6;`);
    await q("biggest balance drop per account (first pass)", `
SELECT account_id, occurred_at, description,
       balance_after - lag(balance_at) OVER () AS x
FROM transactions LIMIT 0`);
  }

  /* ---------- 5. views on hr ---------- */
  {
    const db = new PGlite();
    await db.exec(RESET);
    await db.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
    const q = async (label: string, sql: string) => {
      try {
        const res = await db.query(sql);
        const cols = res.fields.map((f: any) => f.name);
        console.log(`\n== ${label} == [${cols.join(", ")}] cmd=${res.command}`);
        for (const r of res.rows.slice(0, 12)) {
          console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
        }
      } catch (e: any) {
        console.log(`\n== ${label} == ERROR: ${e.message}`);
      }
    };
    await q("create view", `CREATE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
    await q("query the view", `SELECT count(*) AS current_staff FROM current_employees;`);
    await q("or replace", `CREATE OR REPLACE VIEW current_employees AS
SELECT employee_id,
       first_name || ' ' || last_name AS employee,
       dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
    await q("query or-replaced view", `SELECT employee, job_title FROM current_employees ORDER BY employee_id LIMIT 5;`);
    await q("view over a join", `CREATE VIEW employee_directory AS
SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       d.name AS department,
       d.location,
       e.salary
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL;`);
    await q("query directory", `SELECT department, count(*) AS headcount
FROM employee_directory
GROUP BY department
ORDER BY headcount DESC, department;`);
    await q("directory ranked", `SELECT employee, department, salary,
       rank() OVER (ORDER BY salary DESC) AS pay_rank
FROM employee_directory
ORDER BY pay_rank
LIMIT 5;`);
    await q("list views", `SELECT table_name FROM information_schema.views WHERE table_schema = 'public' ORDER BY table_name;`);
    await q("drop view", `DROP VIEW employee_directory;`);
    await q("views now", `SELECT table_name FROM information_schema.views WHERE table_schema = 'public' ORDER BY table_name;`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
