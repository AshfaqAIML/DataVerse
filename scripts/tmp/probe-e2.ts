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
    console.log(`\n### ${label}  (${res.rows.length} rows)`);
    console.log("cols:", JSON.stringify(cols));
    for (const r of res.rows) console.log("  ", JSON.stringify(cols.map((c: any) => cell(r[c]))));
  } catch (err: any) {
    console.log(`\n### ${label}  --> ERROR`);
    console.log(String(err?.message ?? err));
  }
}

const uni = await make("university");
await q(uni, "e02 professors dept x title", `
  SELECT dept_id, title, count(*) AS professors
  FROM professors
  GROUP BY dept_id, title
  ORDER BY dept_id, title;`);
await q(uni, "e05 NULL group grades", `
  SELECT grade, count(*) AS enrollments
  FROM enrollments
  GROUP BY grade
  ORDER BY grade NULLS LAST;`);
await q(uni, "e06 lab4 a-rate per course >= 3", `
  SELECT course_id,
         count(*) AS enrollments,
         count(*) FILTER (WHERE grade = 'A') AS a_grades,
         round(100.0 * count(*) FILTER (WHERE grade = 'A') / count(*), 1) AS a_rate_pct
  FROM enrollments
  GROUP BY course_id
  HAVING count(*) >= 3
  ORDER BY course_id;`);

const ecom = await make("ecommerce");
await q(ecom, "ex b1 reviews summary", `
  SELECT count(*) AS total_reviews,
         round(avg(stars), 2) AS avg_stars,
         max(stars) AS best,
         min(stars) AS worst
  FROM reviews;`);
await q(ecom, "e02 city || state full", `
  SELECT city || ', ' || state AS location, count(*) AS customers
  FROM customers
  GROUP BY city || ', ' || state
  ORDER BY customers DESC, location;`);

const hosp = await make("hospital");
await q(hosp, "ex b3 admissions per dept", `
  SELECT dept_id, count(*) AS admissions, round(avg(bill_total), 2) AS avg_bill
  FROM admissions
  GROUP BY dept_id
  ORDER BY dept_id;`);
await q(hosp, "e01 lab abnormal summary", `
  SELECT count(*) AS abnormal_results,
         round(avg(result_value), 2) AS avg_value,
         min(result_value) AS lowest,
         max(result_value) AS highest
  FROM lab_results
  WHERE is_abnormal = true;`);
await q(hosp, "e01 avg raw vs round", `
  SELECT avg(bill_total) AS avg_raw, round(avg(bill_total), 2) AS avg_2dp
  FROM admissions;`);

const bank = await make("banking");
await q(bank, "ex b4 txn type counts", `
  SELECT txn_type, count(*) AS movements, sum(amount) AS total_amount
  FROM transactions
  GROUP BY txn_type
  ORDER BY movements DESC, txn_type;`);
await q(bank, "e04 lab fees per account", `
  SELECT account_id,
         count(*) AS movements,
         count(*) FILTER (WHERE txn_type = 'fee') AS fees,
         sum(amount) FILTER (WHERE txn_type = 'fee') AS fee_total
  FROM transactions
  GROUP BY account_id
  HAVING count(*) FILTER (WHERE txn_type = 'fee') > 0
  ORDER BY account_id;`);

const hr = await make("hr");
await q(hr, "e03 lab current avg > 150000", `
  SELECT dept_id, count(*) AS current_staff, round(avg(salary), 2) AS avg_salary
  FROM employees
  WHERE terminated IS NULL
  GROUP BY dept_id
  HAVING avg(salary) > 150000
  ORDER BY dept_id;`);

const retail = await make("retail");
await q(retail, "e05 lab store products avg units", `
  SELECT store_id, count(*) AS products, round(avg(on_hand), 1) AS avg_units
  FROM inventory
  GROUP BY store_id
  ORDER BY store_id;`);
await q(retail, "e05 margin broken vs fixed", `
  SELECT category,
         avg((price - cost) * 100 / cost) AS margin_broken,
         round(avg((price - cost) * 100.0 / cost), 1) AS margin_pct
  FROM products
  GROUP BY category
  ORDER BY category;`);

console.log("\n=== round 2 done ===");
process.exit(0);
