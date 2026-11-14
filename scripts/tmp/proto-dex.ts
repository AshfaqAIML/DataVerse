/** Prototype: Part D exercise solutions (12) — capture expected outputs. */
import { runLesson } from "./lib";

const dEx = [
  {
    label: "d-b1 (ecommerce): restock +10 on product 1",
    code: `UPDATE products
SET stock = stock + 10
WHERE product_id = 1
RETURNING product_id, name, stock;`,
  },
  {
    label: "d-b2 (hospital): Dr. Al-Rashid on call + raise",
    code: `UPDATE doctors
SET on_call = true,
    salary = 232000.00
WHERE doctor_id = 12
RETURNING doctor_id, last_name, salary, on_call;`,
  },
  {
    label: "d-b3 (banking): write off loan 3 payment history",
    code: `DELETE FROM loan_payments
WHERE loan_id = 3
RETURNING payment_id, paid_on, amount;`,
  },
  {
    label: "d-b4 (ecommerce): add Priya's phone, then verify",
    code: `UPDATE customers
SET phone = '+1-512-555-0166'
WHERE customer_id = 3;

SELECT customer_id, first_name, last_name, phone
FROM customers
WHERE customer_id = 3;`,
  },
  {
    label: "d-i1 (ecommerce): paid orders -> shipped",
    code: `UPDATE orders
SET status = 'shipped'
WHERE status = 'paid'
RETURNING order_id, total;`,
  },
  {
    label: "d-i2 (retail): +10% on supplier 5 products",
    code: `UPDATE products
SET price = round(price * 1.10, 2)
WHERE supplier_id = 5
RETURNING product_id, name, price;`,
  },
  {
    label: "d-i3 (ecommerce): GDPR delete Victor's reviews",
    code: `DELETE FROM reviews
WHERE customer_id = 12
RETURNING review_id, product_id, stars;`,
  },
  {
    label: "d-i4 (hr): project 9 done, ended 2026-11-14",
    code: `UPDATE projects
SET status = 'done',
    end_date = DATE '2026-11-14'
WHERE project_id = 9
RETURNING project_id, name, status, end_date;`,
  },
  {
    label: "d-a1 (ecommerce conn): guarded launch signups table",
    code: `CREATE TABLE launch_signups (
  signup_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email     TEXT NOT NULL UNIQUE,
  seats     INT NOT NULL CHECK (seats BETWEEN 1 AND 4),
  notes     TEXT
);

INSERT INTO launch_signups (email, seats) VALUES
  ('amelia.watson@example.com', 2),
  ('grace.kim@example.com', 4),
  ('carl.jensen@example.com', 1)
RETURNING signup_id, email, seats;`,
  },
  {
    label: "d-a2 (ecommerce): retire product 24 safely",
    code: `DELETE FROM order_items
WHERE product_id = 24
RETURNING order_id, product_id;

DELETE FROM products
WHERE product_id = 24
RETURNING product_id, name;`,
  },
  {
    label: "d-a3 (hr conn): dedupe careers signups with ctid",
    code: `CREATE TABLE careers_signups (
  email      TEXT NOT NULL,
  applied_at DATE NOT NULL
);

INSERT INTO careers_signups (email, applied_at) VALUES
  ('a.osei@heliosworks.example',  DATE '2026-11-01'),
  ('d.kramer@heliosworks.example', DATE '2026-11-02'),
  ('a.osei@heliosworks.example',  DATE '2026-11-01'),
  ('g.weiss@heliosworks.example', DATE '2026-11-03'),
  ('d.kramer@heliosworks.example', DATE '2026-11-02'),
  ('t.singh@heliosworks.example', DATE '2026-11-04');

DELETE FROM careers_signups later_dup
USING careers_signups first_copy
WHERE later_dup.email = first_copy.email
  AND later_dup.ctid > first_copy.ctid;

SELECT email, applied_at
FROM careers_signups
ORDER BY email;`,
  },
  {
    label: "d-a4 (hospital): discharge admission 24 + NULL report",
    code: `UPDATE admissions
SET discharged_at = TIMESTAMP '2026-11-14 10:30:00',
    bill_total = 5200.00
WHERE admission_id = 24
RETURNING admission_id, patient_id, discharged_at, bill_total;

SELECT count(*)                    AS total_admissions,
       count(discharged_at)        AS closed,
       count(*) - count(discharged_at) AS still_open
FROM admissions;`,
  },
];

// Run each exercise in isolation (fresh dataset), like the verifier does.
for (const ex of dEx) {
  const ds = ex.label.match(/\(([^)]+)\)/)?.[1] ?? "";
  const dataset = ds.includes("ecommerce")
    ? "ecommerce"
    : ds.includes("hospital")
      ? "hospital"
      : ds.includes("banking")
        ? "banking"
        : ds.includes("retail")
          ? "retail"
          : "hr";
  console.log(`\n########## ${ex.label} [dataset: ${dataset}] ##########`);
  await runLesson(dataset, [ex]);
}
