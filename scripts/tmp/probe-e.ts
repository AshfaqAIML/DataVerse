/**
 * Probe script for Part E authoring — checks the real PGlite outputs for the
 * queries planned in lessons/exercises so nothing exceeds 15 rows and error
 * messages are captured exactly.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

async function make(dataset: string | null): Promise<PGlite> {
  const db = new PGlite();
  await db.exec("SELECT 1");
  if (dataset) await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  return db;
}

function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return v.toISOString();
  return String(v);
}

async function q(db: PGlite, label: string, sql: string) {
  try {
    const res = await db.query(sql as any);
    const cols = res.fields.map((f: any) => f.name);
    console.log(`\n### ${label}`);
    console.log("cols:", JSON.stringify(cols));
    console.log("rows:", res.rows.length);
    for (const r of res.rows) {
      console.log("  ", JSON.stringify(cols.map((c: any) => cell(r[c]))));
    }
  } catch (err: any) {
    console.log(`\n### ${label}  --> ERROR`);
    console.log(String(err?.message ?? err));
  }
}

/* ---------------- e-01 hospital: aggregate functions ---------------- */
const hosp = await make("hospital");
await q(hosp, "e01 count/min/max lab_results", `
  SELECT count(*) AS total_results,
         min(result_value) AS lowest,
         max(result_value) AS highest
  FROM lab_results;`);
await q(hosp, "e01 count(*) vs count(bill_total)", `
  SELECT count(*) AS all_admissions,
         count(bill_total) AS billed,
         count(*) - count(bill_total) AS still_open
  FROM admissions;`);
await q(hosp, "e01 avg + round bill", `
  SELECT round(avg(bill_total), 2) AS avg_bill,
         sum(bill_total) AS total_billed
  FROM admissions;`);
await q(hosp, "e01 avg raw (no round)", `
  SELECT avg(bill_total) AS avg_bill_raw FROM admissions;`);
await q(hosp, "e01 count distinct test_name", `
  SELECT count(DISTINCT test_name) AS different_tests
  FROM lab_results;`);
await q(hosp, "e01 min/max with names", `
  SELECT min(admitted_at) AS first_admission,
         max(admitted_at) AS latest_admission
  FROM admissions;`);
await q(hosp, "e01 empty-input aggregates", `
  SELECT count(*) AS n, count(result_value) AS nvals, min(result_value) AS lo
  FROM lab_results WHERE result_id < 0;`);

/* ---------------- e-02 university: GROUP BY ---------------- */
const uni = await make("university");
await q(uni, "e02 enrollments per term", `
  SELECT term, count(*) AS enrollments
  FROM enrollments
  GROUP BY term
  ORDER BY term;`);
await q(uni, "e02 courses per dept (multi-col)", `
  SELECT dept_id, count(*) AS courses, sum(credits) AS credits
  FROM courses
  GROUP BY dept_id
  ORDER BY dept_id;`);
await q(uni, "e02 term+grade group (NULL group)", `
  SELECT term, grade, count(*) AS n
  FROM enrollments
  GROUP BY term, grade
  ORDER BY term, grade NULLS LAST
  LIMIT 15;`);
await q(uni, "e02 GROUP BY error", `
  SELECT term, count(*) AS n, grade
  FROM enrollments
  GROUP BY term;`);
await q(uni, "e02 expression group: left(term,4)", `
  SELECT left(term, 4) AS academic_year, count(*) AS enrollments
  FROM enrollments
  GROUP BY left(term, 4)
  ORDER BY academic_year;`);

const ecom = await make("ecommerce");
await q(ecom, "e02 expression group: to_char month (orders 2026)", `
  SELECT to_char(order_date, 'YYYY-MM') AS month, count(*) AS orders
  FROM orders
  WHERE order_date >= TIMESTAMP '2026-01-01'
  GROUP BY to_char(order_date, 'YYYY-MM')
  ORDER BY month;`);
await q(ecom, "e02 expression group: city || state", `
  SELECT city || ', ' || state AS location, count(*) AS customers
  FROM customers
  GROUP BY city || ', ' || state
  ORDER BY customers DESC, location
  LIMIT 8;`);
await q(ecom, "e02 status counts", `
  SELECT status, count(*) AS orders, sum(total) AS revenue
  FROM orders
  GROUP BY status
  ORDER BY status;`);

/* ---------------- e-03 hr: HAVING ---------------- */
const hr = await make("hr");
await q(hr, "e03 headcount + avg per dept", `
  SELECT dept_id, count(*) AS headcount, round(avg(salary), 2) AS avg_salary
  FROM employees
  GROUP BY dept_id
  ORDER BY dept_id;`);
