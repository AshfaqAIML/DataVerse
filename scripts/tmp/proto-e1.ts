/** Prototype: Part E lessons e-01 (aggregates, hr) and e-02 (GROUP BY, retail). */
import { runLesson } from "./lib";

const e01 = [
  {
    label: "e-01 b1: count(*) vs count(col)",
    code: `SELECT count(*)           AS employees,
       count(terminated)  AS departures
FROM employees;`,
  },
  {
    label: "e-01 b2: salary statistics in one row",
    code: `SELECT round(avg(salary), 2) AS avg_salary,
       min(salary)          AS lowest,
       max(salary)          AS highest,
       sum(salary)          AS total_payroll
FROM employees;`,
  },
  {
    label: "e-01 b3: avg at full precision",
    code: `SELECT avg(salary) AS raw_average FROM employees;`,
  },
  {
    label: "e-01 b4: DISTINCT inside the aggregate",
    code: `SELECT count(DISTINCT dept_id)   AS departments,
       count(DISTINCT job_title) AS job_titles
FROM employees;`,
  },
  {
    label: "e-01 b5: aggregates over zero rows",
    code: `SELECT count(*)    AS headcount,
       sum(salary) AS total,
       avg(salary) AS mean,
       min(salary) AS lowest
FROM employees
WHERE dept_id = 99;`,
  },
  {
    label: "e-01 b6: WHERE first, then aggregate",
    code: `SELECT count(*)           AS current_staff,
       round(avg(salary), 2) AS avg_salary
FROM employees
WHERE terminated IS NULL;`,
  },
  {
    label: "e-01 lab starter check",
    code: `SELECT count(*) AS reviews, avg(stars) AS raw_avg_stars
FROM reviews;`,
    dataset: "ecommerce",
  },
];

const e02 = [
  {
    label: "e-02 b1: one row per store",
    code: `SELECT store_id,
       count(*)      AS products_stocked,
       sum(on_hand)  AS units_on_hand
FROM inventory
GROUP BY store_id
ORDER BY store_id;`,
  },
  {
    label: "e-02 b2: grouping by two columns",
    code: `SELECT category, supplier_id,
       count(*)              AS products,
       round(avg(price), 2)  AS avg_price
FROM products
GROUP BY category, supplier_id
ORDER BY category, supplier_id;`,
  },
  {
    label: "e-02 b3: expectError column not grouped",
    code: `SELECT store_id, product_id, count(*)
FROM inventory
GROUP BY store_id;`,
    expectError: true,
  },
  {
    label: "e-02 b4: same state, several stores",
    code: `SELECT state, count(*) AS stores
FROM stores
GROUP BY state
ORDER BY state;`,
  },
  {
    label: "e-02 b5: grouping by an expression",
    code: `SELECT city || ', ' || state AS location,
       count(*)               AS stores
FROM stores
GROUP BY city || ', ' || state
ORDER BY location;`,
  },
  {
    label: "e-02 b6: grouping by month (expression on a timestamp)",
    code: `SELECT to_char(order_date, 'YYYY-MM') AS month,
       count(*)    AS orders,
       sum(total)  AS revenue
FROM orders
WHERE order_date >= TIMESTAMP '2026-01-01'
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month;`,
    dataset: "ecommerce",
  },
  {
    label: "e-02 lab starter check",
    code: `SELECT account_type,
       count(*)     AS accounts,
       sum(balance) AS total_balance
FROM accounts
GROUP BY account_type
ORDER BY account_type;`,
    dataset: "banking",
  },
];

await runLesson("hr", [...e01]);
console.log("\n################ PART e-02 ################");
await runLesson("retail", [...e02]);
