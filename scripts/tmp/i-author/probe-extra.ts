/** Scratch probe for Part I authoring — extra checks. Not part of the app. */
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
  const ms = d.getUTMilliseconds();
  if (h === "00" && mi === "00" && s === "00" && ms === 0) return date;
  let time = `${h}:${mi}:${s}`;
  if (ms !== 0) time += `.${String(ms).padStart(3, "0")}`;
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

async function run(db: PGlite, label: string, sql: string) {
  const stmts = sql.split(";").map((s) => s.trim()).filter(Boolean);
  let last: any = null;
  try {
    for (const st of stmts) last = (await db.exec(st)).at(-1);
    const cols: string[] = last?.fields?.map((f: any) => f.name) ?? [];
    console.log(`\n== ${label} == [${cols.join(", ")}] cmd=${last?.command} rows=${last?.rows?.length ?? 0}`);
    for (const r of (last?.rows ?? []).slice(0, 20)) {
      console.log("  ", JSON.stringify(cols.map((c) => cell((r as any)[c]))));
    }
  } catch (e: any) {
    console.log(`\n== ${label} == ERROR: ${String(e?.message)}`);
  }
}

const hr = new PGlite();
await hr.exec("SELECT 1");
await hr.exec(RESET);
await hr.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));

// 1. rank() without ORDER BY
await run(hr, "rank no order", `SELECT employee_id, rank() OVER () FROM employees LIMIT 3;`);

// 2. i-04: views list after creating two views and dropping one
await run(hr, "v1 create", `CREATE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
await run(hr, "v4 list 5", `SELECT employee_id, first_name || ' ' || last_name AS employee, job_title
FROM current_employees
ORDER BY employee_id
LIMIT 5;`);
await run(hr, "or-replace is_remote", `CREATE OR REPLACE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary,
       is_remote
FROM employees
WHERE terminated IS NULL;`);
await run(hr, "v3b or-replace dropping col (expect error)", `CREATE OR REPLACE VIEW current_employees AS
SELECT employee_id, first_name, last_name, dept_id, job_title, hire_date, salary
FROM employees
WHERE terminated IS NULL;`);
await run(hr, "dir create", `CREATE VIEW employee_directory AS
SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       d.name AS department,
       d.location,
       e.salary
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL;`);
await run(hr, "drop dir + list", `DROP VIEW employee_directory;

SELECT table_name FROM information_schema.views
WHERE table_schema = 'public'
ORDER BY table_name;`);

// 3. i-02 lab (university) with NULLS LAST
const uni = new PGlite();
await uni.exec("SELECT 1");
await uni.exec(RESET);
await uni.exec(readFileSync("public/sql-lab/datasets/university.sql", "utf8"));
await run(uni, "i-02 lab top per major", `
SELECT major, student, gpa
FROM (SELECT d.code AS major,
             s.first_name || ' ' || s.last_name AS student,
             s.gpa,
             row_number() OVER (PARTITION BY s.major_dept_id
                                ORDER BY s.gpa DESC NULLS LAST) AS rn
      FROM students s
      JOIN departments d ON d.dept_id = s.major_dept_id) ranked
WHERE rn = 1
ORDER BY major;`);

// 4. project queries on banking
const bank = new PGlite();
await bank.exec("SELECT 1");
await bank.exec(RESET);
await bank.exec(readFileSync("public/sql-lab/datasets/banking.sql", "utf8"));
await run(bank, "project A per-account review", `
WITH ledger AS (
  SELECT account_id, occurred_at, txn_id, balance_after,
         balance_after - lag(balance_after) OVER w AS delta
  FROM transactions
  WINDOW w AS (PARTITION BY account_id ORDER BY occurred_at, txn_id)
)
SELECT DISTINCT
       l.account_id,
       a.account_type,
       count(*) OVER (PARTITION BY l.account_id) AS transactions,
       first_value(balance_after) OVER (PARTITION BY l.account_id ORDER BY occurred_at, txn_id
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS opening_balance,
       last_value(balance_after) OVER (PARTITION BY l.account_id ORDER BY occurred_at, txn_id
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS closing_balance,
       min(delta) OVER (PARTITION BY l.account_id) AS biggest_drop
FROM ledger l
JOIN accounts a ON a.account_id = l.account_id
ORDER BY biggest_drop NULLS LAST, l.account_id;`);
await run(bank, "project B audit mismatches", `
WITH ledger AS (
  SELECT txn_id, account_id, balance_after,
         round(sum(CASE WHEN txn_type IN ('deposit','transfer_in') THEN amount ELSE -amount END)
               OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id), 2) AS running_net
  FROM transactions
)
SELECT txn_id, account_id, running_net, balance_after
FROM ledger
WHERE running_net <> balance_after
ORDER BY account_id, txn_id
LIMIT 15;`);
await run(bank, "project C view + select", `
CREATE OR REPLACE VIEW ops_account_review AS
WITH ledger AS (
  SELECT account_id, occurred_at, txn_id, balance_after,
         balance_after - lag(balance_after) OVER w AS delta
  FROM transactions
  WINDOW w AS (PARTITION BY account_id ORDER BY occurred_at, txn_id)
)
SELECT DISTINCT
       l.account_id,
       a.account_type,
       count(*) OVER (PARTITION BY l.account_id) AS transactions,
       first_value(balance_after) OVER (PARTITION BY l.account_id ORDER BY occurred_at, txn_id
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS opening_balance,
       last_value(balance_after) OVER (PARTITION BY l.account_id ORDER BY occurred_at, txn_id
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS closing_balance,
       min(delta) OVER (PARTITION BY l.account_id) AS biggest_drop
FROM ledger l
JOIN accounts a ON a.account_id = l.account_id;

SELECT account_id, account_type, biggest_drop
FROM ops_account_review
ORDER BY biggest_drop NULLS LAST, account_id;`);

// 5. i-a2 with txn_id tiebreak
await run(bank, "a2 tiebreak", `
WITH deltas AS (
  SELECT txn_id, account_id, occurred_at, description,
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
