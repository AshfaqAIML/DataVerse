/** throwaway probe — verify planned Part H queries before authoring */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
await db.exec("SELECT 1");

async function load(ds: string) {
  await db.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
}

function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) {
    const y = v.getUTCFullYear();
    const mo = String(v.getUTCMonth() + 1).padStart(2, "0");
    const d = String(v.getUTCDate()).padStart(2, "0");
    const h = String(v.getUTCHours()).padStart(2, "0");
    const mi = String(v.getUTCMinutes()).padStart(2, "0");
    const s = String(v.getUTCSeconds()).padStart(2, "0");
    if (h === "00" && mi === "00" && s === "00") return `${y}-${mo}-${d}`;
    return `${y}-${mo}-${d} ${h}:${mi}:${s}`;
  }
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

async function q(label: string, ds: string, sql: string) {
  await load(ds);
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f) => f.name);
    const rows = res.rows.map((r) => cols.map((c) => cell((r as any)[c])));
    console.log(`\n### ${label}  [${cols.join(", ")}]  (${rows.length} rows)`);
    for (const row of rows) console.log("   ", JSON.stringify(row));
  } catch (e: any) {
    console.log(`\n### ${label}  ERROR: ${e?.message}`);
  }
}

// h-01
await q("h-01 case fns", "ecommerce", `SELECT p.name, initcap(p.name) AS title_case, upper(p.name) AS shouting, lower(p.brand) AS brand_lower
FROM products p ORDER BY p.product_id LIMIT 5;`);
await q("h-01 length", "ecommerce", `SELECT r.review_id, r.title, r.body, length(r.title) AS title_chars, length(r.body) AS body_chars
FROM reviews r WHERE r.review_id IN (1, 15, 24, 32) ORDER BY r.review_id;`);
await q("h-01 trim", "ecommerce", `SELECT '[' || '  Trailhead Outdoors  ' || ']' AS raw,
       '[' || trim('  Trailhead Outdoors  ') || ']' AS trimmed,
       '[' || ltrim('  Trailhead Outdoors') || ']' AS left_trimmed,
       '[' || rtrim('Trailhead Outdoors  ') || ']' AS right_trimmed;`);
await q("h-01 concat NULL", "ecommerce", `SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS customer,
       c.phone,
       c.first_name || ' ' || c.last_name || ' — ' || c.phone AS with_operator,
       concat(c.first_name, ' ', c.last_name, ' — ', c.phone) AS with_function,
       concat_ws(' ', c.first_name, c.last_name, c.phone) AS with_ws
FROM customers c ORDER BY c.customer_id LIMIT 6;`);
await q("h-01 labels", "ecommerce", `SELECT o.order_id, 'Order #' || o.order_id || ' — ' || upper(o.status) AS label, o.status
FROM orders o WHERE o.status IN ('pending', 'paid', 'shipped') ORDER BY o.order_id LIMIT 6;`);

// h-02
await q("h-02 left/right/substr", "ecommerce", `SELECT p.name, left(p.name, 8) AS first_8, right(p.name, 7) AS last_7,
       substring(p.name FROM 1 FOR 8) AS via_substring, substring(p.name FROM 10) AS from_10th
FROM products p ORDER BY p.product_id LIMIT 5;`);
await q("h-02 split_part", "hr", `SELECT e.first_name, e.last_name, e.email,
       split_part(e.email, '@', 1) AS username, split_part(e.email, '@', 2) AS domain
FROM employees e ORDER BY e.employee_id LIMIT 5;`);
await q("h-02 replace/position", "hospital", `SELECT d.name, d.floor, d.phone,
       replace(d.phone, 'ext. ', '') AS extension,
       position('ext' IN d.phone) AS ext_at,
       strpos(d.phone, '3010') AS digits_at
FROM departments d ORDER BY d.dept_id;`);
await q("h-02 lpad/rpad", "banking", `SELECT a.account_id, lpad(a.account_id::text, 6, '0') AS acct_code,
       a.account_type, rpad(a.account_type, 10, '.') AS type_dots
FROM accounts a ORDER BY a.account_id LIMIT 5;`);
await q("h-02 LIKE book", "ecommerce", `SELECT p.product_id, p.name, p.brand FROM products p WHERE p.name LIKE '%Book%' ORDER BY p.product_id;`);
await q("h-02 LIKE expr", "ecommerce", `SELECT p.name, p.brand, p.name LIKE '_ound%' AS starts_ound, p.brand ILIKE '%AUX%' AS brand_aux
FROM products p WHERE p.product_id IN (6, 8, 9) ORDER BY p.product_id;`);

// h-03
await q("h-03 types", "hospital", `SELECT DATE '2026-11-14' AS plain_date, TIMESTAMP '2026-11-14 09:30:00' AS stamp,
       TIMESTAMPTZ '2026-11-14 09:30:00+00' AS stamp_tz, INTERVAL '30 days' AS duration;`);
