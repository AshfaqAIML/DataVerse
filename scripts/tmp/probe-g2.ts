/** probe-g2.ts — second batch of Part G candidate queries. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return v.toISOString().replace("T", " ").slice(0, 19);
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

interface Q { id: string; dataset: string; sql: string }

const queries: Q[] = [
  {
    id: "g02-fanout-payments-wrong",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       round(sum(oi.quantity * oi.unit_price), 2) AS items_value,
       round(sum(p.amount), 2) AS payments_summed
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
JOIN payments p    ON p.order_id = o.order_id
GROUP BY o.order_id
ORDER BY o.order_id
LIMIT 4;`,
  },
  {
    id: "g02-agg-then-join-right",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       items.items_value,
       pay.amount_paid
FROM (SELECT order_id,
             sum(quantity * unit_price) AS items_value
      FROM order_items
      GROUP BY order_id) items
JOIN (SELECT order_id,
             sum(amount) AS amount_paid
      FROM payments
      GROUP BY order_id) pay ON pay.order_id = items.order_id
JOIN orders o ON o.order_id = items.order_id
ORDER BY o.order_id
LIMIT 4;`,
  },
  {
    id: "g01-lab-branches",
    dataset: "banking",
    sql: `SELECT a.account_id, a.account_type, a.balance
FROM accounts a
WHERE a.branch_id IN (SELECT branch_id FROM branches WHERE city <> 'Springfield')
ORDER BY a.account_id
LIMIT 6;`,
  },
  {
    id: "g03-lab-no-enrollments",
    dataset: "university",
    sql: `SELECT c.code, c.title, c.credits
FROM courses c
WHERE NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id = c.course_id)
ORDER BY c.code;`,
  },
  {
    id: "g04-lab-branch-stats",
    dataset: "banking",
    sql: `WITH branch_stats AS (
    SELECT branch_id,
           count(*) AS accounts,
           round(sum(balance), 2) AS total_deposits
    FROM accounts
    WHERE is_active
    GROUP BY branch_id
)
SELECT b.name,
       bs.accounts,
       bs.total_deposits
FROM branches b
JOIN branch_stats bs ON bs.branch_id = b.branch_id
ORDER BY bs.total_deposits DESC;`,
  },
  {
    id: "ex-b3-no-round",
    dataset: "university",
    sql: `SELECT s.student_id, s.first_name, s.last_name, s.gpa
FROM students s
WHERE s.gpa > (SELECT avg(s2.gpa) FROM students s2)
ORDER BY s.gpa DESC, s.student_id;`,
  },
  {
    id: "g05-conditional-final",
    dataset: "ecommerce",
    sql: `SELECT c.first_name || ' ' || c.last_name AS customer,
       count(*) AS orders,
       sum(CASE WHEN o.status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       count(*) FILTER (WHERE o.status = 'delivered') AS delivered_too,
       sum(CASE WHEN o.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY orders DESC, c.customer_id
LIMIT 6;`,
  },
  {
    id: "g01-notin-trap-count",
    dataset: "hr",
    sql: `SELECT count(*) AS rows_returned
FROM employees e
WHERE e.employee_id NOT IN (SELECT manager_id FROM employees);`,
  },
  {
    id: "g03-notin-poisoned",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title
FROM employees e
WHERE e.employee_id NOT IN (SELECT manager_id FROM employees)
  AND e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 4;`,
  },
  {
    id: "g06-unbounded-would-hang-check-cycle",
    dataset: "university",
    sql: `SELECT count(*) AS n_edges FROM course_prerequisites;`,
  },
  {
    id: "g02-scalar-select-corr",
    dataset: "hr",
    sql: `SELECT d.name AS department,
       (SELECT count(*) FROM employees e
        WHERE e.dept_id = d.dept_id AND e.terminated IS NULL) AS headcount
FROM departments d
ORDER BY headcount DESC, d.name;`,
  },
];

const byDataset = new Map<string, Q[]>();
for (const q of queries) {
  if (!byDataset.has(q.dataset)) byDataset.set(q.dataset, []);
  byDataset.get(q.dataset)!.push(q);
}

for (const [dataset, qs] of byDataset) {
  const db = new PGlite();
  await db.exec("SELECT 1");
  await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  for (const q of qs) {
    try {
      const res = await db.query(q.sql);
      const cols = res.fields.map((f: { name: string }) => f.name);
      const rows = res.rows.map((r: Record<string, unknown>) =>
        cols.map((c: string) => cell(r[c]))
      );
      console.log(`\n### ${q.id} [${dataset}] -> ${rows.length} rows`);
      console.log(`    cols: ${JSON.stringify(cols)}`);
      for (const r of rows.slice(0, 16)) console.log(`    ${JSON.stringify(r)}`);
      if (rows.length > 16) console.log(`    ... ${rows.length - 16} more`);
    } catch (err: any) {
      console.log(`\n### ${q.id} [${dataset}] -> ERROR: ${err?.message}`);
    }
  }
}
