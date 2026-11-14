/**
 * probe-h.ts — pre-flight all candidate Part H queries (text/number/date fns).
 * Runs each query on a fresh dataset copy and prints row count + canonical rows.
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

const engines = new Map<string, PGlite>();
async function fresh(dataset: string): Promise<PGlite> {
  const existing = engines.get(dataset);
  if (existing) {
    // reset to pristine dataset copy
    await existing.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
    await existing.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
    return existing;
  }
  const db = new PGlite();
  await db.exec("SELECT 1");
  await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  engines.set(dataset, db);
  return db;
}

interface Q {
  id: string;
  dataset: string;
  sql: string;
  /** scratch setup to run before the query, on the same engine */
  setup?: string;
}

const queries: Q[] = [
  // ---- session sanity ----
  { id: "SANITY-timezone", dataset: "ecommerce", sql: `SHOW timezone` },
  { id: "SANITY-types", dataset: "ecommerce", sql: `SELECT DATE '2026-11-14' AS d,
       TIMESTAMP '2026-11-14 09:30:00' AS ts,
       TIMESTAMPTZ '2026-11-14 09:30:00+00' AS tstz,
       INTERVAL '90 minutes' AS i` },
  { id: "SANITY-tstz-shift", dataset: "ecommerce", sql: `SELECT TIMESTAMPTZ '2026-11-14 23:30:00+02' AS shifted` },
  { id: "SANITY-age", dataset: "ecommerce", sql: `SELECT age(DATE '2026-11-14', DATE '1939-09-25') AS a,
       extract(YEAR FROM age(DATE '2026-11-14', DATE '1939-09-25')) AS yr` },
  { id: "SANITY-interval-sub", dataset: "ecommerce", sql: `SELECT TIMESTAMP '2024-05-06 14:15:00' - TIMESTAMP '2024-05-02 08:40:00' AS stay` },
  { id: "SANITY-extract", dataset: "ecommerce", sql: `SELECT extract(YEAR FROM TIMESTAMP '2024-05-02 08:40:00') AS yr,
       extract(MONTH FROM TIMESTAMP '2024-05-02 08:40:00') AS mo,
       extract(HOUR FROM TIMESTAMP '2024-05-02 08:40:00') AS hr,
       date_part('month', TIMESTAMP '2024-05-02 08:40:00') AS dp_mo` },
  { id: "SANITY-initcap", dataset: "ecommerce", sql: `SELECT initcap('DANIEL   KRAMER') AS multi_space,
       initcap('VP of Engineering') AS vp,
       initcap('o''brien') AS apostrophe` },
  { id: "SANE-int-division", dataset: "ecommerce", sql: `SELECT 7 / 2 AS int_div, 7 / 2::numeric AS num_div, 7::numeric / 2 AS num_div2` },
  { id: "SANITY-money", dataset: "ecommerce", sql: `SELECT to_char(2499.00, 'FM$999,990.00') AS m1,
       to_char(10939.50, 'FM$999,990.00') AS m2,
       to_char(149.00, 'FM$999,990.00') AS m3,
       to_char(2499.00, 'FML999G990D00') AS m4` },
  { id: "SANITY-datefmt", dataset: "ecommerce", sql: `SELECT to_char(TIMESTAMP '2024-03-01 10:15:00', 'Dy DD Mon YYYY') AS a,
       to_char(TIMESTAMP '2024-03-01 10:15:00', 'Day, DD Month YYYY') AS b,
       to_char(TIMESTAMP '2024-03-01 10:15:00', 'Mon YYYY') AS c,
       to_char(DATE '2024-03-01', 'YYYY/MM/DD') AS d` },
  { id: "SANITY-rating-cast", dataset: "ecommerce", sql: `SELECT 4.6::int AS r1, 4.5::int AS r2, 3.7::int AS r3, trunc(4.6) AS t1, CAST(4.6 AS int) AS c1` },

  // ---- h-01 (hr): text I ----
  {
    id: "h01-case-fns",
    dataset: "hr",
    sql: `SELECT e.employee_id, e.job_title,
       upper(e.job_title) AS shouting,
       lower(e.job_title) AS lowercase,
       initcap(e.job_title) AS title_case
FROM employees e
WHERE e.employee_id IN (2, 3, 4)
ORDER BY e.employee_id;`,
  },
  {
    id: "h01-badge-import-raw",
    dataset: "hr",
    sql: `DROP TABLE IF EXISTS badge_import;
CREATE TABLE badge_import (
  badge_id  INT PRIMARY KEY,
  raw_name  TEXT NOT NULL
);
INSERT INTO badge_import (badge_id, raw_name) VALUES
  (1, '  amara osei  '),
  (2, 'DANIEL   KRAMER'),
  (3, 'priya nair'),
  (4, 'TARA SINGH');
SELECT b.badge_id,
       b.raw_name,
       length(b.raw_name) AS raw_chars
FROM badge_import b
ORDER BY b.badge_id;`,
  },
  {
    id: "h01-badge-import-clean",
    dataset: "hr",
    setup: `DROP TABLE IF EXISTS badge_import;
CREATE TABLE badge_import (badge_id INT PRIMARY KEY, raw_name TEXT NOT NULL);
INSERT INTO badge_import (badge_id, raw_name) VALUES
  (1, '  amara osei  '), (2, 'DANIEL   KRAMER'), (3, 'priya nair'), (4, 'TARA SINGH');`,
    sql: `SELECT b.badge_id,
       b.raw_name,
       initcap(trim(b.raw_name)) AS clean_name,
       length(b.raw_name) AS raw_chars,
       length(trim(b.raw_name)) AS clean_chars
FROM badge_import b
ORDER BY b.badge_id;`,
  },
  {
    id: "h01-concat-vs-pipes",
    dataset: "ecommerce",
    sql: `SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS customer,
       'call ' || c.phone AS pipe_label,
       concat('call ', c.phone) AS concat_label
FROM customers c
WHERE c.customer_id IN (1, 3, 7, 12)
ORDER BY c.customer_id;`,
  },
  {
    id: "h01-badges",
    dataset: "hr",
    sql: `SELECT e.employee_id,
       e.first_name || ' ' || e.last_name || ' - ' ||
         e.job_title || ' (' || d.name || ', ' || d.location || ')' AS badge
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 6;`,
  },
  {
    id: "h01-lab-ship-to",
    dataset: "ecommerce",
    sql: `SELECT c.customer_id,
       concat(upper(c.last_name), ', ', c.first_name, ', ', upper(c.city), ' ', c.state) AS ship_to
FROM customers c
ORDER BY c.customer_id
LIMIT 6;`,
  },

  // ---- h-02 (hr/hospital/banking): text II ----
  {
    id: "h02-position-domain",
    dataset: "hr",
    sql: `SELECT e.employee_id,
       e.email,
       position('@' in e.email) AS at_pos,
       substring(e.email from position('@' in e.email) + 1) AS domain
FROM employees e
ORDER BY e.employee_id
LIMIT 5;`,
  },
  {
    id: "h02-split-part",
    dataset: "hr",
    sql: `SELECT e.employee_id,
       e.first_name,
       e.last_name,
       split_part(e.email, '@', 1) AS handle,
       split_part(split_part(e.email, '@', 1), '.', 2) AS surname_in_email
FROM employees e
ORDER BY e.employee_id
LIMIT 5;`,
  },
  {
    id: "h02-left-right-replace",
    dataset: "hospital",
    sql: `SELECT d.dept_id,
       d.name,
       d.phone,
       left(d.phone, 4) AS prefix,
       right(d.phone, 4) AS extension,
       replace(d.phone, 'ext. ', '') AS ext_only
FROM departments d
ORDER BY d.dept_id;`,
  },
  {
    id: "h02-lpad-rpad",
    dataset: "banking",
    sql: `SELECT a.account_id,
       lpad(a.account_id::text, 8, '0') AS account_no,
       rpad(upper(a.account_type), 10, '.') AS kind,
       a.balance
FROM accounts a
WHERE a.customer_id = 17
ORDER BY a.account_id;`,
  },
  {
    id: "h02-like-asthma",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       p.last_name,
       a.diagnosis
FROM admissions a
JOIN patients p ON p.patient_id = a.patient_id
WHERE a.diagnosis LIKE '%asthma%'
ORDER BY a.admission_id;`,
  },
  {
    id: "h02-ilike-asthma",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       p.last_name,
       a.diagnosis
FROM admissions a
JOIN patients p ON p.patient_id = a.patient_id
WHERE a.diagnosis ILIKE '%asthma%'
ORDER BY a.admission_id;`,
  },
  {
    id: "h02-lab-er-rooms",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       a.room,
       a.diagnosis
FROM admissions a
WHERE a.room LIKE 'E-_'
ORDER BY a.admission_id;`,
  },

  // ---- h-03 (hospital): dates I ----
  {
    id: "h03-extract-admissions",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       a.admitted_at,
       extract(YEAR FROM a.admitted_at) AS yr,
       extract(MONTH FROM a.admitted_at) AS mon,
       extract(HOUR FROM a.admitted_at) AS hr,
       date_part('hour', a.admitted_at) AS dp_hour
FROM admissions a
ORDER BY a.admission_id
LIMIT 5;`,
  },
  {
    id: "h03-age-patients",
    dataset: "hospital",
    sql: `SELECT p.patient_id,
       p.first_name || ' ' || p.last_name AS patient,
       p.dob,
       age(DATE '2026-11-14', p.dob) AS age_as_of_pinned,
       extract(YEAR FROM age(DATE '2026-11-14', p.dob)) AS age_years
FROM patients p
ORDER BY p.dob
LIMIT 5;`,
  },
  {
    id: "h03-dob-plus-65y",
    dataset: "hospital",
    sql: `SELECT p.patient_id,
       p.first_name || ' ' || p.last_name AS patient,
       p.dob,
       p.dob + INTERVAL '65 years' AS turns_65
FROM patients p
WHERE p.dob + INTERVAL '65 years' > DATE '2026-11-14'
ORDER BY p.dob;`,
  },
  {
    id: "h03-lab-evening",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       p.last_name,
       a.admitted_at,
       extract(HOUR FROM a.admitted_at) AS adm_hour
FROM admissions a
JOIN patients p ON p.patient_id = a.patient_id
WHERE extract(HOUR FROM a.admitted_at) >= 18
ORDER BY a.admitted_at;`,
  },

  // ---- h-04 (hospital): dates II ----
  {
    id: "h04-rx-duration",
    dataset: "hospital",
    sql: `SELECT pr.prescription_id,
       pr.medication,
       pr.start_date,
       pr.end_date,
       pr.end_date - pr.start_date AS days
FROM prescriptions pr
WHERE pr.end_date IS NOT NULL
ORDER BY days DESC, pr.prescription_id
LIMIT 6;`,
  },
  {
    id: "h04-plus-30",
    dataset: "hospital",
    sql: `SELECT pr.prescription_id,
       pr.medication,
       pr.start_date,
       pr.start_date + 30 AS plus_30_int,
       pr.start_date + INTERVAL '30 days' AS plus_30_interval
FROM prescriptions pr
WHERE pr.end_date IS NULL
ORDER BY pr.prescription_id
LIMIT 5;`,
  },
  {
    id: "h04-length-of-stay",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       p.last_name,
       a.discharged_at - a.admitted_at AS stay,
       CAST(a.discharged_at AS DATE) - CAST(a.admitted_at AS DATE) AS nights
FROM admissions a
JOIN patients p ON p.patient_id = a.patient_id
WHERE a.discharged_at IS NOT NULL
ORDER BY a.admission_id
LIMIT 6;`,
  },
  {
    id: "h04-date-trunc",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       a.admitted_at AS raw_ts,
       date_trunc('week', a.admitted_at) AS week_start,
       date_trunc('month', a.admitted_at) AS month_start
FROM admissions a
ORDER BY a.admission_id
LIMIT 3;`,
  },
  {
    id: "h04-year-buckets",
    dataset: "hospital",
    sql: `SELECT date_trunc('year', a.admitted_at) AS year,
       count(*) AS admissions
FROM admissions a
GROUP BY date_trunc('year', a.admitted_at)
ORDER BY year;`,
  },
  {
    id: "h04-month-buckets-tochar",
    dataset: "hospital",
    sql: `SELECT to_char(a.admitted_at, 'YYYY-MM') AS month,
       count(*) AS admissions
FROM admissions a
WHERE a.admitted_at >= TIMESTAMP '2025-01-01'
  AND a.admitted_at < TIMESTAMP '2026-01-01'
GROUP BY to_char(a.admitted_at, 'YYYY-MM')
ORDER BY month;`,
  },
  {
    id: "h04-lab-po-lead",
    dataset: "retail",
    sql: `SELECT po.po_id,
       po.status,
       po.ordered_on,
       po.expected_on,
       po.expected_on - po.ordered_on AS lead_days
FROM purchase_orders po
WHERE po.status = 'pending'
ORDER BY po.po_id;`,
  },

  // ---- h-05 (ecommerce/hospital/university): formatting & casting ----
  {
    id: "h05-tochar-dates",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       o.order_date,
       to_char(o.order_date, 'Dy DD Mon YYYY') AS pretty,
       to_char(o.order_date, 'YYYY/MM/DD') AS iso_like
FROM orders o
ORDER BY o.order_id
LIMIT 5;`,
  },
  {
    id: "h05-tochar-money",
    dataset: "ecommerce",
    sql: `SELECT p.name,
       p.price,
       to_char(p.price, 'FM$999,990.00') AS price_tag
FROM products p
ORDER BY p.price DESC, p.product_id
LIMIT 5;`,
  },
  {
    id: "h05-formatted-vs-typed",
    dataset: "ecommerce",
    sql: `SELECT p.method,
       count(*) AS n,
       sum(p.amount) AS raw_total,
       to_char(sum(p.amount), 'FM$999,990.00') AS formatted_total
FROM payments p
GROUP BY p.method
ORDER BY raw_total DESC;`,
  },
  {
    id: "h05-parse-dates",
    dataset: "ecommerce",
    sql: `SELECT to_date('2026-11-14', 'YYYY-MM-DD') AS parsed_date,
       to_timestamp('2026-11-14 09:30', 'YYYY-MM-DD HH24:MI') AS parsed_ts;`,
  },
  { id: "h05-todate-fail", dataset: "ecommerce", sql: `SELECT to_date('2026-02-30', 'YYYY-MM-DD') AS bad;` },
  { id: "h05-todate-fail2", dataset: "ecommerce", sql: `SELECT to_date('14/11/2026', 'YYYY-MM-DD') AS bad;` },
  {
    id: "h05-room-cast-fail",
    dataset: "hospital",
    sql: `SELECT a.room::int AS room_no
FROM admissions a
WHERE a.room LIKE 'E-%';`,
  },
  {
    id: "h05-safe-room-cast",
    dataset: "hospital",
    sql: `SELECT a.admission_id,
       a.room,
       CASE WHEN a.room LIKE 'E-%' THEN NULL
            ELSE a.room::int END AS room_no
FROM admissions a
ORDER BY a.admission_id
LIMIT 6;`,
  },
  {
    id: "h05-division-cast",
    dataset: "university",
    sql: `SELECT (SELECT count(*) FROM enrollments) AS enrollments,
       (SELECT count(*) FROM students) AS students,
       (SELECT count(*) FROM enrollments) / (SELECT count(*) FROM students) AS int_math,
       round((SELECT count(*) FROM enrollments)::numeric / (SELECT count(*) FROM students), 2) AS real_math;`,
  },
  {
    id: "h05-lab-top-orders",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       o.order_date,
       o.total,
       to_char(o.total, 'FM$999,990.00') AS total_formatted,
       to_char(o.order_date, 'Dy, DD Mon YYYY') AS ordered_pretty
FROM orders o
ORDER BY o.total DESC, o.order_id
LIMIT 5;`,
  },

  // ---- exercises ----
  {
    id: "xb1-hr-handles",
    dataset: "hr",
    sql: `SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       split_part(e.email, '@', 1) AS handle,
       length(split_part(e.email, '@', 1)) AS handle_chars
FROM employees e
WHERE length(split_part(e.email, '@', 1)) >= 15
ORDER BY handle_chars DESC, e.employee_id;`,
  },
  {
    id: "xb2-hospital-extensions",
    dataset: "hospital",
    sql: `SELECT d.dept_id,
       d.name,
       d.phone,
       right(d.phone, 4) AS extension
FROM departments d
WHERE d.phone IS NOT NULL
ORDER BY d.dept_id;`,
  },
  {
    id: "xb3-ecommerce-contact-cards",
    dataset: "ecommerce",
    sql: `SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS customer,
       concat(c.first_name, ' ', c.last_name, ' <', coalesce(c.phone, 'no phone'), '>') AS contact_card
FROM customers c
ORDER BY c.customer_id
LIMIT 6;`,
  },
  {
    id: "xb4-university-codes",
    dataset: "university",
    sql: `SELECT c.course_id,
       c.code,
       split_part(c.code, ' ', 1) AS subject,
       split_part(c.code, ' ', 2) AS number,
       c.credits
FROM courses c
WHERE split_part(c.code, ' ', 1) = 'CS'
ORDER BY c.code;`,
  },
  {
    id: "xi1-hr-email-mismatch",
    dataset: "hr",
    sql: `SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.last_name,
       split_part(split_part(e.email, '@', 1), '.', 2) AS surname_in_email
FROM employees e
WHERE lower(e.last_name) <> split_part(split_part(e.email, '@', 1), '.', 2)
ORDER BY e.employee_id;`,
  },
  {
    id: "xi2-hospital-65plus",
    dataset: "hospital",
    sql: `SELECT p.patient_id,
       p.first_name || ' ' || p.last_name AS patient,
       p.dob,
       extract(YEAR FROM age(DATE '2026-11-14', p.dob)) AS age_years
FROM patients p
WHERE extract(YEAR FROM age(DATE '2026-11-14', p.dob)) >= 65
ORDER BY age_years DESC, p.patient_id;`,
  },
  {
    id: "xi3-banking-monthly",
    dataset: "banking",
    sql: `SELECT to_char(t.occurred_at, 'YYYY-MM') AS month,
       count(*) AS txns,
       round(sum(t.amount), 2) AS moved
FROM transactions t
WHERE t.account_id = 1
GROUP BY to_char(t.occurred_at, 'YYYY-MM')
ORDER BY month;`,
  },
  {
    id: "xi4-retail-lead-promises",
    dataset: "retail",
    sql: `SELECT po.po_id,
       s.name AS supplier,
       po.expected_on - po.ordered_on AS promised_days,
       s.lead_time_days AS standard_days
FROM purchase_orders po
JOIN suppliers s ON s.supplier_id = po.supplier_id
WHERE po.expected_on IS NOT NULL
  AND po.expected_on - po.ordered_on > s.lead_time_days
ORDER BY promised_days DESC, po.po_id;`,
  },
  {
    id: "xa1-ecommerce-ltv",
    dataset: "ecommerce",
    sql: `SELECT cu.customer_id,
       cu.first_name || ' ' || cu.last_name AS customer,
       count(*) AS orders,
       round(sum(o.total), 2) AS lifetime_value,
       to_char(sum(o.total), 'FM$999,990.00') AS value_formatted,
       to_char(min(o.order_date), 'Mon YYYY') AS first_order
FROM customers cu
JOIN orders o ON o.customer_id = cu.customer_id
GROUP BY cu.customer_id, cu.first_name, cu.last_name
ORDER BY lifetime_value DESC, cu.customer_id
LIMIT 5;`,
  },
  {
    id: "xa2-hospital-los",
    dataset: "hospital",
    sql: `SELECT d.name AS department,
       count(*) AS stays,
       round(avg(CAST(a.discharged_at AS DATE) - CAST(a.admitted_at AS DATE)), 1) AS avg_nights,
       to_char(avg(a.bill_total), 'FM$999,990.00') AS avg_bill
FROM admissions a
JOIN departments d ON d.dept_id = a.dept_id
WHERE a.discharged_at IS NOT NULL
GROUP BY d.name
ORDER BY avg_nights DESC;`,
  },
  {
    id: "xa3-banking-loans",
    dataset: "banking",
    sql: `SELECT l.loan_id,
       extract(YEAR FROM age(DATE '2026-11-14', l.started)) AS years_old,
       count(lp.payment_id) AS payments,
       sum(lp.amount) AS total_paid,
       to_char(sum(lp.amount), 'FM$999,990.00') AS total_paid_fmt
FROM loans l
JOIN loan_payments lp ON lp.loan_id = l.loan_id
WHERE l.status = 'active'
GROUP BY l.loan_id, l.started
ORDER BY total_paid DESC, l.loan_id;`,
  },
  {
    id: "xa4-retail-margins",
    dataset: "retail",
    sql: `SELECT p.category,
       count(*) AS products,
       round(avg((p.price - p.cost) / p.price * 100), 1) AS avg_margin_pct,
       to_char(max(p.price), 'FM$999,990.00') AS priciest
FROM products p
GROUP BY p.category
ORDER BY avg_margin_pct DESC;`,
  },
];

const FILTER = process.argv[2] ?? null; // run only queries whose id contains FILTER
for (const q of queries) {
  if (FILTER && !q.id.includes(FILTER)) continue;
  const db = await fresh(q.dataset);
  if (q.setup) {
    try {
      await db.exec(q.setup);
    } catch (e: any) {
      console.log(`\n### ${q.id} [${q.dataset}] SETUP ERROR: ${e?.message}`);
      continue;
    }
  }
  console.log(`\n### ${q.id} [${q.dataset}]`);
  try {
    const results = await db.exec(q.sql);
    const last = results[results.length - 1];
    const cols = last.fields.map((f: any) => f.name);
    console.log(`  cols: ${JSON.stringify(cols)}  rows: ${last.rows.length}  command: ${last.command}`);
    for (const r of last.rows) {
      console.log(`  [${cols.map((c: string) => { const v = cell(r[c]); return v === null ? "null" : JSON.stringify(v); }).join(", ")}]`);
    }
  } catch (e: any) {
    console.log(`  ERROR: ${String(e?.message ?? e)}`);
  }
}
console.log("\n--- done ---");
