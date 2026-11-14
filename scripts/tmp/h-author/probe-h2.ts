/** probe 2 — new/changed Part H queries (scratch, throwaway) */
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
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

async function q(label: string, ds: string, sql: string) {
  await load(ds);
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f) => f.name);
    const rows = res.rows.map((r) => cols.map((c) => cell((r as any)[c])));
    console.log(`\n### ${label}  cols=[${JSON.stringify(cols)}]  (${rows.length} rows)`);
    for (const row of rows) console.log("   ", JSON.stringify(row));
  } catch (e: any) {
    console.log(`\n### ${label}  ERROR: ${e?.message}`);
  }
}

// alias check
await q("alias month", "ecommerce", `SELECT to_char(DATE '2026-11-14', 'YYYY-MM') AS month;`);

// h-01 lab (hr badges)
await q("h-01 lab badges", "hr", `SELECT e.first_name || ' ' || e.last_name AS employee,
       upper(e.job_title) AS badge_role,
       initcap(d.name) || ' Department' AS badge_dept
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 6;`);

// h-01 trim block (with btrim)
await q("h-01 trim+btrim", "ecommerce", `SELECT '[' || '  Trailhead Outdoors  ' || ']' AS raw,
       '[' || trim('  Trailhead Outdoors  ') || ']' AS trimmed,
       '[' || ltrim('  Trailhead Outdoors  ') || ']' AS left_trimmed,
       '[' || rtrim('  Trailhead Outdoors  ') || ']' AS right_trimmed,
       btrim('xxSKU-0042xx', 'x') AS btrim_custom;`);

// h-02 lab (hospital surgeons ILIKE)
await q("h-02 lab surgeons", "hospital", `SELECT d.first_name || ' ' || d.last_name AS doctor,
       d.specialization
FROM doctors d
WHERE d.specialization ILIKE '%surgery%'
ORDER BY d.doctor_id;`);

// h-03 lab (banking branch ages)
await q("h-03 lab branch age", "banking", `SELECT b.name, b.opened,
       age(DATE '2026-11-14', b.opened) AS branch_age,
       extract(YEAR FROM age(DATE '2026-11-14', b.opened)) AS age_years
FROM branches b
ORDER BY b.opened;`);

// h-04 lab (retail po months)
await q("h-04 lab po months", "retail", `SELECT date_trunc('month', po.ordered_on)::date AS ordered_month,
       count(*) AS orders,
       round(sum(po.total_cost), 2) AS restock_spend
FROM purchase_orders po
GROUP BY date_trunc('month', po.ordered_on)
ORDER BY ordered_month;`);

// h-05 lab (banking customer since lines)
await q("h-05 lab since line", "banking", `SELECT cu.first_name || ' ' || cu.last_name AS customer,
       cu.since,
       'Customer since ' || to_char(cu.since, 'Mon YYYY') AS since_line,
       extract(YEAR FROM age(DATE '2026-11-14', cu.since)) AS years_with_bank
FROM customers cu
ORDER BY cu.since
LIMIT 6;`);

// h-05 safe cast with [0-9]
await q("h-05 safe cast", "banking", `SELECT v.txt,
       CASE WHEN v.txt ~ '^[0-9]+$' THEN v.txt::int ELSE NULL END AS safe_int
FROM (VALUES ('3010'), ('ext. 4'), ('555'), ('N/A')) AS v(txt);`);

// h-05 second expectError: bad cast
await q("h-05 cast ERROR", "banking", `SELECT 'ext. 4'::int;`);

// h-i1 renamed alias
await q("ex i1 renamed", "hospital", `SELECT to_char(date_trunc('month', a.admitted_at), 'YYYY-MM') AS admit_month,
       count(*) AS admissions,
       round(avg(a.discharged_at::date - a.admitted_at::date), 1) AS avg_stay_nights
FROM admissions a WHERE a.admitted_at >= TIMESTAMP '2026-01-01'
GROUP BY date_trunc('month', a.admitted_at)
ORDER BY date_trunc('month', a.admitted_at);`);

// h-a2 renamed alias
await q("ex a2 renamed", "ecommerce", `SELECT to_char(date_trunc('month', o.order_date), 'YYYY-MM') AS order_month,
       count(*) AS orders,
       round(sum(o.total), 2) AS revenue
FROM orders o
WHERE o.status <> 'cancelled' AND o.order_date >= TIMESTAMP '2026-01-01'
GROUP BY date_trunc('month', o.order_date)
ORDER BY date_trunc('month', o.order_date);`);

// h-05 to_char timestamps for statements? (extra block idea: HH24:MI)
await q("h-05 time format", "hospital", `SELECT a.admission_id,
       to_char(a.admitted_at, 'Dy HH24:MI') AS admitted_pretty
FROM admissions a
ORDER BY a.admission_id
LIMIT 6;`);

// potential h-03 block: date vs timestamp display of a literal
await q("h-03 casting display", "hospital", `SELECT TIMESTAMP '2026-11-14 09:42:17' AS stamp,
       TIMESTAMP '2026-11-14 09:42:17'::date AS as_date,
       DATE '2026-11-14' + TIME '09:42' AS stamped_up;`);
