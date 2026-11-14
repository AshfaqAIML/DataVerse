/* Scratch validation for Part C authoring — run every planned query,
 * print canonical rows so explain bullets match reality. */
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

const cases: Array<[string, string | null, string]> = [
  // ---- c-01 ecommerce
  ["c01.select-star", "ecommerce", "SELECT * FROM categories;"],
  ["c01.column-list", "ecommerce", "SELECT name, price, stock FROM products LIMIT 5;"],
  ["c01.expression", "ecommerce", "SELECT name, price, stock, price * stock AS stock_value FROM products LIMIT 5;"],
  ["c01.concat", "ecommerce", "SELECT first_name || ' ' || last_name AS customer, city FROM customers LIMIT 5;"],
  ["c01.err-namee", "ecommerce", "SELECT namee FROM categories;"],
  // ---- c-02 ecommerce
  ["c02.gt", "ecommerce", "SELECT name, price FROM products WHERE price > 500;"],
  ["c02.and", "ecommerce", "SELECT name, price, stock FROM products WHERE price < 100 AND stock >= 50;"],
  ["c02.in", "ecommerce", "SELECT first_name, city, state FROM customers WHERE state IN ('OR', 'WA');"],
  ["c02.between", "ecommerce", "SELECT name, price FROM products WHERE price BETWEEN 100 AND 300;"],
  ["c02.like", "ecommerce", "SELECT name, brand FROM products WHERE name LIKE '%Pro%';"],
  ["c02.parens", "ecommerce", "SELECT first_name, city, state FROM customers WHERE (city = 'Portland' OR city = 'Seattle') AND state <> 'WA';"],
  ["c02.isnull", "ecommerce", "SELECT first_name, last_name, phone FROM customers WHERE phone IS NULL;"],
  ["c02.eqnull", "ecommerce", "SELECT name FROM products WHERE rating = NULL;"],
  ["c02.err-quotes", "ecommerce", "SELECT first_name FROM customers WHERE city = \"Portland\";"],
  // ---- c-03 university
  ["c03.asc", "university", "SELECT first_name, last_name, city FROM students WHERE city = 'Fairview' ORDER BY last_name;"],
  ["c03.nulldesc", "university", "SELECT first_name, last_name, gpa FROM students WHERE major_dept_id = 1 ORDER BY gpa DESC;"],
  ["c03.nullslast", "university", "SELECT first_name, last_name, gpa FROM students WHERE major_dept_id = 1 ORDER BY gpa DESC NULLS LAST;"],
  ["c03.multi", "university", "SELECT code, title, credits, capacity FROM courses WHERE dept_id = 1 ORDER BY credits DESC, capacity;"],
  ["c03.enroll", "university", "SELECT first_name, last_name, enrollment_year FROM students WHERE enrollment_year >= 2024 ORDER BY enrollment_year, last_name;"],
  ["c03.alias", "university", "SELECT first_name || ' ' || last_name AS full_name, gpa FROM students WHERE city = 'Northgate' ORDER BY full_name;"],
  ["c03.err-alias", "university", "SELECT first_name, last_name, gpa * 25 AS gpa_pct FROM students WHERE gpa_pct > 90;"],
  // ---- c-04 retail
  ["c04.top5", "retail", "SELECT name, price FROM products ORDER BY price DESC, name LIMIT 5;"],
  ["c04.norder", "retail", "SELECT name, price FROM products LIMIT 3;"],
  ["c04.combo", "retail", "SELECT name, price FROM products WHERE category = 'Camping' AND price < 100 ORDER BY price DESC, name LIMIT 3;"],
  ["c04.page2", "retail", "SELECT name, price FROM products ORDER BY price DESC, name LIMIT 5 OFFSET 5;"],
  ["c04.lab", "retail", "SELECT name, contact_name, lead_time_days FROM suppliers ORDER BY lead_time_days, name LIMIT 4;"],
  // ---- c-05 banking
  ["c05.city", "banking", "SELECT DISTINCT city FROM customers ORDER BY city;"],
  ["c05.type", "banking", "SELECT DISTINCT account_type FROM accounts ORDER BY account_type;"],
  ["c05.pairs", "banking", "SELECT DISTINCT txn_type, channel FROM transactions ORDER BY txn_type, channel;"],
  ["c05.count", "banking", "SELECT count(DISTINCT city) AS cities FROM customers;"],
  ["c05.fees", "banking", "SELECT DISTINCT amount FROM transactions WHERE txn_type = 'fee' ORDER BY amount;"],
  ["c05.lab", "banking", "SELECT DISTINCT risk_rating FROM customers ORDER BY risk_rating;"],
  // ---- c-06 university
  ["c06.union", "university", "SELECT first_name, last_name, 'student' AS role FROM students WHERE gpa >= 3.8 UNION SELECT first_name, last_name, 'professor' AS role FROM professors WHERE salary >= 145000 ORDER BY role, first_name;"],
  ["c06.unionall", "university", "SELECT city FROM students WHERE enrollment_year = 2026 UNION ALL SELECT city FROM students WHERE enrollment_year = 2025;"],
  ["c06.union-dedupe", "university", "SELECT city FROM students WHERE enrollment_year = 2026 UNION SELECT city FROM students WHERE enrollment_year = 2025 ORDER BY city;"],
  ["c06.intersect", "university", "SELECT dept_id FROM courses WHERE credits = 3 INTERSECT SELECT dept_id FROM courses WHERE credits = 4 ORDER BY dept_id;"],
  ["c06.except", "university", "SELECT course_id FROM courses EXCEPT SELECT course_id FROM enrollments ORDER BY course_id;"],
  ["c06.err-cols", "university", "SELECT first_name FROM students UNION SELECT dept_id, code FROM departments;"],
  ["c06.lab", "university", "SELECT first_name || ' ' || last_name AS person, email FROM professors UNION SELECT first_name || ' ' || last_name AS person, email FROM students ORDER BY person LIMIT 12;"],
  // ---- c-07 labs
  ["c07.l1", "ecommerce", "SELECT name, price, rating FROM products WHERE price < 200 ORDER BY rating DESC LIMIT 3;"],
  ["c07.l2", "hr", "SELECT first_name, last_name, hire_date FROM employees WHERE terminated IS NULL ORDER BY hire_date LIMIT 5;"],
  ["c07.l3", "banking", "SELECT account_id, amount, occurred_at, description FROM transactions WHERE txn_type = 'fee' ORDER BY amount DESC, occurred_at LIMIT 5;"],
  ["c07.l4", "retail", "SELECT product_id, on_hand, reorder_level FROM inventory WHERE store_id = 2 AND on_hand <= reorder_level ORDER BY product_id;"],
  ["c07.l5", "university", "SELECT DISTINCT city FROM students WHERE enrollment_year >= 2025 ORDER BY city;"],
  // ---- exercises
  ["ex.b1", "ecommerce", "SELECT name, price, price + 10 AS price_with_shipping FROM products LIMIT 6;"],
  ["ex.b2", "hr", "SELECT first_name, last_name, job_title FROM employees WHERE is_remote = true;"],
  ["ex.b3", "banking", "SELECT first_name, last_name, risk_rating FROM customers WHERE risk_rating IN ('medium', 'high');"],
  ["ex.b4", "retail", "SELECT name, price, price - cost AS margin FROM products WHERE category = 'Apparel';"],
  ["ex.i1", "university", "SELECT first_name, last_name, gpa FROM students WHERE gpa >= 3.5 ORDER BY gpa DESC, last_name;"],
  ["ex.i2", "ecommerce", "SELECT name, price, stock, price * stock AS stock_value FROM products ORDER BY stock_value DESC LIMIT 5;"],
  ["ex.i3", "banking", "SELECT loan_id, principal, interest_rate, status FROM loans WHERE principal BETWEEN 10000 AND 30000 ORDER BY principal DESC;"],
  ["ex.i4", "hr", "SELECT first_name, last_name, job_title, salary FROM employees WHERE job_title LIKE '%Engineer%' AND terminated IS NULL ORDER BY salary DESC;"],
  ["ex.a1", "retail", "SELECT name, category, price - cost AS margin FROM products WHERE price - cost > 0 ORDER BY margin, name LIMIT 5;"],
  ["ex.a2", "university", "SELECT first_name || ' ' || last_name AS person, 'professor' AS role FROM professors UNION ALL SELECT first_name || ' ' || last_name AS person, 'student' AS role FROM students ORDER BY person LIMIT 10;"],
  ["ex.a3", "banking", "SELECT account_id, amount, occurred_at, description FROM transactions WHERE txn_type = 'withdrawal' ORDER BY amount DESC, occurred_at LIMIT 5;"],
  ["ex.a4", "retail", "SELECT store_id, product_id, on_hand, reorder_level FROM inventory WHERE on_hand <= reorder_level ORDER BY store_id, product_id;"],
];

const engines = new Map<string, PGlite>();
async function engine(ds: string | null): Promise<PGlite> {
  const key = ds ?? "__scratch__";
  if (!engines.has(key)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    if (ds) await db.exec(readFileSync(`public/sql-lab/datasets/${ds}.sql`, "utf8"));
    engines.set(key, db);
  }
  return engines.get(key)!;
}

for (const [label, ds, sql] of cases) {
  const db = await engine(ds);
  let out: string;
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f: { name: string }) => f.name);
    const rows = res.rows.map((r: Record<string, unknown>) => cols.map((c: string) => cell(r[c])));
    out = `[${cols.join(", ")}] ${rows.length} rows`;
    for (const r of rows) out += `\n    ${JSON.stringify(r)}`;
  } catch (err: any) {
    out = `ERROR: ${String(err?.message ?? err).split("\n")[0]}`;
  }
  console.log(`${label.padEnd(18)} ${out}`);
}