await q(hr, "e03 HAVING avg > 150000", `
  SELECT dept_id, count(*) AS headcount, round(avg(salary), 2) AS avg_salary
  FROM employees
  GROUP BY dept_id
  HAVING avg(salary) > 150000
  ORDER BY dept_id;`);
await q(hr, "e03 WHERE current + HAVING", `
  SELECT dept_id, count(*) AS current_staff, round(avg(salary), 2) AS avg_salary
  FROM employees
  WHERE terminated IS NULL
  GROUP BY dept_id
  HAVING count(*) >= 4
  ORDER BY dept_id;`);
await q(hr, "e03 HAVING alias error", `
  SELECT dept_id, round(avg(salary), 2) AS avg_salary
  FROM employees
  GROUP BY dept_id
  HAVING avg_salary > 150000
  ORDER BY dept_id;`);
await q(hr, "e03 WHERE on aggregate error", `
  SELECT dept_id, avg(salary) AS avg_salary
  FROM employees
  GROUP BY dept_id
  WHERE avg(salary) > 150000
  ORDER BY dept_id;`);
await q(hr, "e03 min/max salary per dept", `
  SELECT dept_id, min(salary) AS lowest, max(salary) AS highest
  FROM employees
  GROUP BY dept_id
  ORDER BY dept_id;`);

/* ---------------- e-04 banking: FILTER ---------------- */
const bank = await make("banking");
await q(bank, "e04 FILTER counts all", `
  SELECT count(*) AS all_movements,
         count(*) FILTER (WHERE txn_type = 'deposit') AS deposits,
         count(*) FILTER (WHERE txn_type = 'withdrawal') AS withdrawals,
         count(*) FILTER (WHERE txn_type = 'fee') AS fees
  FROM transactions;`);
await q(bank, "e04 FILTER sums per account", `
  SELECT account_id,
         count(*) AS movements,
         round(sum(amount) FILTER (WHERE txn_type IN ('deposit', 'transfer_in')), 2) AS money_in,
         round(sum(amount) FILTER (WHERE txn_type IN ('withdrawal', 'transfer_out', 'fee')), 2) AS money_out
  FROM transactions
  GROUP BY account_id
  ORDER BY account_id;`);
await q(bank, "e04 SUM(CASE) equivalent", `
  SELECT sum(CASE WHEN txn_type = 'deposit' THEN amount ELSE 0 END) AS deposits,
         sum(CASE WHEN txn_type = 'fee' THEN amount ELSE 0 END) AS fees
  FROM transactions;`);
await q(bank, "e04 channel counts", `
  SELECT channel, count(*) AS movements
  FROM transactions
  GROUP BY channel
  ORDER BY channel;`);

/* ---------------- e-05 retail: pitfalls ---------------- */
const retail = await make("retail");
await q(retail, "e05 int division trap", `
  SELECT store_id,
         sum(on_hand) AS units_on_hand,
         sum(reorder_level) AS units_wanted,
         sum(on_hand) * 100 / sum(reorder_level) AS coverage_pct_broken,
         round(sum(on_hand) * 100.0 / sum(reorder_level), 1) AS coverage_pct
  FROM inventory
  GROUP BY store_id
  ORDER BY store_id;`);
await q(retail, "e05 category counts + round avg price", `
  SELECT category, count(*) AS products,
         round(avg(price), 2) AS avg_price
  FROM products
  GROUP BY category
  ORDER BY category;`);
await q(retail, "e05 NULL group (expected_on)", `
  SELECT expected_on, count(*) AS orders
  FROM purchase_orders
  GROUP BY expected_on
  ORDER BY orders DESC
  LIMIT 8;`);
await q(retail, "e05 avg margin per category with 100.0", `
  SELECT category,
         round(avg((price - cost) * 100.0 / cost), 1) AS avg_margin_pct
  FROM products
  GROUP BY category
  ORDER BY avg_margin_pct DESC;`);
await q(retail, "e05 int trap without 100.0 (margin)", `
  SELECT category,
         avg((price - cost) * 100 / cost) AS avg_margin_broken
  FROM products
  GROUP BY category
  ORDER BY category;`);

/* ---------------- exercise probes ---------------- */
await q(ecom, "ex b1 reviews summary", `
  SELECT count(*) AS total_reviews, round(avg(stars), 2) AS avg_stars,
         max(stars) AS best, min(stars) AS worst
  FROM reviews;`);
await q(uni, "ex b2 enrollments per term", `
  SELECT term, count(*) AS enrollments
  FROM enrollments
  GROUP BY term
  ORDER BY term;`);
await q(hosp, "ex b3 admissions per dept avg bill", `
  SELECT dept_id, count(*) AS admissions, round(avg(bill_total), 2) AS avg_bill
  FROM admissions
  GROUP BY dept_id
  ORDER BY dept_id;`);
