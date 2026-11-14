/**
 * probe-g.ts — pre-flight all candidate Part G queries.
 * Runs each query on a fresh dataset copy and prints row count + rows.
 */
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

const engines = new Map<string, PGlite>();
async function fresh(dataset: string): Promise<PGlite> {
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
}

const queries: Q[] = [
  // ---- g-01 (hr): subqueries in WHERE ----
  {
    id: "g01-remote-depts",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       d.name AS department
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.dept_id IN (SELECT dept_id FROM departments WHERE location = 'Remote')
  AND e.terminated IS NULL
ORDER BY e.employee_id;`,
  },
  {
    id: "g01-notin-trap",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee
FROM employees e
WHERE e.employee_id NOT IN (SELECT manager_id FROM employees);`,
  },
  {
    id: "g01-notin-fixed",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title
FROM employees e
WHERE e.employee_id NOT IN (SELECT manager_id FROM employees
                            WHERE manager_id IS NOT NULL)
  AND e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 6;`,
  },
  {
    id: "g01-all-sales",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       e.salary
FROM employees e
WHERE e.salary > ALL (SELECT e2.salary FROM employees e2
                      WHERE e2.dept_id = 4)
  AND e.terminated IS NULL
ORDER BY e.salary DESC;`,
  },
  {
    id: "g01-any-check",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       e.salary
FROM employees e
WHERE e.salary > ANY (SELECT e2.salary FROM employees e2
                      WHERE e2.dept_id = 4)
  AND e.dept_id = 2
  AND e.terminated IS NULL
ORDER BY e.salary DESC
LIMIT 6;`,
  },
  {
    id: "g01-scalar-avg",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       e.salary
FROM employees e
WHERE e.salary > (SELECT round(avg(e2.salary), 2) FROM employees e2
                  WHERE e2.terminated IS NULL)
  AND e.terminated IS NULL
ORDER BY e.salary DESC;`,
  },
  {
    id: "g01-scalar-error",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee
FROM employees e
WHERE e.salary > (SELECT e2.salary FROM employees e2 WHERE e2.dept_id = 4);`,
  },

  // ---- g-02 (ecommerce): subqueries in SELECT and FROM ----
  {
    id: "g02-scalar-select",
    dataset: "ecommerce",
    sql: `SELECT p.name,
       p.price,
       (SELECT count(*) FROM reviews r WHERE r.product_id = p.product_id) AS reviews
FROM products p
ORDER BY p.price DESC
LIMIT 6;`,
  },
  {
    id: "g02-derived-table",
    dataset: "ecommerce",
    sql: `SELECT p.name,
       r.n_reviews,
       round(r.avg_stars, 2) AS avg_stars
FROM (SELECT product_id,
             count(*) AS n_reviews,
             avg(stars) AS avg_stars
      FROM reviews
      GROUP BY product_id) r
JOIN products p ON p.product_id = r.product_id
ORDER BY r.n_reviews DESC, p.product_id
LIMIT 6;`,
  },
  {
    id: "g02-agg-then-join",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       o.status,
       items.n_products,
       items.order_value
FROM (SELECT order_id,
             count(*) AS n_products,
             sum(quantity * unit_price) AS order_value
      FROM order_items
      GROUP BY order_id) items
JOIN orders o ON o.order_id = items.order_id
ORDER BY items.order_value DESC
LIMIT 6;`,
  },
  {
    id: "g02-fanout-wrong",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       count(*) AS n_products,
       sum(oi.quantity * oi.unit_price) AS order_value
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
GROUP BY o.order_id
ORDER BY order_value DESC
LIMIT 3;`,
  },

  // ---- g-03 (ecommerce + hr): correlated + EXISTS ----
  {
    id: "g03-correlated-dept-avg",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       e.salary,
       (SELECT round(avg(e2.salary), 2) FROM employees e2
        WHERE e2.dept_id = e.dept_id AND e2.terminated IS NULL) AS dept_avg
FROM employees e
WHERE e.salary > (SELECT avg(e2.salary) FROM employees e2
                  WHERE e2.dept_id = e.dept_id AND e2.terminated IS NULL)
  AND e.terminated IS NULL
ORDER BY e.salary DESC
LIMIT 8;`,
  },
  {
    id: "g03-exists",
    dataset: "ecommerce",
    sql: `SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS customer
FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE o.customer_id = c.customer_id
                AND o.status = 'delivered')
ORDER BY c.customer_id
LIMIT 6;`,
  },
  {
    id: "g03-not-exists",
    dataset: "ecommerce",
    sql: `SELECT p.product_id, p.name, p.price
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items oi
                  WHERE oi.product_id = p.product_id)
ORDER BY p.product_id;`,
  },
  {
    id: "g03-exists-beats-in",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employees e2
                  WHERE e2.manager_id = e.employee_id)
  AND e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 6;`,
  },
  {
    id: "g03-notin-safe-check",
    dataset: "hr",
    sql: `SELECT count(*) AS nonmanagers
FROM employees e
WHERE e.employee_id NOT IN (SELECT manager_id FROM employees
                            WHERE manager_id IS NOT NULL)
  AND e.terminated IS NULL;`,
  },

  // ---- g-04 (banking): CTEs ----
  {
    id: "g04-one-cte",
    dataset: "banking",
    sql: `WITH fee_totals AS (
    SELECT account_id, count(*) AS n_fees, sum(amount) AS fees_paid
    FROM transactions
    WHERE txn_type = 'fee'
    GROUP BY account_id
)
SELECT c.first_name || ' ' || c.last_name AS customer,
       f.n_fees,
       f.fees_paid
FROM fee_totals f
JOIN accounts a ON a.account_id = f.account_id
JOIN customers c ON c.customer_id = a.customer_id
ORDER BY f.fees_paid DESC, customer;`,
  },
  {
    id: "g04-multi-cte",
    dataset: "banking",
    sql: `WITH account_activity AS (
    SELECT account_id,
           count(*) AS txns,
           max(amount) AS biggest
    FROM transactions
    GROUP BY account_id
),
busy_accounts AS (
    SELECT account_id, txns
    FROM account_activity
    WHERE txns >= 10
)
SELECT a.account_id,
       a.account_type,
       b.txns
FROM busy_accounts b
JOIN accounts a ON a.account_id = b.account_id
ORDER BY b.txns DESC, a.account_id;`,
  },
  {
    id: "g04-cte-vs-derived",
    dataset: "banking",
    sql: `WITH per_account AS (
    SELECT account_id, count(*) AS txns
    FROM transactions
    GROUP BY account_id
)
SELECT a.account_id,
       a.account_type,
       pa.txns
FROM accounts a
JOIN per_account pa ON pa.account_id = a.account_id
WHERE pa.txns > (SELECT avg(txns) FROM per_account)
ORDER BY pa.txns DESC;`,
  },

  // ---- g-05 (ecommerce + university): CASE ----
  {
    id: "g05-searched",
    dataset: "ecommerce",
    sql: `SELECT p.name,
       p.price,
       CASE
           WHEN p.price >= 1000 THEN 'premium'
           WHEN p.price >= 200  THEN 'mid-range'
           ELSE 'budget'
       END AS price_band
FROM products p
ORDER BY p.price DESC
LIMIT 8;`,
  },
  {
    id: "g05-simple-case",
    dataset: "university",
    sql: `SELECT e.student_id,
       s.first_name,
       c.code,
       e.grade,
       CASE e.grade
           WHEN 'A' THEN 4.0
           WHEN 'B' THEN 3.0
           WHEN 'C' THEN 2.0
           WHEN 'D' THEN 1.0
           ELSE 0.0
       END AS grade_points
FROM enrollments e
JOIN students s ON s.student_id = e.student_id
JOIN courses c ON c.course_id = e.course_id
WHERE e.grade IS NOT NULL
ORDER BY e.student_id, c.code
LIMIT 6;`,
  },
  {
    id: "g05-order-by",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       o.status,
       o.total
FROM orders o
WHERE o.order_date >= TIMESTAMP '2025-09-01'
ORDER BY CASE o.status
             WHEN 'pending' THEN 1
             WHEN 'paid' THEN 2
             WHEN 'shipped' THEN 3
             WHEN 'delivered' THEN 4
             ELSE 5
         END,
         o.order_id
LIMIT 8;`,
  },
  {
    id: "g05-conditional-agg",
    dataset: "ecommerce",
    sql: `SELECT c.first_name || ' ' || c.last_name AS customer,
       sum(CASE WHEN o.status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       sum(CASE WHEN o.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled,
       count(*) FILTER (WHERE o.status = 'delivered') AS delivered_filter
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY delivered DESC, c.customer_id
LIMIT 6;`,
  },

  // ---- g-06 (scratch + university + hr): recursive CTEs ----
  {
    id: "g06-count-10",
    dataset: "ecommerce",
    sql: `WITH RECURSIVE counting AS (
    SELECT 1 AS n
    UNION ALL
    SELECT n + 1 FROM counting WHERE n < 10
)
SELECT n FROM counting ORDER BY n;`,
  },
  {
    id: "g06-prereq-chain",
    dataset: "university",
    sql: `WITH RECURSIVE prereq_chain AS (
    SELECT cp.prereq_id, c.code, 1 AS depth
    FROM course_prerequisites cp
    JOIN courses c ON c.course_id = cp.prereq_id
    WHERE cp.course_id = 6
    UNION ALL
    SELECT cp.prereq_id, c.code, pc.depth + 1
    FROM prereq_chain pc
    JOIN course_prerequisites cp ON cp.course_id = pc.prereq_id
    JOIN courses c ON c.course_id = cp.prereq_id
    WHERE pc.depth < 4
)
SELECT code, depth
FROM prereq_chain
ORDER BY depth, code;`,
  },
  {
    id: "g06-org-depth",
    dataset: "hr",
    sql: `WITH RECURSIVE org_chart AS (
    SELECT employee_id, 1 AS depth
    FROM employees
    WHERE manager_id IS NULL
    UNION ALL
    SELECT e.employee_id, oc.depth + 1
    FROM employees e
    JOIN org_chart oc ON e.manager_id = oc.employee_id
    WHERE oc.depth < 6
)
SELECT depth, count(*) AS employees
FROM org_chart
GROUP BY depth
ORDER BY depth;`,
  },

  // ---- exercises ----
  {
    id: "ex-b1-savings",
    dataset: "banking",
    sql: `SELECT DISTINCT c.customer_id, c.first_name, c.last_name
FROM customers c
WHERE c.customer_id IN (SELECT a.customer_id FROM accounts a
                        WHERE a.account_type = 'savings')
ORDER BY c.customer_id;`,
  },
  {
    id: "ex-b2-never-reviewed",
    dataset: "ecommerce",
    sql: `SELECT p.product_id, p.name, p.price
FROM products p
WHERE p.product_id NOT IN (SELECT r.product_id FROM reviews r)
ORDER BY p.product_id;`,
  },
  {
    id: "ex-b3-above-avg-gpa",
    dataset: "university",
    sql: `SELECT s.student_id, s.first_name, s.last_name, s.gpa
FROM students s
WHERE s.gpa > (SELECT round(avg(s2.gpa), 2) FROM students s2)
ORDER BY s.gpa DESC, s.student_id;`,
  },
  {
    id: "ex-b4-remote-emps",
    dataset: "hr",
    sql: `SELECT e.first_name || ' ' || e.last_name AS employee,
       e.job_title,
       d.name AS department
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
  AND e.dept_id IN (SELECT dept_id FROM departments
                    WHERE location <> 'New York')
ORDER BY e.employee_id
LIMIT 8;`,
  },
  {
    id: "ex-i1-not-exists-managers",
    dataset: "hr",
    sql: `SELECT e.employee_id,
       e.first_name || ' ' || e.last_name AS employee,
       e.job_title
FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employees e2
                  WHERE e2.manager_id = e.employee_id)
  AND e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 10;`,
  },
  {
    id: "ex-i2-derived-orders",
    dataset: "ecommerce",
    sql: `SELECT o.order_id,
       o.status,
       items.n_products,
       items.order_value
FROM (SELECT order_id,
             count(*) AS n_products,
             sum(quantity * unit_price) AS order_value
      FROM order_items
      GROUP BY order_id) items
JOIN orders o ON o.order_id = items.order_id
ORDER BY items.order_value DESC, o.order_id
LIMIT 5;`,
  },
  {
    id: "ex-i3-cte-busy",
    dataset: "banking",
    sql: `WITH per_account AS (
    SELECT account_id, count(*) AS txns
    FROM transactions
    GROUP BY account_id
)
SELECT a.account_id,
       a.account_type,
       per_account.txns
FROM accounts a
JOIN per_account ON per_account.account_id = a.account_id
WHERE per_account.txns > (SELECT avg(txns) FROM per_account)
ORDER BY per_account.txns DESC, a.account_id;`,
  },
  {
    id: "ex-i4-correlated-capacity",
    dataset: "university",
    sql: `SELECT c.code,
       c.title,
       c.capacity,
       (SELECT round(avg(c2.capacity), 1) FROM courses c2
        WHERE c2.dept_id = c.dept_id) AS dept_avg_capacity
FROM courses c
WHERE c.capacity > (SELECT avg(c2.capacity) FROM courses c2
                    WHERE c2.dept_id = c.dept_id)
ORDER BY c.capacity DESC, c.code;`,
  },
  {
    id: "ex-a1-conditional-agg",
    dataset: "ecommerce",
    sql: `SELECT c.first_name || ' ' || c.last_name AS customer,
       count(*) AS orders,
       sum(CASE WHEN o.status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
       sum(CASE WHEN o.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
HAVING sum(CASE WHEN o.status = 'cancelled' THEN 1 ELSE 0 END) >= 1
ORDER BY cancelled DESC, customer;`,
  },
  {
    id: "ex-a2-recursive-unlocked",
    dataset: "university",
    sql: `WITH RECURSIVE unlocked AS (
    SELECT cp.course_id, c.code, 1 AS depth
    FROM course_prerequisites cp
    JOIN courses c ON c.course_id = cp.course_id
    WHERE cp.prereq_id = 1
    UNION ALL
    SELECT cp.course_id, c.code, u.depth + 1
    FROM unlocked u
    JOIN course_prerequisites cp ON cp.prereq_id = u.course_id
    JOIN courses c ON c.course_id = cp.course_id
    WHERE u.depth < 4
)
SELECT code, depth
FROM unlocked
ORDER BY depth, code;`,
  },
  {
    id: "ex-a3-org-chain-up",
    dataset: "hr",
    sql: `WITH RECURSIVE chain AS (
    SELECT employee_id, first_name || ' ' || last_name AS employee,
           job_title, manager_id, 1 AS depth
    FROM employees
    WHERE employee_id = 28
    UNION ALL
    SELECT e.employee_id, e.first_name || ' ' || e.last_name,
           e.job_title, e.manager_id, chain.depth + 1
    FROM employees e
    JOIN chain ON e.employee_id = chain.manager_id
    WHERE chain.depth < 4
)
SELECT employee, job_title, depth
FROM chain
ORDER BY depth;`,
  },
  {
    id: "ex-a4-cte-pivot",
    dataset: "banking",
    sql: `WITH per_account AS (
    SELECT account_id,
           sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
                    THEN amount ELSE 0 END) AS inflow,
           sum(CASE WHEN txn_type IN ('withdrawal', 'transfer_out')
                    THEN amount ELSE 0 END) AS outflow
    FROM transactions
    GROUP BY account_id
)
SELECT c.first_name || ' ' || c.last_name AS customer,
       round(sum(pa.inflow), 2) AS total_in,
       round(sum(pa.outflow), 2) AS total_out,
       round(sum(pa.inflow) - sum(pa.outflow), 2) AS net
FROM per_account pa
JOIN accounts a ON a.account_id = pa.account_id
JOIN customers c ON c.customer_id = a.customer_id
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY net, c.customer_id
LIMIT 5;`,
  },
  {
    id: "lab-g05-account-health",
    dataset: "banking",
    sql: `SELECT a.account_id,
       a.account_type,
       a.balance,
       CASE
           WHEN a.balance < 0 THEN 'overdrawn'
           WHEN a.balance < 1000 THEN 'low'
           ELSE 'healthy'
       END AS health
FROM accounts a
ORDER BY a.balance
LIMIT 6;`,
  },
  {
    id: "lab-g06-org-paths",
    dataset: "hr",
    sql: `WITH RECURSIVE org_chart AS (
    SELECT employee_id,
           first_name || ' ' || last_name AS employee,
           job_title,
           1 AS depth
    FROM employees
    WHERE manager_id IS NULL
    UNION ALL
    SELECT e.employee_id,
           e.first_name || ' ' || e.last_name,
           e.job_title,
           oc.depth + 1
    FROM employees e
    JOIN org_chart oc ON e.manager_id = oc.employee_id
    WHERE oc.depth < 6
)
SELECT employee, job_title, depth
FROM org_chart
ORDER BY depth, employee_id
LIMIT 6;`,
  },
];

// Group by dataset — one PGlite engine per dataset (all queries are
// read-only, so a single fresh copy per dataset is safe).
const byDataset = new Map<string, Q[]>();
for (const q of queries) {
  if (!byDataset.has(q.dataset)) byDataset.set(q.dataset, []);
  byDataset.get(q.dataset)!.push(q);
}

for (const [dataset, qs] of byDataset) {
  const db = await fresh(dataset);
  for (const q of qs) {
    try {
      const res = await db.query(q.sql);
      const cols = res.fields.map((f: { name: string }) => f.name);
      const rows = res.rows.map((r: Record<string, unknown>) =>
        cols.map((c: string) => cell(r[c]))
      );
      console.log(`\n### ${q.id} [${q.dataset}] -> ${rows.length} rows`);
      console.log(`    cols: ${JSON.stringify(cols)}`);
      for (const r of rows.slice(0, 16)) console.log(`    ${JSON.stringify(r)}`);
      if (rows.length > 16) console.log(`    ... ${rows.length - 16} more`);
    } catch (err: any) {
      console.log(`\n### ${q.id} [${q.dataset}] -> ERROR: ${err?.message}`);
    }
  }
}
