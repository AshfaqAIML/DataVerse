/** Prototype: e-a4 variant, e-06 reporting-desk labs, d-07 rescue labs (clean-run check). */
import { runLesson } from "./lib";

// e-a4 with >= 2 reviews for a richer result
console.log("########## e-a4 variant: >= 2 reviews ##########");
await runLesson("ecommerce", [
  {
    label: "e-a4 v2",
    code: `SELECT product_id,
       count(*)               AS reviews,
       round(avg(stars), 2)   AS avg_stars,
       count(*) FILTER (WHERE stars = 5) AS five_star
FROM reviews
GROUP BY product_id
HAVING count(*) >= 2
ORDER BY avg_stars DESC, product_id;`,
  },
]);

// e-06 reporting desk labs (each self-contained, own dataset)
console.log("\n########## e-06 lab 1 (hr): department metrics ##########");
await runLesson("hr", [
  {
    label: "e-06 lab1 starter",
    code: `SELECT dept_id,
       count(*)                                 AS headcount,
       round(avg(salary), 2)                    AS avg_salary,
       count(*) FILTER (WHERE is_remote)        AS remote_staff
FROM employees
WHERE terminated IS NULL
GROUP BY dept_id
ORDER BY dept_id;`,
  },
]);
console.log("\n########## e-06 lab 2 (ecommerce): monthly totals ##########");
await runLesson("ecommerce", [
  {
    label: "e-06 lab2 starter",
    code: `SELECT to_char(order_date, 'YYYY-MM') AS month,
       count(*)             AS orders,
       round(sum(total), 2) AS revenue,
       round(avg(total), 2) AS avg_order_value
FROM orders
WHERE status <> 'cancelled'
GROUP BY to_char(order_date, 'YYYY-MM')
ORDER BY month;`,
  },
]);
console.log("\n########## e-06 lab 3 (banking): fee report ##########");
await runLesson("banking", [
  {
    label: "e-06 lab3 starter",
    code: `SELECT account_id,
       count(*)                                AS txns,
       count(*) FILTER (WHERE txn_type = 'fee') AS fees,
       round(100.0 * count(*) FILTER (WHERE txn_type = 'fee') / count(*), 1) AS fee_pct
FROM transactions
GROUP BY account_id
HAVING count(*) FILTER (WHERE txn_type = 'fee') > 0
ORDER BY account_id;`,
  },
]);
console.log("\n########## e-06 lab 4 (retail): stock report ##########");
await runLesson("retail", [
  {
    label: "e-06 lab4 starter",
    code: `SELECT store_id,
       count(*)     AS skus,
       sum(on_hand) AS units,
       count(*) FILTER (WHERE on_hand <= reorder_level) AS at_or_below_reorder
FROM inventory
GROUP BY store_id
ORDER BY store_id;`,
  },
]);
console.log("\n########## e-06 lab 5 (hospital): 2026 abnormal labs ##########");
await runLesson("hospital", [
  {
    label: "e-06 lab5 starter",
    code: `SELECT test_name,
       count(*)                             AS labs,
       count(*) FILTER (WHERE is_abnormal)  AS abnormal,
       round(100.0 * count(*) FILTER (WHERE is_abnormal) / count(*), 1) AS pct_abnormal
FROM lab_results
WHERE taken_at >= TIMESTAMP '2026-01-01'
GROUP BY test_name
HAVING count(*) >= 2
ORDER BY pct_abnormal DESC, test_name;`,
  },
]);

// d-07 rescue labs, run in sequence on one scratch engine (verifier semantics)
console.log("\n########## d-07 labs in sequence (scratch) ##########");
const MESSY = `DROP TABLE IF EXISTS messy_import;
CREATE TABLE messy_import (
  import_id INT,
  full_name TEXT,
  email     TEXT,
  city      TEXT,
  state     TEXT,
  phone     TEXT
);

INSERT INTO messy_import (import_id, full_name, email, city, state, phone) VALUES
  (1, 'Amelia Watson',   'amelia.watson@example.com', 'Portland', 'or', '503-555-0142'),
  (2, 'Amelia Watson',   'amelia.watson@example.com', 'Portland', 'or', '503-555-0142'),
  (3, 'Marcus Chen',     'marcus.chen@example.com',   'seattle', 'WA', '206.555.0198'),
  (4, 'Priya Sharma',    'priya.sharma@example.com',  'Austin',  'TX', NULL),
  (5, 'Diego Alvarez',   'diego.alvarez@example.com', 'Miami',   'FL', '(305) 555-0177'),
  (6, 'Hannah Kowalski', 'hannah.k@example.com',      NULL,      'IL', '312-555-0110'),
  (7, 'Tom Fletcher',    'tom.fletcher@example.com',  'Denver',  'co', '720-555-0166'),
  (8, 'Sofia Rossi',     'sofia.rossi@example.com',   'Boston',  'MA', ''),
  (9, 'Liam O''Brien',   'liam.obrien@example.com',   'Dublin',  'CA', '925-555-0133');`;

await runLesson(null, [
  {
    label: "d-07 lab1 starter: survey",
    code: `${MESSY}

SELECT * FROM messy_import ORDER BY import_id;`,
  },
  {
    label: "d-07 lab2 starter: sort to expose duplicates + problem finder",
    code: `${MESSY}

SELECT import_id, email, full_name, city, state, phone
FROM messy_import
ORDER BY email, import_id;

SELECT import_id, full_name
FROM messy_import
WHERE city IS NULL
   OR phone IS NULL
   OR phone = ''
   OR state <> UPPER(state);`,
  },
  {
    label: "d-07 lab3 starter: dedupe + repair",
    code: `${MESSY}

DELETE FROM messy_import
WHERE import_id = 2
RETURNING import_id, email;

UPDATE messy_import
SET state = UPPER(state),
    city  = INITCAP(city)
WHERE state <> UPPER(state)
   OR city <> INITCAP(city)
RETURNING import_id, city, state;

UPDATE messy_import
SET phone = NULLIF(phone, '')
WHERE phone = ''
RETURNING import_id, phone;

SELECT * FROM messy_import ORDER BY import_id;`,
  },
  {
    label: "d-07 lab4 starter: the guarded rebuild",
    code: `${MESSY}

DELETE FROM messy_import
WHERE import_id = 2;

DROP TABLE IF EXISTS customers_clean;
CREATE TABLE customers_clean (
  customer_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  city        TEXT,
  state       TEXT NOT NULL CHECK (length(state) = 2 AND state = UPPER(state)),
  phone       TEXT
);

INSERT INTO customers_clean (full_name, email, city, state, phone)
SELECT full_name, email, INITCAP(city), UPPER(state), NULLIF(phone, '')
FROM messy_import;

SELECT customer_id, full_name, email, city, state, phone
FROM customers_clean
ORDER BY customer_id;`,
  },
]);
