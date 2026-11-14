/* Generates the exact ExpectShape for case-study reference solutions by
 * running them on real PGlite. Output is pasted into case-studies.ts. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const solutions: Record<string, { dataset: string; ordered: boolean; sql: string }[]> = {
  ecommerce: [
    {
      dataset: "ecommerce",
      ordered: true,
      sql: `SELECT c.customer_id, c.first_name, c.last_name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id`,
    },
    {
      dataset: "ecommerce",
      ordered: true,
      sql: `SELECT c.first_name,
       c.last_name,
       c.city,
       count(o.order_id) AS orders,
       sum(o.total) AS total_spent
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name, c.city
ORDER BY total_spent DESC, c.customer_id
LIMIT 5`,
    },
    {
      dataset: "ecommerce",
      ordered: true,
      sql: `SELECT p.product_id, p.name, p.brand, p.price
FROM products p
WHERE NOT EXISTS (
    SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id
)
ORDER BY p.product_id`,
    },
    {
      dataset: "ecommerce",
      ordered: true,
      sql: `SELECT cat.name AS category,
       count(r.review_id) AS reviews,
       round(avg(r.stars), 2) AS avg_stars
FROM categories cat
JOIN products p ON p.category_id = cat.category_id
LEFT JOIN reviews r ON r.product_id = p.product_id
GROUP BY cat.name
ORDER BY reviews DESC, cat.name`,
    },
    {
      dataset: "ecommerce",
      ordered: true,
      sql: `SELECT to_char(date_trunc('month', o.order_date), 'YYYY-MM') AS month,
       count(*) AS orders,
       sum(o.total) AS revenue
FROM orders o
WHERE o.status <> 'cancelled'
  AND o.order_date >= DATE '2026-01-01'
GROUP BY 1
ORDER BY 1`,
    },
  ],
  hospital: [
    {
      dataset: "hospital",
      ordered: true,
      sql: `SELECT a.admission_id,
       p.first_name || ' ' || p.last_name AS patient,
       d.first_name || ' ' || d.last_name AS doctor,
       dep.name AS department,
       a.room,
       a.admitted_at
FROM admissions a
JOIN patients p ON p.patient_id = a.patient_id
JOIN doctors d ON d.doctor_id = a.doctor_id
JOIN departments dep ON dep.dept_id = a.dept_id
WHERE a.discharged_at IS NULL
ORDER BY a.admission_id`,
    },
    {
      dataset: "hospital",
      ordered: true,
      sql: `SELECT dep.name AS department,
       count(a.admission_id) AS admissions,
       round(avg(a.bill_total), 2) AS avg_bill
FROM departments dep
LEFT JOIN admissions a ON a.dept_id = dep.dept_id
GROUP BY dep.name
ORDER BY admissions DESC, dep.name`,
    },
    {
      dataset: "hospital",
      ordered: false,
      sql: `SELECT a1.admission_id,
       a1.patient_id,
       a1.admitted_at,
       a0.discharged_at AS previous_discharge
FROM admissions a0
JOIN admissions a1
  ON a1.patient_id = a0.patient_id
 AND a1.admitted_at > a0.discharged_at
 AND a1.admitted_at < a0.discharged_at + INTERVAL '30 days'
ORDER BY a1.admission_id`,
    },
    {
      dataset: "hospital",
      ordered: true,
      sql: `SELECT dep.name AS department,
       count(lr.result_id) AS lab_tests,
       count(*) FILTER (WHERE lr.is_abnormal) AS abnormal,
       round(100.0 * count(*) FILTER (WHERE lr.is_abnormal) / count(lr.result_id), 1) AS abnormal_pct
FROM departments dep
JOIN admissions a ON a.dept_id = dep.dept_id
JOIN lab_results lr ON lr.admission_id = a.admission_id
GROUP BY dep.name
ORDER BY abnormal_pct DESC`,
    },
    {
      dataset: "hospital",
      ordered: true,
      sql: `SELECT d.doctor_id,
       d.first_name || ' ' || d.last_name AS doctor,
       dep.name AS department
FROM doctors d
JOIN departments dep ON dep.dept_id = d.dept_id
WHERE NOT EXISTS (
    SELECT 1 FROM admissions a WHERE a.doctor_id = d.doctor_id
)
ORDER BY d.doctor_id`,
    },
  ],
  university: [
    {
      dataset: "university",
      ordered: true,
      sql: `SELECT c.course_id, c.code, c.title, c.credits
FROM courses c
WHERE NOT EXISTS (
    SELECT 1 FROM enrollments e WHERE e.course_id = c.course_id
)
ORDER BY c.course_id`,
    },
    {
      dataset: "university",
      ordered: true,
      sql: `SELECT d.code AS major,
       count(s.student_id) AS students,
       round(avg(s.gpa), 2) AS avg_gpa
FROM departments d
JOIN students s ON s.major_dept_id = d.dept_id
GROUP BY d.code
ORDER BY students DESC, d.code`,
    },
    {
      dataset: "university",
      ordered: true,
      sql: `SELECT s.first_name, s.last_name, c.code, e.term
FROM enrollments e
JOIN students s ON s.student_id = e.student_id
JOIN courses c ON c.course_id = e.course_id
WHERE e.term = '2026F'
  AND e.grade IS NULL
ORDER BY s.last_name`,
    },
    {
      dataset: "university",
      ordered: false,
      sql: `WITH RECURSIVE unlock AS (
    SELECT course_id FROM courses WHERE code = 'CS 410'
    UNION
    SELECT cp.prereq_id
    FROM course_prerequisites cp
    JOIN unlock u ON cp.course_id = u.course_id
)
SELECT DISTINCT c.code, c.title
FROM unlock
JOIN courses c ON c.course_id = unlock.course_id
ORDER BY c.code`,
    },
    {
      dataset: "university",
      ordered: true,
      sql: `SELECT p.first_name || ' ' || p.last_name AS professor,
       pd.code AS home_dept,
       c.code AS course,
       cd.code AS course_dept
FROM professors p
JOIN departments pd ON pd.dept_id = p.dept_id
JOIN courses c ON c.prof_id = p.prof_id
JOIN departments cd ON cd.dept_id = c.dept_id
WHERE c.dept_id <> p.dept_id
ORDER BY professor`,
    },
  ],
  banking: [
    {
      dataset: "banking",
      ordered: true,
      sql: `SELECT b.name AS branch,
       b.city,
       count(a.account_id) AS accounts,
       round(sum(a.balance), 2) AS total_balance
FROM branches b
LEFT JOIN accounts a ON a.branch_id = b.branch_id
GROUP BY b.name, b.city
ORDER BY total_balance DESC`,
    },
    {
      dataset: "banking",
      ordered: true,
      sql: `SELECT l.loan_id,
       c.first_name || ' ' || c.last_name AS customer,
       l.status,
       lp.paid_on,
       lp.amount
FROM loans l
JOIN loan_payments lp ON lp.loan_id = l.loan_id
JOIN customers c ON c.customer_id = l.customer_id
WHERE l.status = 'paid_off'
  AND lp.paid_on > (
      SELECT max(lp2.paid_on)
      FROM loan_payments lp2
      WHERE lp2.loan_id = l.loan_id
        AND lp2.paid_on < lp.paid_on
        AND lp2.amount > 1000
  )
ORDER BY l.loan_id, lp.paid_on`,
    },
    {
      dataset: "banking",
      ordered: true,
      sql: `SELECT channel,
       count(*) FILTER (WHERE txn_type = 'deposit') AS deposits,
       round(sum(amount) FILTER (WHERE txn_type = 'deposit'), 2) AS deposited,
       count(*) FILTER (WHERE txn_type = 'withdrawal') AS withdrawals,
       round(sum(amount) FILTER (WHERE txn_type = 'withdrawal'), 2) AS withdrawn
FROM transactions
GROUP BY channel
ORDER BY deposited DESC`,
    },
    {
      dataset: "banking",
      ordered: true,
      sql: `SELECT t.account_id,
       count(*) AS transactions,
       min(t.occurred_at) AS first_txn,
       max(t.occurred_at) AS last_txn
FROM transactions t
GROUP BY t.account_id
ORDER BY transactions DESC, t.account_id
LIMIT 5`,
    },
    {
      dataset: "banking",
      ordered: true,
      sql: `SELECT DISTINCT c.customer_id,
       c.first_name || ' ' || c.last_name AS customer,
       c.risk_rating
FROM customers c
JOIN accounts a ON a.customer_id = c.customer_id
JOIN transactions t ON t.account_id = a.account_id
WHERE t.txn_type = 'fee'
ORDER BY c.customer_id`,
    },
  ],
  retail: [
    {
      dataset: "retail",
      ordered: true,
      sql: `SELECT s.name AS store,
       p.name AS product,
       i.on_hand,
       i.reorder_level
FROM inventory i
JOIN stores s ON s.store_id = i.store_id
JOIN products p ON p.product_id = i.product_id
WHERE i.on_hand < i.reorder_level
ORDER BY s.name, p.name`,
    },
    {
      dataset: "retail",
      ordered: true,
      sql: `SELECT s.name AS store,
       round(sum(i.on_hand * p.cost), 2) AS stock_value
FROM stores s
JOIN inventory i ON i.store_id = s.store_id
JOIN products p ON p.product_id = i.product_id
GROUP BY s.name
ORDER BY stock_value DESC`,
    },
    {
      dataset: "retail",
      ordered: false,
      sql: `SELECT p.product_id,
       p.name,
       p.cost,
       p.price,
       round(p.price - p.cost, 2) AS margin
FROM products p
WHERE p.price < p.cost
ORDER BY p.product_id`,
    },
    {
      dataset: "retail",
      ordered: true,
      sql: `SELECT po.po_id,
       s.name AS store,
       sup.name AS supplier,
       po.ordered_on,
       po.expected_on,
       po.status,
       po.total_cost
FROM purchase_orders po
JOIN stores s ON s.store_id = po.store_id
JOIN suppliers sup ON sup.supplier_id = po.supplier_id
WHERE po.status IN ('pending', 'partial')
  AND po.expected_on < DATE '2026-11-14'
ORDER BY po.expected_on`,
    },
    {
      dataset: "retail",
      ordered: true,
      sql: `SELECT sup.name AS supplier,
       count(po.po_id) AS orders,
       round(sum(po.total_cost) FILTER (WHERE po.status <> 'cancelled'), 2) AS spend
FROM suppliers sup
LEFT JOIN purchase_orders po ON po.supplier_id = sup.supplier_id
GROUP BY sup.name
ORDER BY spend DESC NULLS LAST, sup.name`,
    },
  ],
  hr: [
    {
      dataset: "hr",
      ordered: true,
      sql: `SELECT d.name AS department,
       count(e.employee_id) AS headcount,
       round(sum(e.salary), 2) AS payroll
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id AND e.terminated IS NULL
GROUP BY d.name
ORDER BY headcount DESC, d.name`,
    },
    {
      dataset: "hr",
      ordered: true,
      sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       m.first_name || ' ' || m.last_name AS manager
FROM employees e
LEFT JOIN employees m ON m.employee_id = e.manager_id
WHERE e.terminated IS NULL
ORDER BY e.employee_id`,
    },
    {
      dataset: "hr",
      ordered: true,
      sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       s.effective AS raise_date,
       s.amount AS new_salary,
       round(s.amount - lag(s.amount) OVER (PARTITION BY s.employee_id ORDER BY s.effective), 2) AS raise
FROM salaries s
JOIN employees e ON e.employee_id = s.employee_id
ORDER BY raise DESC NULLS LAST
LIMIT 3`,
    },
    {
      dataset: "hr",
      ordered: false,
      sql: `SELECT ep.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       sum(ep.allocation_pct) AS total_allocation,
       count(*) AS projects
FROM employee_projects ep
JOIN employees e ON e.employee_id = ep.employee_id
GROUP BY ep.employee_id, e.first_name, e.last_name
HAVING sum(ep.allocation_pct) > 100
ORDER BY total_allocation DESC`,
    },
    {
      dataset: "hr",
      ordered: true,
      sql: `SELECT d.name AS department,
       count(pr.review_id) AS reviews,
       round(avg(pr.rating), 2) AS avg_rating
FROM departments d
JOIN employees e ON e.dept_id = d.dept_id
JOIN performance_reviews pr ON pr.employee_id = e.employee_id
WHERE pr.review_cycle = '2025-H2'
GROUP BY d.name
ORDER BY avg_rating DESC`,
    },
  ],
};

/* normalize like the verifier */
function canonDate(d: Date): string {
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const date = `${y}-${mo}-${day}`;
  const h = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  if (h === "00" && mi === "00" && s === "00") return date;
  return `${date} ${h}:${mi}:${s}`;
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
async function engine(dataset: string) {
  if (!engines.has(dataset)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
    engines.set(dataset, db);
  }
  return engines.get(dataset)!;
}

for (const [caseId, qs] of Object.entries(solutions)) {
  console.log(`\n===== ${caseId} =====`);
  for (let i = 0; i < qs.length; i++) {
    const { sql, ordered } = qs[i];
    const db = await engine(qs[i].dataset);
    try {
      const res = await db.query(sql);
      const columns = res.fields.map((f: { name: string }) => f.name);
      const rows = res.rows.map((r: Record<string, unknown>) => columns.map((c: string) => cell(r[c])));
      console.log(`\n--- ${caseId}-q${i + 1} (ordered=${ordered}) ---`);
      console.log("columns:", JSON.stringify(columns));
      console.log("rows:", JSON.stringify(rows));
    } catch (e: any) {
      console.log(`--- ${caseId}-q${i + 1} ERROR: ${e.message}`);
    }
  }
}