await q("h-03 extract", "hospital", `SELECT a.admission_id, a.room, a.admitted_at,
       extract(YEAR FROM a.admitted_at) AS yr, extract(MONTH FROM a.admitted_at) AS mon,
       extract(DOW FROM a.admitted_at) AS dow, extract(HOUR FROM a.admitted_at) AS hr,
       date_part('hour', a.admitted_at) AS hr_too
FROM admissions a ORDER BY a.admission_id LIMIT 6;`);
await q("h-03 age", "hospital", `SELECT p.first_name, p.last_name, p.dob,
       age(DATE '2026-11-14', p.dob) AS age_asof,
       extract(YEAR FROM age(DATE '2026-11-14', p.dob)) AS age_years
FROM patients p ORDER BY p.dob LIMIT 6;`);

// h-04
await q("h-04 interval", "hospital", `SELECT pr.prescription_id, pr.medication, pr.start_date,
       pr.start_date + INTERVAL '14 days' AS checkup_ts,
       (pr.start_date + INTERVAL '14 days')::date AS checkup_date,
       pr.start_date + 14 AS plus_14_days
FROM prescriptions pr WHERE pr.end_date IS NULL ORDER BY pr.prescription_id;`);
await q("h-04 tenure", "hr", `SELECT e.first_name || ' ' || e.last_name AS employee, e.hire_date,
       DATE '2026-11-14' - e.hire_date AS days_employed,
       round((DATE '2026-11-14' - e.hire_date) / 365.25, 1) AS years_employed
FROM employees e WHERE e.terminated IS NULL ORDER BY days_employed DESC LIMIT 6;`);
await q("h-04 stay", "hospital", `SELECT a.admission_id, p.first_name || ' ' || p.last_name AS patient,
       a.admitted_at::date AS admitted, a.discharged_at::date AS discharged,
       a.discharged_at::date - a.admitted_at::date AS stay_nights
FROM admissions a JOIN patients p ON p.patient_id = a.patient_id
WHERE a.discharged_at IS NOT NULL ORDER BY a.admission_id LIMIT 8;`);
await q("h-04 trunc", "hospital", `SELECT date_trunc('day', TIMESTAMP '2026-11-14 09:42:17') AS to_day,
       date_trunc('week', TIMESTAMP '2026-11-14 09:42:17') AS to_week,
       date_trunc('month', TIMESTAMP '2026-11-14 09:42:17') AS to_month,
       date_trunc('year', TIMESTAMP '2026-11-14 09:42:17') AS to_year;`);
await q("h-04 buckets", "hospital", `SELECT date_trunc('year', a.admitted_at)::date AS admitted_year,
       count(*) AS admissions,
       count(*) FILTER (WHERE a.discharged_at IS NOT NULL) AS closed,
       round(avg(a.discharged_at::date - a.admitted_at::date), 1) AS avg_stay_nights
FROM admissions a GROUP BY date_trunc('year', a.admitted_at)::date ORDER BY admitted_year;`);

// h-05
await q("h-05 to_char dates", "banking", `SELECT a.account_id, a.opened,
       to_char(a.opened, 'YYYY-MM') AS year_month,
       to_char(a.opened, 'Mon YYYY') AS pretty,
       to_char(a.opened, 'FMDay, DD Mon YYYY') AS very_pretty
FROM accounts a ORDER BY a.account_id LIMIT 5;`);
await q("h-05 to_char money", "ecommerce", `SELECT p.name, p.price,
       to_char(p.price, 'FM$999G999.00') AS price_tag,
       to_char(p.price, '999G999D99') AS padded
FROM products p ORDER BY p.product_id LIMIT 6;`);
await q("h-05 to_date", "banking", `SELECT to_date('2026-11-14', 'YYYY-MM-DD') AS parsed_date,
       to_date('14 Nov 2026', 'DD Mon YYYY') AS parsed_human,
       to_timestamp('2026-11-14 09:30', 'YYYY-MM-DD HH24:MI') AS parsed_stamp;`);
await q("h-05 to_date ERROR", "banking", `SELECT to_date('14/31/2026', 'YYYY-MM-DD');`);
await q("h-05 cast", "banking", `SELECT CAST('2026-11-14' AS date) AS via_cast,
       '2026-11-14'::date AS via_shorthand,
       a.account_id, a.account_id::text || '-' || upper(a.account_type) AS account_code,
       a.balance::int AS whole_dollars
FROM accounts a ORDER BY a.account_id LIMIT 4;`);
await q("h-05 safe cast", "banking", `SELECT v.txt,
       CASE WHEN v.txt ~ '^\d+$' THEN v.txt::int ELSE NULL END AS safe_int
FROM (VALUES ('3010'), ('ext. 4'), ('555'), ('N/A')) AS v(txt);`);
await q("h-05 sort right", "ecommerce", `SELECT p.name, p.price, to_char(p.price, 'FM$999G999.00') AS price_tag
FROM products p ORDER BY p.price DESC LIMIT 5;`);
await q("h-05 sort wrong", "ecommerce", `SELECT p.name, to_char(p.price, 'FM$999G999.00') AS price_tag
FROM products p ORDER BY price_tag LIMIT 5;`);

