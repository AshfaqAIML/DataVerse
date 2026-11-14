/** Prototype: Part E lessons e-03 (HAVING, university), e-04 (FILTER, banking), e-05 (patterns, hospital). */
import { runLesson } from "./lib";

const e03 = [
  {
    label: "e-03 b1: one row per department",
    code: `SELECT dept_id,
       count(*)              AS professors,
       round(avg(salary), 2) AS avg_salary
FROM professors
GROUP BY dept_id
ORDER BY dept_id;`,
  },
  {
    label: "e-03 b2: HAVING keeps groups, WHERE keeps rows",
    code: `SELECT dept_id, round(avg(salary), 2) AS avg_salary
FROM professors
GROUP BY dept_id
HAVING avg(salary) > 130000
ORDER BY dept_id;`,
  },
  {
    label: "e-03 b3: WHERE and HAVING together",
    code: `SELECT course_id,
       count(*) AS enrollments
FROM enrollments
WHERE grade IS NOT NULL
GROUP BY course_id
HAVING count(*) >= 4
ORDER BY course_id;`,
  },
  {
    label: "e-03 b4: HAVING on a different aggregate than shown",
    code: `SELECT dept_id, count(*) AS professors
FROM professors
GROUP BY dept_id
HAVING max(salary) >= 150000
ORDER BY dept_id;`,
  },
  {
    label: "e-03 b5: expectError HAVING without GROUP BY on a bare column",
    code: `SELECT dept_id FROM professors HAVING avg(salary) > 100000;`,
    expectError: true,
  },
  {
    label: "e-03 lab starter check",
    code: `SELECT status, count(*) AS orders
FROM orders
GROUP BY status
ORDER BY count(*) DESC, status;`,
    dataset: "ecommerce",
  },
];

const e04 = [
  {
    label: "e-04 b1: FILTER counts per transaction type",
    code: `SELECT account_id,
       count(*)                                  AS all_txns,
       count(*) FILTER (WHERE txn_type = 'deposit')     AS deposits,
       count(*) FILTER (WHERE txn_type = 'withdrawal')  AS withdrawals,
       count(*) FILTER (WHERE txn_type = 'fee')         AS fees
FROM transactions
GROUP BY account_id
ORDER BY account_id;`,
  },
  {
    label: "e-04 b2: FILTER inside sum — money in vs money out",
    code: `SELECT account_id,
       round(sum(amount) FILTER (WHERE txn_type = 'deposit'), 2)    AS deposited,
       round(sum(amount) FILTER (WHERE txn_type = 'withdrawal'), 2) AS withdrawn
FROM transactions
GROUP BY account_id
ORDER BY account_id;`,
  },
  {
    label: "e-04 b3: the old SUM(CASE) way (preview of Part G)",
    code: `SELECT account_id,
       round(sum(CASE WHEN txn_type = 'deposit'    THEN amount ELSE 0 END), 2) AS deposited,
       round(sum(CASE WHEN txn_type = 'withdrawal' THEN amount ELSE 0 END), 2) AS withdrawn
FROM transactions
GROUP BY account_id
ORDER BY account_id;`,
  },
  {
    label: "e-04 b4: FILTER is not WHERE",
    code: `SELECT count(*)                                 AS all_txns,
       count(*) FILTER (WHERE amount >= 2000)    AS big_txns,
       count(*) FILTER (WHERE channel = 'atm')   AS atm_txns
FROM transactions
WHERE account_id = 1;`,
  },
  {
    label: "e-04 b5: avg only over withdrawals (fees excluded)",
    code: `SELECT round(avg(amount) FILTER (WHERE txn_type = 'fee'), 2) AS avg_fee
FROM transactions;`,
  },
  {
    label: "e-04 lab starter check",
    code: `SELECT is_abnormal,
       count(*) AS results,
       round(avg(result_value), 2) AS avg_value
FROM lab_results
GROUP BY is_abnormal
ORDER BY is_abnormal;`,
    dataset: "hospital",
  },
];

const e05 = [
  {
    label: "e-05 b1: the integer division trap",
    code: `SELECT 7 / 2   AS integer_division,
       7 / 2.0 AS decimal_division;`,
  },
  {
    label: "e-05 b2: a percentage done wrong, then right",
    code: `SELECT count(*)                            AS labs,
       count(*) FILTER (WHERE is_abnormal)  AS abnormal
FROM lab_results;`,
  },
  {
    label: "e-05 b3: the percentage with 100.0 and round",
    code: `SELECT round(100.0 * count(*) FILTER (WHERE is_abnormal) / count(*), 1) AS pct_abnormal
FROM lab_results;`,
  },
  {
    label: "e-05 b4: percentage per test (FILTER + GROUP BY)",
    code: `SELECT test_name,
       count(*)                           AS labs,
       count(*) FILTER (WHERE is_abnormal) AS abnormal,
       round(100.0 * count(*) FILTER (WHERE is_abnormal) / count(*), 1) AS pct_abnormal
FROM lab_results
GROUP BY test_name
HAVING count(*) >= 3
ORDER BY pct_abnormal DESC, test_name;`,
  },
  {
    label: "e-05 b5: NULL forms its own group (ecommerce override)",
    code: `SELECT rating, count(*) AS products
FROM products
GROUP BY rating
ORDER BY rating;`,
    dataset: "ecommerce",
  },
  {
    label: "e-05 b6: rounding for presentation, per department",
    code: `SELECT dept_id,
       count(*)                  AS admissions,
       round(avg(bill_total), 2) AS avg_bill
FROM admissions
WHERE discharged_at IS NOT NULL
GROUP BY dept_id
ORDER BY dept_id;`,
  },
  {
    label: "e-05 lab starter check",
    code: `SELECT stars, count(*) AS reviews
FROM reviews
GROUP BY stars
ORDER BY stars DESC;`,
    dataset: "ecommerce",
  },
];

await runLesson("university", [...e03]);
console.log("\n################ PART e-04 ################");
await runLesson("banking", [...e04]);
console.log("\n################ PART e-05 ################");
await runLesson("hospital", [...e05]);