await q(bank, "ex b4 txn type counts", `
  SELECT txn_type, count(*) AS movements, sum(amount) AS total_amount
  FROM transactions
  GROUP BY txn_type
  ORDER BY movements DESC, txn_type;`);
await q(hr, "ex i1 dept avg current > 160000", `
  SELECT dept_id, count(*) AS current_staff, round(avg(salary), 2) AS avg_salary
  FROM employees
  WHERE terminated IS NULL
  GROUP BY dept_id
  HAVING avg(salary) > 160000
  ORDER BY avg_salary DESC;`);
await q(bank, "ex i2 in/out/net per account", `
  SELECT account_id,
         round(sum(amount) FILTER (WHERE txn_type IN ('deposit','transfer_in')), 2) AS money_in,
         round(sum(amount) FILTER (WHERE txn_type IN ('withdrawal','transfer_out','fee')), 2) AS money_out,
         round(sum(amount) FILTER (WHERE txn_type IN ('deposit','transfer_in'))
             - sum(amount) FILTER (WHERE txn_type IN ('withdrawal','transfer_out','fee')), 2) AS net_change
  FROM transactions
  GROUP BY account_id
  ORDER BY account_id;`);
await q(retail, "ex i3 coverage per store", `
  SELECT store_id, sum(on_hand) AS units_on_hand, sum(reorder_level) AS reorder_floor,
         round(sum(on_hand) * 100.0 / sum(reorder_level), 1) AS coverage_pct
  FROM inventory
  GROUP BY store_id
  ORDER BY store_id;`);
await q(ecom, "ex i4 monthly delivered 2026", `
  SELECT to_char(order_date, 'YYYY-MM') AS month, count(*) AS orders, sum(total) AS revenue
  FROM orders
  WHERE status = 'delivered' AND order_date >= TIMESTAMP '2026-01-01'
  GROUP BY to_char(order_date, 'YYYY-MM')
  ORDER BY month;`);
await q(uni, "ex a1 per term report", `
  SELECT term,
         count(*) AS enrollments,
         count(*) FILTER (WHERE grade = 'A') AS a_grades,
         count(*) FILTER (WHERE grade IS NULL) AS in_progress
  FROM enrollments
  GROUP BY term
  ORDER BY term;`);
await q(ecom, "ex a2 customer spend >=3 orders", `
  SELECT customer_id,
         count(*) AS orders,
         round(sum(total) FILTER (WHERE status <> 'cancelled'), 2) AS real_revenue
  FROM orders
  GROUP BY customer_id
  HAVING count(*) >= 3
  ORDER BY customer_id;`);
await q(hosp, "ex a3 doctor workload >= 3", `
  SELECT doctor_id,
         count(*) AS admissions,
         round(avg(bill_total), 2) AS avg_bill,
         count(*) FILTER (WHERE discharged_at IS NULL) AS still_open
  FROM admissions
  GROUP BY doctor_id
  HAVING count(*) >= 3
  ORDER BY doctor_id;`);
await q(bank, "ex a4 busy accounts >= 10 txns", `
  SELECT account_id,
         count(*) AS movements,
         round(sum(amount) FILTER (WHERE txn_type IN ('deposit','transfer_in')), 2) AS money_in,
         round(sum(amount) FILTER (WHERE txn_type IN ('withdrawal','transfer_out','fee')), 2) AS money_out,
         round(sum(amount) FILTER (WHERE txn_type IN ('deposit','transfer_in'))
             - sum(amount) FILTER (WHERE txn_type IN ('withdrawal','transfer_out','fee')), 2) AS net_change
  FROM transactions
  GROUP BY account_id
  HAVING count(*) >= 10
  ORDER BY account_id;`);

/* e-06 lab probes */
await q(hr, "e06 dept metrics lab", `
  SELECT dept_id, count(*) AS headcount, round(avg(salary), 2) AS avg_salary,
         max(salary) AS top_salary
  FROM employees
  WHERE terminated IS NULL
  GROUP BY dept_id
  ORDER BY avg_salary DESC;`);
await q(ecom, "e06 monthly all-2026 lab", `
  SELECT to_char(order_date, 'YYYY-MM') AS month,
         count(*) AS orders,
         count(*) FILTER (WHERE status = 'cancelled') AS cancelled,
         round(sum(total) FILTER (WHERE status <> 'cancelled'), 2) AS revenue
  FROM orders
  WHERE order_date >= TIMESTAMP '2026-01-01'
  GROUP BY to_char(order_date, 'YYYY-MM')
  ORDER BY month;`);
await q(bank, "e06 fee share lab", `
  SELECT channel,
         count(*) AS movements,
         round(100.0 * count(*) FILTER (WHERE txn_type = 'fee') / count(*), 1) AS fee_pct
  FROM transactions
  GROUP BY channel
  ORDER BY channel;`);

console.log("\n=== probes done ===");
process.exit(0);