// exercises
await q("ex b1", "ecommerce", `SELECT c.first_name || ' ' || c.last_name AS customer,
       initcap(c.city) || ', ' || upper(c.state) AS ship_to
FROM customers c ORDER BY c.customer_id LIMIT 8;`);
await q("ex b2", "hr", `SELECT e.first_name || ' ' || e.last_name AS employee,
       split_part(e.email, '@', 1) AS username,
       split_part(e.email, '@', 2) AS domain
FROM employees e WHERE e.terminated IS NULL ORDER BY e.employee_id LIMIT 8;`);
await q("ex b3", "university", `SELECT c.code, c.title,
       split_part(c.code, ' ', 1) AS subject,
       split_part(c.code, ' ', 2) AS course_number
FROM courses c ORDER BY c.code LIMIT 8;`);
await q("ex b4", "retail", `SELECT upper(left(p.category, 3)) || '-' || lpad(p.product_id::text, 3, '0') AS sku,
       p.name, p.category
FROM products p ORDER BY p.product_id LIMIT 8;`);
await q("ex i1", "hospital", `SELECT to_char(date_trunc('month', a.admitted_at), 'YYYY-MM') AS month,
       count(*) AS admissions,
       round(avg(a.discharged_at::date - a.admitted_at::date), 1) AS avg_stay_nights
FROM admissions a WHERE a.admitted_at >= TIMESTAMP '2026-01-01'
GROUP BY date_trunc('month', a.admitted_at)
ORDER BY date_trunc('month', a.admitted_at);`);
await q("ex i2", "ecommerce", `SELECT c.customer_id,
       left(c.email, 2) || '*****' || substring(c.email FROM position('@' IN c.email)) AS masked_email
FROM customers c ORDER BY c.customer_id LIMIT 8;`);
await q("ex i3", "banking", `SELECT b.name,
       to_char(b.assets, 'FM$999G999G999D00') AS assets_formatted,
       round(b.assets / 1000000, 1) AS assets_millions
FROM branches b ORDER BY b.assets DESC;`);
await q("ex i4", "hr", `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.hire_date,
       DATE '2026-11-14' - e.hire_date AS days_employed,
       round((DATE '2026-11-14' - e.hire_date) / 365.25, 1) AS years_employed
FROM employees e
WHERE (DATE '2026-11-14' - e.hire_date) > 5 * 365.25 AND e.terminated IS NULL
ORDER BY days_employed DESC LIMIT 10;`);
await q("ex a1", "hospital", `SELECT p.first_name || ' ' || p.last_name AS patient,
       a1.admission_id AS first_stay,
       a2.admission_id AS readmission,
       a2.admitted_at::date - a1.discharged_at::date AS days_between
FROM admissions a1
JOIN admissions a2 ON a2.patient_id = a1.patient_id AND a2.admitted_at > a1.discharged_at
JOIN patients p ON p.patient_id = a1.patient_id
WHERE a2.admitted_at::date - a1.discharged_at::date <= 30
ORDER BY days_between;`);
await q("ex a2", "ecommerce", `SELECT to_char(date_trunc('month', o.order_date), 'YYYY-MM') AS month,
       count(*) AS orders,
       round(sum(o.total), 2) AS revenue
FROM orders o
WHERE o.status <> 'cancelled' AND o.order_date >= TIMESTAMP '2026-01-01'
GROUP BY date_trunc('month', o.order_date)
ORDER BY date_trunc('month', o.order_date);`);
await q("ex a3", "hr", `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.hire_date,
       CASE
         WHEN make_date(2026, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) >= DATE '2026-11-14'
         THEN make_date(2026, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int)
         ELSE make_date(2027, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int)
       END AS next_anniversary,
       CASE
         WHEN make_date(2026, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) >= DATE '2026-11-14'
         THEN make_date(2026, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) - DATE '2026-11-14'
         ELSE make_date(2027, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) - DATE '2026-11-14'
       END AS days_away
FROM employees e
WHERE e.terminated IS NULL
  AND CASE
        WHEN make_date(2026, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) >= DATE '2026-11-14'
        THEN make_date(2026, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) - DATE '2026-11-14'
        ELSE make_date(2027, extract(MONTH FROM e.hire_date)::int, extract(DAY FROM e.hire_date)::int) - DATE '2026-11-14'
      END <= 90
ORDER BY days_away;`);
await q("ex a4", "retail", `SELECT po.po_id, s.name AS store, po.ordered_on, po.expected_on,
       DATE '2026-11-14' - po.ordered_on AS days_since_ordered,
       po.expected_on - DATE '2026-11-14' AS days_until_expected
FROM purchase_orders po
JOIN stores s ON s.store_id = po.store_id
WHERE po.status IN ('pending', 'partial')
ORDER BY days_since_ordered DESC;`);
