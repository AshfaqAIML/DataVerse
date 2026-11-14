/** Prototype: Part E exercise solutions (12) — capture expected outputs. */
import { runLesson } from "./lib";

const eEx = [
  {
    label: "e-b1 (ecommerce): orders + revenue excluding cancelled",
    code: `SELECT count(*)          AS orders,
       round(sum(total), 2) AS revenue
FROM orders
WHERE status <> 'cancelled';`,
  },
  {
    label: "e-b2 (hospital): hemoglobin stats",
    code: `SELECT count(*)                AS tests,
       min(result_value)       AS lowest,
       max(result_value)       AS highest,
       round(avg(result_value), 2) AS avg_value
FROM lab_results
WHERE test_name = 'Hemoglobin';`,
  },
  {
    label: "e-b3 (retail): products per category",
    code: `SELECT category,
       count(*) AS products
FROM products
GROUP BY category
ORDER BY category;`,
  },
  {
    label: "e-b4 (banking): accounts per type",
    code: `SELECT account_type,
       count(*)              AS accounts,
       round(sum(balance), 2) AS total_balance
FROM accounts
GROUP BY account_type
ORDER BY account_type;`,
  },
  {
    label: "e-i1 (ecommerce): states with >= 2 customers",
    code: `SELECT state,
       count(*) AS customers
FROM customers
GROUP BY state
HAVING count(*) >= 2
ORDER BY state;`,
  },
  {
    label: "e-i2 (hr): remote vs onsite per dept (current staff)",
    code: `SELECT dept_id,
       is_remote,
       count(*) AS employees
FROM employees
WHERE terminated IS NULL
GROUP BY dept_id, is_remote
ORDER BY dept_id, is_remote DESC;`,
  },
  {
    label: "e-i3 (university): majors with >= 3 students, avg gpa",
    code: `SELECT major_dept_id,
       count(*)           AS students,
       round(avg(gpa), 2) AS avg_gpa
FROM students
GROUP BY major_dept_id
HAVING count(*) >= 3
ORDER BY major_dept_id;`,
  },
  {
    label: "e-i4 (banking): deposit vs withdrawal counts per account",
    code: `SELECT account_id,
       count(*) FILTER (WHERE txn_type = 'deposit')    AS deposits,
       count(*) FILTER (WHERE txn_type = 'withdrawal') AS withdrawals
FROM transactions
GROUP BY account_id
ORDER BY account_id;`,
  },
  {
    label: "e-a1 (hospital): abnormal pct per test (>= 2 labs)",
    code: `SELECT test_name,
       count(*)                                AS labs,
       count(*) FILTER (WHERE is_abnormal)     AS abnormal,
       round(100.0 * count(*) FILTER (WHERE is_abnormal) / count(*), 1) AS pct_abnormal
FROM lab_results
GROUP BY test_name
HAVING count(*) >= 2
ORDER BY pct_abnormal DESC, test_name;`,
  },
  {
    label: "e-a2 (ecommerce): monthly 2026 revenue excluding cancelled",
    code: `SELECT to_char(order_date, 'YYYY-MM') AS month,
       count(*)            AS orders,
       round(sum(total), 2) AS revenue
FROM orders
WHERE order_date >= TIMESTAMP '2026-01-01'
  AND status <> 'cancelled'
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month;`,
  },
  {
    label: "e-a3 (hr): top 3 departments by headcount",
    code: `SELECT dept_id,
       count(*)              AS headcount,
       round(avg(salary), 2) AS avg_salary
FROM employees
WHERE terminated IS NULL
GROUP BY dept_id
ORDER BY headcount DESC, dept_id
LIMIT 3;`,
  },
  {
    label: "e-a4 (ecommerce): review scorecard per product (>= 3 reviews)",
    code: `SELECT product_id,
       count(*)               AS reviews,
       round(avg(stars), 2)   AS avg_stars,
       count(*) FILTER (WHERE stars = 5) AS five_star
FROM reviews
GROUP BY product_id
HAVING count(*) >= 3
ORDER BY avg_stars DESC, product_id;`,
  },
];

for (const ex of eEx) {
  const ds = ex.label.match(/\(([^)]+)\)/)?.[1] ?? "";
  const dataset = ds.includes("ecommerce")
    ? "ecommerce"
    : ds.includes("hospital")
      ? "hospital"
      : ds.includes("banking")
        ? "banking"
        : ds.includes("retail")
          ? "retail"
          : ds.includes("university")
            ? "university"
            : "hr";
  console.log(`\n########## ${ex.label} [dataset: ${dataset}] ##########`);
  await runLesson(dataset, [ex]);
}
