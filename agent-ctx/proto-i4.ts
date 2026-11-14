/**
 * Prototype scratch for Part I — round 4 (final checks).
 * Run: bun agent-ctx/proto-i4.ts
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
  /* i-04 view lesson flow with proper statement splitting */
  {
    const db = new PGlite();
    await db.exec("SELECT 1");
    await db.exec(RESET);
    await db.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
    const q = async (label: string, sql: string) => {
      const stmts = sql.split(";").map((s) => s.trim()).filter(Boolean);
      let last: any = null;
      try {
        for (const st of stmts) last = (await db.exec(st)).at(-1);
        const cols = last ? last.fields.map((f: any) => f.name) : [];
        console.log(`\n== ${label} == [${cols.join(", ")}] cmd=${last?.command} rows=${last?.rows?.length ?? 0}`);
        for (const r of (last?.rows ?? []).slice(0, 12)) {
          console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
        }
      } catch (e: any) {
        console.log(`\n== ${label} == ERROR: ${e.message}`);
      }
    };
    await q("v1 create", `CREATE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
    await q("v2 count", `SELECT count(*) AS current_staff FROM current_employees;`);
    await q("v3 or replace (append is_remote)", `CREATE OR REPLACE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary,
       is_remote
FROM employees
WHERE terminated IS NULL;`);
    await q("v4 query replaced", `SELECT employee_id, first_name || ' ' || last_name AS employee,
       job_title, salary, is_remote
FROM current_employees
ORDER BY employee_id
LIMIT 5;`);
    await q("v5 freshness", `UPDATE employees SET salary = 78000 WHERE employee_id = 27;

SELECT employee_id, first_name || ' ' || last_name AS employee, job_title, salary
FROM current_employees
WHERE employee_id = 27;`);
    await q("v6 drop + list", `DROP VIEW current_employees;

SELECT table_name FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;`);

    // lab on ecommerce
    const db2 = new PGlite();
    await db2.exec("SELECT 1");
    await db2.exec(RESET);
    await db2.exec(readFileSync("public/sql-lab/datasets/ecommerce.sql", "utf8"));
    const labSql = `
DROP VIEW IF EXISTS premium_products;
CREATE VIEW premium_products AS
SELECT product_id, name, brand, price
FROM products
WHERE price >= 300;

SELECT name, price FROM premium_products ORDER BY price DESC, product_id LIMIT 6;`;
    let last: any = null;
    for (const st of labSql.split(";").map((s) => s.trim()).filter(Boolean)) {
      last = (await db2.exec(st)).at(-1);
    }
    const cols = last.fields.map((f: any) => f.name);
    console.log(`\n== lab i-04 (ecommerce) == [${cols.join(", ")}]`);
    for (const r of last.rows) console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
  }

  /* i-01 ties with tiebreaker + i-02 lanes */
  const hr = new PGlite();
  await hr.exec("SELECT 1");
  await hr.exec(RESET);
  await hr.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
  const hrq = async (label: string, sql: string) => {
    const res = await hr.query(sql);
    const cols = res.fields.map((f: any) => f.name);
    console.log(`\n== ${label} == [${cols.join(", ")}] rows=${res.rows.length}`);
    for (const r of res.rows.slice(0, 16)) {
      console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
    }
  };
  await hrq("ties tiebroken", `
SELECT employee_id, rating,
       row_number() OVER (ORDER BY rating DESC, employee_id) AS rn,
       rank()       OVER (ORDER BY rating DESC) AS rnk,
       dense_rank() OVER (ORDER BY rating DESC) AS drnk
FROM performance_reviews
WHERE review_cycle = '2025-H2'
ORDER BY rn
LIMIT 15;`);
  await hrq("lanes", `
SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       rank() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
  AND d.name IN ('Sales', 'Product', 'Marketing')
ORDER BY d.name, dept_rank;`);
  await hrq("group payroll", `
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
