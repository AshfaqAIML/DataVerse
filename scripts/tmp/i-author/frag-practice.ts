/**
 * Part I fragment C — practice: the 12 exercises (i-b1..i-a4), the
 * 8-question assessment (i-as-1..i-as-8) and the mini project
 * ("The Operations Review").
 *
 * Every exercise carries `expected: { columns: [], rows: [] }` as an
 * empty placeholder on purpose — the compute pipeline fills it with the
 * real output of `solution` against a fresh copy of the named dataset,
 * never by hand. Solutions are the prototype queries from
 * agent-ctx/proto-i2.ts with the agent-ctx/proto-i3.ts fixes applied
 * (b1, b2 tiebreaker, i3, a2, i4 ordering); each was executed against
 * the real dataset before being written down here.
 */
import type { SqlExercise, QuizQuestion, MiniProject } from "@/lib/sqlcourse/types";

export const EXERCISES: SqlExercise[] = [
  {
    id: "i-b1",
    tier: "beginner",
    mode: "sql",
    title: "The top of the pay ladder",
    prompt: "HeliosWorks' leadership review opens with the top of the pay ladder. List the five highest-paid CURRENT employees (terminated IS NULL), highest salary first: employee (first name and last name joined with a single space), job_title and salary. Build it the way i-01 taught: number the current staff with row_number() OVER (ORDER BY salary DESC) inside a subquery, then keep rn <= 5 from the outside — filtering on a window column in the same query level's WHERE is the trap. Order the final result by that number. Expected columns: employee, job_title, salary.",
    dataset: "hr",
    sampleTables: ["employees"],
    hint: "Compute the number in the inner query, filter rn <= 5 in the outer WHERE — WHERE runs before window functions, so it cannot see the number you are filtering on.",
    starter: `SELECT employee, job_title, salary
FROM (SELECT first_name || ' ' || last_name AS employee,
             job_title,
             salary,
             -- rn: row_number() OVER (ORDER BY salary DESC)
      FROM employees
      WHERE terminated IS NULL) ranked
-- WHERE rn <= 5
ORDER BY rn;
`,
    solution: `SELECT employee, job_title, salary
FROM (SELECT first_name || ' ' || last_name AS employee,
             job_title,
             salary,
             row_number() OVER (ORDER BY salary DESC) AS rn
      FROM employees
      WHERE terminated IS NULL) ranked
WHERE rn <= 5
ORDER BY rn;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The inner query does three jobs: it builds the name label, filters to current staff (Peter Novak and Lucia Moreno drop out of the picture), and numbers everyone by salary descending. The outer query keeps rn <= 5 — legal only because the window column already exists by then — and orders by it. The ladder reads Amara Osei ($385,000, the CEO), Daniel Kramer ($245,000), Sofia Mancini ($232,000), Priya Nair ($228,000) and Lena Hoffman ($198,000). Writing WHERE row_number() ... <= 5 in one level would fail with 'window functions are not allowed in WHERE' — the subquery is the fix, and it is the same shape every top-N query will wear for the rest of the course.",
    concepts: ["row_number", "top-N", "subquery filtering"],
  },
  {
    id: "i-b2",
    tier: "beginner",
    mode: "sql",
    title: "Three ways to rank the catalog",
    prompt: "ShopSphere's merchandising team wants to see the three ranking functions disagree, side by side. For the twelve cheapest products, return name, price, rn (row_number, ordered by price then product_id, so ties still get distinct numbers), rnk (rank, ordered by price alone) and drnk (dense_rank, ordered by price alone). Two products share 79.00 and two share 129.00 — watch where row_number splits the tie, rank repeats the number and skips, and dense_rank repeats without skipping. Order the result by rn. Expected columns: name, price, rn, rnk, drnk.",
    dataset: "ecommerce",
    sampleTables: ["products"],
    hint: "Only row_number needs the product_id tiebreaker inside its OVER — rank and dense_rank want the bare price, so the tie stays visible to them.",
    starter: `SELECT name,
       price,
       -- rn:   row_number() OVER (ORDER BY price, product_id)
       -- rnk:  rank()       OVER (ORDER BY price)
       -- drnk: dense_rank() OVER (ORDER BY price)
FROM products
-- ORDER BY rn
LIMIT 12;
`,
    solution: `SELECT name, price,
       row_number() OVER (ORDER BY price, product_id) AS rn,
       rank()       OVER (ORDER BY price) AS rnk,
       dense_rank() OVER (ORDER BY price) AS drnk
FROM products
ORDER BY rn
LIMIT 12;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "All three functions walk the same twelve cheapest products, but each answers the tie question differently at 79.00: row_number must pick an order — TravelPod Tripod Kit is product 16, TrailBack 25L Backpack is 23, so they get 6 and 7, and the product_id tiebreaker makes that deterministic. rank() declares the two equal: both 6, and the next price (89.00) lands on 8, one row's worth of positions skipped. dense_rank() also ties them at 6 but lets 89.00 be 7 — no skipping. The 129.00 pair repeats the story: 11 and 12 for row_number, 11 and 11 for rank, 9 and 9 for dense_rank. Pick the function whose tie policy matches the report.",
    concepts: ["row_number", "rank", "dense_rank", "ties"],
  },
  {
    id: "i-b3",
    tier: "beginner",
    mode: "sql",
    title: "Numbering the ledger",
    prompt: "Meridian Trust's statement printer numbers every ledger entry 1, 2, 3 — but the raw table's txn_id is a global counter across all accounts, useless as a statement line number. For account 1 only, return txn_id, occurred_at, txn_type, amount and entry_no: a fresh 1..N numbering of that account's transactions in chronological order, built with row_number() OVER (ORDER BY occurred_at, txn_id) — txn_id is there as the tiebreaker, in case two transactions share a timestamp. Order by entry_no and take the first eight rows. Expected columns: txn_id, occurred_at, txn_type, amount, entry_no.",
    dataset: "banking",
    sampleTables: ["transactions"],
    hint: "No PARTITION BY needed here — the WHERE account_id = 1 has already narrowed the world to one account; just put the ordering inside the OVER.",
    starter: `SELECT txn_id,
       occurred_at,
       txn_type,
       amount,
       -- entry_no: row_number() OVER (ORDER BY occurred_at, txn_id)
FROM transactions
WHERE account_id = 1
-- ORDER BY entry_no
LIMIT 8;
`,
    solution: `SELECT txn_id, occurred_at, txn_type, amount,
       row_number() OVER (ORDER BY occurred_at, txn_id) AS entry_no
FROM transactions
WHERE account_id = 1
ORDER BY entry_no
LIMIT 8;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The WHERE clause runs before the window function ever sees a row, so by the time row_number() starts counting, only account 1's 28 transactions remain — no PARTITION BY needed, the filter has already done the dividing. Inside the OVER, occurred_at orders the entries chronologically and txn_id is the tiebreaker. The first eight entries tell January through mid-March: payroll deposits of $2,500.00 alternating with the ATM withdrawal, the insurance premium and the transfer to savings. entry_no is pure computation — the statement's 1, 2, 3 exists only in this query, never in the table.",
    concepts: ["row_number", "ORDER BY inside OVER"],
  },
  {
    id: "i-b4",
    tier: "beginner",
    mode: "sql",
    title: "The class-size leaderboard",
    prompt: "Northgate University's registrar is planning room assignments and wants every course ranked by capacity, largest first. Return code, title, capacity and size_rank: rank() OVER (ORDER BY capacity DESC), so courses that tie share a rank and the next rank skips — HIST 110 and MATH 201 both seat 100. Order by size_rank, then by code alphabetically to break the ties, and take the first twelve rows. Expected columns: code, title, capacity, size_rank.",
    dataset: "university",
    sampleTables: ["courses"],
    hint: "rank(), not row_number() — the point of this board is that equal capacities earn equal ranks; capacity DESC inside the OVER, size_rank then code outside it.",
    starter: `SELECT code,
       title,
       capacity,
       -- size_rank: rank() OVER (ORDER BY capacity DESC)
FROM courses
-- ORDER BY size_rank, code
LIMIT 12;
`,
    solution: `SELECT code, title, capacity,
       rank() OVER (ORDER BY capacity DESC) AS size_rank
FROM courses
ORDER BY size_rank, code
LIMIT 12;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "rank() OVER (ORDER BY capacity DESC) walks the catalog biggest-first and hands equal capacities equal numbers. MATH 101 (150) stands alone at 1, and the tie arrives at 100: HIST 110 and MATH 201 share rank 5, so BIO 120 (95) lands on 7, not 6 — rank counts rows, and two rows stand ahead of it. The same happens at 80, where CS 220 and MATH 310 share rank 10 and CS 301 (70) takes 12. row_number() would have split both ties arbitrarily; dense_rank() would have closed the gaps (5, 6, 7 ...). For room planning, sharing is the honest answer — two courses of identical size are the same size.",
    concepts: ["rank", "ties", "gaps"],
  },
  {
    id: "i-i1",
    tier: "intermediate",
    mode: "sql",
    title: "Two leaders per department",
    prompt: "HeliosWorks' compensation review wants the two highest-paid CURRENT employees (terminated IS NULL) of every department — each department's leadership pair. Number the current staff per department with row_number() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) inside a subquery over employees JOINed to departments (for the department name), then keep rn <= 2 from outside. Return department, employee (first and last name joined with one space), job_title and salary, ordered by department alphabetically with the top earner first inside each. Data, Executive and People Ops have a single current member — they contribute one row each. Expected columns: department, employee, job_title, salary.",
    dataset: "hr",
    sampleTables: ["employees", "departments"],
    hint: "PARTITION BY e.dept_id restarts the numbering in every department; the rn <= 2 filter lives in the outer query, exactly like the top-5 in i-b1.",
    starter: `SELECT department, employee, job_title, salary
FROM (SELECT d.name AS department,
             e.first_name || ' ' || e.last_name AS employee,
             e.job_title,
             e.salary,
             -- rn: row_number() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC)
      FROM employees e
      JOIN departments d ON d.dept_id = e.dept_id
      WHERE e.terminated IS NULL) ranked
-- WHERE rn <= 2
ORDER BY department, rn;
`,
    solution: `SELECT department, employee, job_title, salary
FROM (SELECT d.name AS department,
             e.first_name || ' ' || e.last_name AS employee,
             e.job_title,
             e.salary,
             row_number() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rn
      FROM employees e
      JOIN departments d ON d.dept_id = e.dept_id
      WHERE e.terminated IS NULL) ranked
WHERE rn <= 2
ORDER BY department, rn;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "PARTITION BY e.dept_id cuts the 28 current employees into eight windows, and row_number() builds a private ladder inside each: Engineering's 12 people get 1..12, Sales' four get 1..4. The outer rn <= 2 keeps each department's top two — Engineering sends VP Daniel Kramer ($245,000.00) and Engineering Manager Lena Hoffman ($198,000.00); Sales sends Sofia Mancini and Kevin O'Brien. The single-member departments (Data's Tara Singh, Executive's Amara Osei, People Ops' Gerald Weiss) keep their only row, because rn 1 survives any cutoff. Thirteen rows, every department represented — the top-N-per-group shape that a plain LIMIT can never produce.",
    concepts: ["PARTITION BY", "top-N per group", "row_number"],
  },
  {
    id: "i-i2",
    tier: "intermediate",
    mode: "sql",
    title: "The running balance, audited",
    prompt: "Meridian Trust's auditors want proof that account 25's stored balance_after column really is a running total. Recompute it yourself: for account 25 only, return occurred_at, txn_type, amount, running_balance and balance_after, where running_balance is a window sum over the signed amount — deposits and transfer_in count positive, withdrawals, transfer_out and fees count negative (a CASE inside sum(), then sum(...) OVER (ORDER BY occurred_at, txn_id)) — rounded to 2 decimals. Order chronologically. If the audit passes, the two balance columns agree on every row. Expected columns: occurred_at, txn_type, amount, running_balance, balance_after.",
    dataset: "banking",
    sampleTables: ["transactions"],
    hint: "sum() OVER (ORDER BY ...) grows row by row — each row sees every earlier row plus itself; the CASE picks the sign before the sum ever sees the amount.",
    starter: `SELECT occurred_at,
       txn_type,
       amount,
       -- running_balance: round(sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
       --                                THEN amount ELSE -amount END)
       --                       OVER (ORDER BY occurred_at, txn_id), 2)
       balance_after
FROM transactions
WHERE account_id = 25
ORDER BY occurred_at, txn_id;
`,
    solution: `SELECT occurred_at, txn_type, amount,
       round(sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
                      THEN amount ELSE -amount END)
             OVER (ORDER BY occurred_at, txn_id), 2) AS running_balance,
       balance_after
FROM transactions
WHERE account_id = 25
ORDER BY occurred_at, txn_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The CASE signs each amount before the window ever sees it: deposits and incoming transfers stay positive, withdrawals, outgoing transfers and fees flip negative — so the window sum accumulates money the way a balance moves. With ORDER BY occurred_at, txn_id inside the OVER, the frame grows row by row: 3200.00 after the first payroll deposit, 1640.00 after February's rent, then 4840.00, 3950.00, 7150.00 and finally 3698.25 after the tax payment. Every step matches the stored balance_after — account 25 opened at zero, so the audit passes on all six rows. That is exactly how a bank proves such a column honest: recompute it, compare, repeat.",
    concepts: ["running totals", "sum OVER", "CASE signs"],
  },
  {
    id: "i-i3",
    tier: "intermediate",
    mode: "sql",
    title: "Raises of twenty thousand and up",
    prompt: "HeliosWorks' finance team is reviewing the big salary moves. The salaries table keeps effective-dated history (an employee can appear several times), and a raise is each amount minus that employee's previous amount — lag(s.amount) OVER (PARTITION BY employee_id ORDER BY effective). In a CTE over salaries JOINed to employees (for the name), build employee (first and last name joined with one space), effective, previous_amount and raise, giving the window a name with WINDOW w AS (...) so both lag references share it. Then, from outside the CTE, keep only the rows where raise >= 20000, ordered by raise descending and employee alphabetically for ties. Expected columns: employee, effective, previous_amount, raise.",
    dataset: "hr",
    sampleTables: ["salaries", "employees"],
    hint: "lag() returns NULL on each employee's first salary row, and NULL >= 20000 is NULL — the outer WHERE quietly does the cleanup for you.",
    starter: `WITH raises AS (
  SELECT e.first_name || ' ' || e.last_name AS employee,
         s.effective,
         -- previous_amount: lag(s.amount) OVER w
         -- raise: s.amount - lag(s.amount) OVER w
  FROM salaries s
  JOIN employees e ON e.employee_id = s.employee_id
  -- WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)
)
SELECT employee, effective, previous_amount, raise
FROM raises
-- WHERE raise >= 20000
ORDER BY raise DESC, employee;
`,
    solution: `WITH raises AS (
  SELECT e.first_name || ' ' || e.last_name AS employee,
         s.effective,
         lag(s.amount) OVER w AS previous_amount,
         s.amount - lag(s.amount) OVER w AS raise
  FROM salaries s
  JOIN employees e ON e.employee_id = s.employee_id
  WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)
)
SELECT employee, effective, previous_amount, raise
FROM raises
WHERE raise >= 20000
ORDER BY raise DESC, employee;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The CTE walks each employee's salary history with lag(s.amount) OVER w — partitioned per employee so histories never bleed into each other, ordered by effective so 'previous' always means 'earlier'. The WINDOW clause names that definition once and both lag references share it. Every employee's first salary row has nothing behind it, so previous_amount and raise are NULL there — and NULL >= 20000 is NULL, which the outer WHERE treats as not-true: the first-salary rows drop out without a special filter. Ten raises clear the bar. Amara Osei owns the top two — $50,000.00 in 2020 (from $290,000.00 to $340,000.00) and $45,000.00 in 2024 — and the list closes with Chloe Dubois and Kevin O'Brien landing exactly on $20,000.00.",
    concepts: ["lag", "WINDOW clause", "CTE"],
  },
  {
    id: "i-i4",
    tier: "intermediate",
    mode: "sql",
    title: "CS majors against the major average",
    prompt: "Northgate's advising office wants each Computer Science major (major_dept_id = 1) compared with the CS average GPA. Return student (first and last name joined with one space), gpa, major_avg and above_major_avg, where major_avg is avg(gpa) OVER (PARTITION BY major_dept_id) rounded to 2 decimals — no ORDER BY inside the OVER, so the frame spans the whole partition — and above_major_avg is gpa > that same window average (a boolean). avg() skips NULL GPAs. Order by gpa descending with NULLS LAST, then student_id. Talia Mizrahi is a freshman with a NULL gpa; she stays in the list with NULL flags. Expected columns: student, gpa, major_avg, above_major_avg.",
    dataset: "university",
    sampleTables: ["students"],
    hint: "No ORDER BY inside this OVER — with one, the average would turn into a running average. And NULLS LAST is what keeps the freshman at the bottom of a DESC sort.",
    starter: `SELECT s.first_name || ' ' || s.last_name AS student,
       s.gpa,
       -- major_avg: round(avg(s.gpa) OVER (PARTITION BY s.major_dept_id), 2)
       -- above_major_avg: s.gpa > avg(s.gpa) OVER (PARTITION BY s.major_dept_id)
FROM students s
WHERE s.major_dept_id = 1
-- ORDER BY s.gpa DESC NULLS LAST, s.student_id
`,
    solution: `SELECT s.first_name || ' ' || s.last_name AS student,
       s.gpa,
       round(avg(s.gpa) OVER (PARTITION BY s.major_dept_id), 2) AS major_avg,
       s.gpa > avg(s.gpa) OVER (PARTITION BY s.major_dept_id) AS above_major_avg
FROM students s
WHERE s.major_dept_id = 1
ORDER BY s.gpa DESC NULLS LAST, s.student_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "avg(gpa) OVER (PARTITION BY major_dept_id) is GROUP BY's number without GROUP BY's collapse: one average per major, repeated beside every row. The CS average is 3.44, computed over the five majors who have grades — avg() skips Talia Mizrahi's NULL exactly as it would under GROUP BY. Alice Bennett (3.82) and Jonah Reyes (3.65) carry true; Dev Malhotra (3.41), Adrian Costa (3.20) and Omar Haddadi (3.12) carry false. Talia's row is the subtlety: NULL > 3.44 is NULL, not false, so above_major_avg reads NULL — and NULLS LAST parks her beneath the descending GPAs instead of PostgreSQL's default NULLS FIRST. This is the report GROUP BY could never write: the group's number and the member's row in one result.",
    concepts: ["window aggregates", "avg OVER", "NULL comparisons"],
  },
  {
    id: "i-a1",
    tier: "advanced",
    mode: "sql",
    title: "The three biggest raises ever",
    prompt: "HeliosWorks' board deck cites the three largest salary increases in company history. Start from salaries JOINed to employees (for the name) and compute each row's raise as s.amount - lag(s.amount) OVER w, with WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective) — inside a subquery. From outside it, drop the first-salary rows with WHERE raise IS NOT NULL, order by raise descending (employee alphabetically for ties) and take the top three. Return employee, effective, previous_amount and raise. Expected columns: employee, effective, previous_amount, raise.",
    dataset: "hr",
    sampleTables: ["salaries", "employees"],
    hint: "The podium twist on i-i3: same lag window, but WHERE raise IS NOT NULL, ORDER BY raise DESC, LIMIT 3 — all in the outer query.",
    starter: `SELECT employee, effective, previous_amount, raise
FROM (SELECT e.first_name || ' ' || e.last_name AS employee,
             s.effective,
             -- previous_amount: lag(s.amount) OVER w
             -- raise: s.amount - lag(s.amount) OVER w
      FROM salaries s
      JOIN employees e ON e.employee_id = s.employee_id
      -- WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)
     ) raises
-- WHERE raise IS NOT NULL
ORDER BY raise DESC, employee
LIMIT 3;
`,
    solution: `SELECT employee, effective, previous_amount, raise
FROM (SELECT e.first_name || ' ' || e.last_name AS employee,
             s.effective,
             lag(s.amount) OVER w AS previous_amount,
             s.amount - lag(s.amount) OVER w AS raise
      FROM salaries s
      JOIN employees e ON e.employee_id = s.employee_id
      WINDOW w AS (PARTITION BY s.employee_id ORDER BY s.effective)) raises
WHERE raise IS NOT NULL
ORDER BY raise DESC, employee
LIMIT 3;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "Same lag machinery as the threshold version, now aimed at a podium. The subquery walks every salary history (the WINDOW clause names the frame once, both lag references share it), so every real raise exists as a row; WHERE raise IS NOT NULL — outside, as always — drops each employee's first salary, where lag finds no predecessor. ORDER BY raise DESC sorts the raises themselves and LIMIT 3 takes the podium: Amara Osei's $50,000.00 CEO raise (effective 2020-01-01, from $290,000.00 to $340,000.00), her own $45,000.00 follow-up four years later, and James Okoro's $27,000.00 promotion to $162,000.00. Two of the three belong to the same employee — a 'best raise per employee' GROUP BY would have hidden one of them; the window keeps every event.",
    concepts: ["lag", "top-N", "WINDOW clause"],
  },
  {
    id: "i-a2",
    tier: "advanced",
    mode: "sql",
    title: "Every account's worst moment",
    prompt: "Meridian Trust's risk team wants each account's single largest balance drop. Build it in two CTE stages. First deltas: every transaction with txn_id, account_id, occurred_at, description and delta = balance_after - lag(balance_after) OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id). Then ranked: the rows whose delta IS NOT NULL (accounts with a single transaction drop out), numbered with row_number() OVER (PARTITION BY account_id ORDER BY delta) — so rn = 1 is each account's most negative step. Join accounts for account_type, keep rn = 1, and order by delta ascending (biggest drop first), account_id for ties. Expected columns: account_id, account_type, occurred_at, description, delta.",
    dataset: "banking",
    sampleTables: ["transactions", "accounts"],
    hint: "Two windows in two CTEs: lag() makes the deltas, row_number() per account finds each account's most negative one; the final JOIN only fetches account_type.",
    starter: `WITH deltas AS (
  SELECT txn_id, account_id, occurred_at, description,
         -- delta: balance_after - lag(balance_after)
         --        OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id)
  FROM transactions
),
ranked AS (
  SELECT account_id, occurred_at, description, delta,
         -- rn: row_number() OVER (PARTITION BY account_id ORDER BY delta)
  FROM deltas
  WHERE delta IS NOT NULL
)
SELECT a.account_id, a.account_type, r.occurred_at, r.description, r.delta
FROM ranked r
JOIN accounts a ON a.account_id = r.account_id
WHERE r.rn = 1
ORDER BY r.delta, a.account_id;
`,
    solution: `WITH deltas AS (
  SELECT txn_id, account_id, occurred_at, description,
         balance_after - lag(balance_after) OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id) AS delta
  FROM transactions
),
ranked AS (
  SELECT account_id, occurred_at, description, delta,
         row_number() OVER (PARTITION BY account_id ORDER BY delta) AS rn
  FROM deltas
  WHERE delta IS NOT NULL
)
SELECT a.account_id, a.account_type, r.occurred_at, r.description, r.delta
FROM ranked r
JOIN accounts a ON a.account_id = r.account_id
WHERE r.rn = 1
ORDER BY r.delta, a.account_id;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "Two windows, two CTEs, one row per account. Stage one walks each account's ledger in order (occurred_at, with txn_id as tiebreaker) and subtracts the previous balance_after — the first transaction of every account has nothing behind it, so its delta is NULL. Stage two numbers the surviving deltas per account, smallest first: row_number() OVER (PARTITION BY account_id ORDER BY delta) pins rn = 1 onto each account's most negative step. Nine accounts have transactions; the two savings accounts (2 and 28) hold a single transfer each, so their NULL deltas drop out and seven checking accounts survive. The drops run from account 17's $3,900.00 charitable donation through account 22's overdraft-driving $1,820.00 rent down to account 20's $155.00 phone bill — the JOIN at the end only fetches account_type.",
    concepts: ["lag", "row_number", "CTE pipeline"],
  },
  {
    id: "i-a3",
    tier: "advanced",
    mode: "sql",
    title: "Every customer's second order",
    prompt: "ShopSphere's marketing team wants to thank repeat customers: for every customer who has placed at least two orders, list their SECOND order. Number each customer's orders with row_number() OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.order_id) — order_id breaks same-timestamp ties — inside a subquery over orders JOINed to customers (for the name). Keep rn = 2 from outside, order by order_date then order_id, and take the first eight rows. Orders of any status count: a pending or cancelled order is still an order in the sequence. Return customer (first and last name joined with one space), order_id, order_date and total. Expected columns: customer, order_id, order_date, total.",
    dataset: "ecommerce",
    sampleTables: ["orders", "customers"],
    hint: "PARTITION BY o.customer_id restarts the numbering at every customer; ORDER BY o.order_date, o.order_id makes 'second' mean 'second in time'.",
    starter: `SELECT customer, order_id, order_date, total
FROM (SELECT cu.first_name || ' ' || cu.last_name AS customer,
             o.order_id,
             o.order_date,
             o.total,
             -- rn: row_number() OVER (PARTITION BY o.customer_id
             --                        ORDER BY o.order_date, o.order_id)
      FROM orders o
      JOIN customers cu ON cu.customer_id = o.customer_id) numbered
-- WHERE rn = 2
ORDER BY order_date, order_id
LIMIT 8;
`,
    solution: `SELECT customer, order_id, order_date, total
FROM (SELECT cu.first_name || ' ' || cu.last_name AS customer,
             o.order_id, o.order_date, o.total,
             row_number() OVER (PARTITION BY o.customer_id ORDER BY o.order_date, o.order_id) AS rn
      FROM orders o
      JOIN customers cu ON cu.customer_id = o.customer_id) numbered
WHERE rn = 2
ORDER BY order_date, order_id
LIMIT 8;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The window partitions by customer, so every shopper owns a private 1, 2, 3 over their orders in time (order_id breaking same-timestamp ties). rn = 2 — filtered outside, as the i-01 rule demands — keeps exactly one row per repeat customer: sixteen of them, of which the LIMIT shows the eight earliest. Amelia Watson's second order is order 5 ($129.00, April 2024), not the table's second row — the partition restarts the count at every customer. Customers 17 and 19 never ordered at all, and one-order customers never reach rn 2. Note the shape: partition, number, filter — the same three moves that built the department leaders in i-i1, one level deeper.",
    concepts: ["row_number", "PARTITION BY", "per-group picks"],
  },
  {
    id: "i-a4",
    tier: "advanced",
    mode: "sql",
    title: "The retakes report",
    prompt: "Northgate's registrar needs the grade-improvement report: every student who retook a course in a later term, with the grade earned the second time and the grade it replaced. In a CTE over enrollments JOINed to students and courses, compute previous_grade = lag(e.grade) OVER w, where the WINDOW clause partitions by the PAIR (e.student_id, e.course_id) ordered by e.term — each retake sequence is its own little history. From outside the CTE, keep only the rows where previous_grade IS NOT NULL (first attempts have nothing behind them). Return student (first and last name joined with one space), course (the course code), term, new_grade (this row's grade) and previous_grade, ordered by student. Expected columns: student, course, term, new_grade, previous_grade.",
    dataset: "university",
    sampleTables: ["enrollments", "students", "courses"],
    hint: "PARTITION BY e.student_id, e.course_id — two keys, one window: the lag restarts only when the student OR the course changes.",
    starter: `WITH history AS (
  SELECT s.first_name || ' ' || s.last_name AS student,
         c.code AS course,
         e.term,
         e.grade,
         -- previous_grade: lag(e.grade) OVER w
  FROM enrollments e
  JOIN students s ON s.student_id = e.student_id
  JOIN courses c ON c.course_id = e.course_id
  -- WINDOW w AS (PARTITION BY e.student_id, e.course_id ORDER BY e.term)
)
SELECT student, course, term, grade AS new_grade, previous_grade
FROM history
-- WHERE previous_grade IS NOT NULL
ORDER BY student;
`,
    solution: `WITH history AS (
  SELECT s.first_name || ' ' || s.last_name AS student,
         c.code AS course,
         e.term,
         e.grade,
         lag(e.grade) OVER w AS previous_grade
  FROM enrollments e
  JOIN students s ON s.student_id = e.student_id
  JOIN courses c ON c.course_id = e.course_id
  WINDOW w AS (PARTITION BY e.student_id, e.course_id ORDER BY e.term)
)
SELECT student, course, term, grade AS new_grade, previous_grade
FROM history
WHERE previous_grade IS NOT NULL
ORDER BY student;`,
    ordered: true,
    expected: { columns: [], rows: [] },
    explanation:
      "The window partitions by the pair (student_id, course_id), so each retake sequence is its own tiny history ordered by term; lag(grade) reads the previous attempt of the same course by the same student. First attempts have nothing behind them and drop out through the outer IS NOT NULL — including Jonah Reyes' 2025S 'A' in CS 410, which looks like a retake until the partition reveals it is his first shot at the course. Four genuine retakes survive, and every one improved: Dev Malhotra's B to A in CS 340, Omar Haddadi's C to B in CS 201, Tobias Fischer's C to B in PHYS 101, and Bianca Rossi's B to A in BIO 120 — the oldest retake on file, from 2023F.",
    concepts: ["lag", "multi-column partitions", "change detection"],
  },
];

export const ASSESSMENT: QuizQuestion[] = [
  {
    id: "i-as-1",
    prompt: "Three salaries sit at 100000, 100000 and 90000, highest first. What pair of numbers does the third row (90000) get from rank() and dense_rank(), both OVER (ORDER BY salary DESC)?",
    options: [
      { text: "rank() 3, dense_rank() 2", correct: true, feedback: "Correct — rank counts the two tied rows above it (1, 1, 3); dense_rank counts distinct values (1, 1, 2). That one skipped number is the whole difference." },
      { text: "rank() 3, dense_rank() 3", correct: false, feedback: "dense_rank never skips — after a tie it advances by exactly one, which is its entire reason to exist." },
      { text: "rank() 2, dense_rank() 2", correct: false, feedback: "Both functions repeat the tied number on the tied rows themselves — but this row is the one AFTER the tie." },
      { text: "rank() 2, dense_rank() 1", correct: false, feedback: "1 belongs to the tied leaders, and the row after a pair of ties can never land on 2 with rank()." },
    ],
    explanation: "rank() counts rows — two tied rows above means the next row is 3. dense_rank() counts distinct values — one value above means the next is 2. row_number() would ignore the tie entirely and hand out 1, 2, 3; choosing the function IS choosing the tie policy.",
  },
  {
    id: "i-as-2",
    prompt: "row_number() OVER (PARTITION BY dept_id ORDER BY salary DESC) — what does the PARTITION BY dept_id change, compared with a plain OVER (ORDER BY salary DESC)?",
    options: [
      { text: "The numbering restarts at 1 inside every department — each department gets its own salary ladder", correct: true, feedback: "Correct — one window per department, one ladder per window. This is the enabler of every top-N-per-group query." },
      { text: "The result comes back sorted by dept_id instead of salary", correct: false, feedback: "PARTITION BY never sorts your output — display order is the final ORDER BY's job, and the partitions may even be processed in any order." },
      { text: "Only the largest department gets numbered; the others return NULL", correct: false, feedback: "Every partition is numbered from 1 — nobody is left out. PARTITION BY divides, it never discards." },
      { text: "The rows collapse to one row per department, like GROUP BY", correct: false, feedback: "That is GROUP BY's behavior — the classic confusion. A window function keeps every row it looks at." },
    ],
    explanation: "PARTITION BY slices the rows into independent windows, and the ORDER BY then ranks inside each slice. No rows are merged and none are lost: the same employees come out, each numbered within their own department.",
  },
  {
    id: "i-as-3",
    prompt: "Product 6's reviews, oldest first, score 5, 4 and 5 stars. A query returns stars and lag(stars) OVER (ORDER BY created_at). What does the lag column show on the row whose stars is 4?",
    options: [
      { text: "5 — the previous review's stars", correct: true, feedback: "Correct — lag() reaches one row back in the window's order and borrows that row's value." },
      { text: "4 — the current row's own stars", correct: false, feedback: "The row already owns its stars; lag() fetches the neighbor's — nothing needs copying." },
      { text: "NULL — lag returns NULL in the middle of a partition", correct: false, feedback: "NULL appears only where no previous row exists: the partition's first row." },
      { text: "1 — the difference between this row and the previous one", correct: false, feedback: "lag() fetches, it never subtracts; the arithmetic (stars - lag(stars)) is yours to write, as the review-delta queries did." },
    ],
    explanation: "lag(x) reads the previous row's x in the window's order — 5 on the 4-star row. lead(x) is the mirror image, reading one row ahead. Both return NULL at the partition's edge, where the neighbor does not exist.",
  },
  {
    id: "i-as-4",
    prompt: "sum(amount) OVER (ORDER BY occurred_at) — what does each row of the result carry?",
    options: [
      { text: "The running total: the current row's amount plus every earlier one, in occurred_at order", correct: true, feedback: "Correct — the ORDER BY inside OVER turns on the growing frame, and the total accumulates row by row." },
      { text: "The same grand total on every row", correct: false, feedback: "That is sum(amount) OVER () with no ORDER BY — the whole partition in one number, repeated everywhere." },
      { text: "Only the current row's amount", correct: false, feedback: "Then no aggregate would be involved at all — plain amount. The window always spans at least the current row plus what precedes it." },
      { text: "The total of all rows after the current one", correct: false, feedback: "That would take an explicit FOLLOWING frame; the default frame only ever looks backwards." },
    ],
    explanation: "ORDER BY inside OVER is the switch between a grand total and a running one: without it every row sees the whole partition, with it the frame grows from the partition's first row through the current one — a bank balance rebuilt from transactions in a single expression.",
  },
  {
    id: "i-as-5",
    prompt: "People Ops wants every employee's own salary in the same row as their department's average salary. Which query does that in one shot?",
    options: [
      { text: "SELECT employee, salary, avg(salary) OVER (PARTITION BY dept_id) FROM employees", correct: true, feedback: "Correct — the window average computes one number per department and repeats it beside every member, rows intact." },
      { text: "SELECT employee, salary, avg(salary) FROM employees GROUP BY dept_id", correct: false, feedback: "GROUP BY collapses each department to one row — and selecting employee beside it is an error. The individual salaries are gone." },
      { text: "SELECT employee, salary, avg(salary) OVER () FROM employees", correct: false, feedback: "No PARTITION BY: the company-wide average lands beside everyone — interesting, but it is not their department's number." },
      { text: "SELECT avg(salary) FROM employees", correct: false, feedback: "One row, one number — the average of everyone, with no employee beside it. The opposite of the request." },
    ],
    explanation: "The window version adds the group's number without the group's collapse — exactly what GROUP BY cannot do. GROUP BY answers 'what is the average per department?'; the window answers 'who stands above their department's average?'",
  },
  {
    id: "i-as-6",
    prompt: "What does CREATE VIEW current_employees AS SELECT ... FROM employees WHERE terminated IS NULL actually store?",
    options: [
      { text: "The query's definition only — every SELECT from the view runs it fresh against employees, so base-table updates show through instantly", correct: true, feedback: "Correct — a view is a saved query, not saved rows; that is why the mid-lesson UPDATE appeared in the view on the very next SELECT." },
      { text: "A frozen copy of the result rows from the moment of CREATE VIEW", correct: false, feedback: "Views never freeze. The cousin that does is the materialized view — a different object you must REFRESH by hand." },
      { text: "The definition plus a cached result set, refreshed on a schedule", correct: false, feedback: "There is no cache and no schedule — the stored query runs at SELECT time, every time." },
      { text: "A new table that PostgreSQL keeps in sync with employees automatically", correct: false, feedback: "A view is not a table and owns no storage — information_schema.views lists a definition, not data." },
    ],
    explanation: "A view stores its query text; the rows are computed on demand. That freshness is the property you proved in i-04: UPDATE the base table, and the view answers with the new value immediately — no refresh, no rebuild.",
  },
  {
    id: "i-as-7",
    prompt: "current_employees is an existing view exposing seven named columns. Which CREATE OR REPLACE VIEW attempt will PostgreSQL refuse?",
    options: [
      { text: "One whose SELECT drops the employee_id column the old view exposes", correct: true, feedback: "Correct — 'cannot drop columns from view'. OR REPLACE may add columns at the end; it may never remove or reorder what already exists." },
      { text: "One that appends an is_remote column after the existing seven", correct: false, feedback: "Adding columns at the end is precisely what OR REPLACE allows — the old column list survives intact as a prefix." },
      { text: "One that only tightens the WHERE clause", correct: false, feedback: "Swapping the definition — filters, joins, expressions — is the entire point of OR REPLACE; only the shape must survive." },
      { text: "One that rebuilds the same seven columns over a JOIN instead of the single base table", correct: false, feedback: "PostgreSQL cares about the column list — names, types, order — not the plumbing underneath that produces it." },
    ],
    explanation: "OR REPLACE keeps the view's name alive while swapping its query, on one condition: every existing column must still be there, in order, at compatible types. New columns may join at the end; anything else means DROP VIEW and a fresh CREATE.",
  },
  {
    id: "i-as-8",
    prompt: "Meridian Trust runs CREATE INDEX ON accounts (branch_id). Which statement is TRUE?",
    options: [
      { text: "WHERE branch_id = 3 can now seek the index instead of scanning every account row", correct: true, feedback: "Correct — equality on the indexed column is the index's home turf: one seek down the B-tree, a handful of rows out." },
      { text: "WHERE upper(city) = 'SPRINGFIELD' also speeds up, because indexes store every casing", correct: false, feedback: "The index holds branch_id values, not expressions over other columns — upper(city) needs its own expression index over upper(city)." },
      { text: "Lookups by account_id still scan the whole table, because PRIMARY KEYs create no index", correct: false, feedback: "The opposite: a PRIMARY KEY comes with its unique index automatically — the one index every table ships with, free." },
      { text: "INSERT into accounts runs exactly as fast as before — indexes never affect writes", correct: false, feedback: "Every INSERT, UPDATE and DELETE must now also maintain the new index — the write cost you trade for the read speed." },
    ],
    explanation: "An index is a lookup structure over the exact values (or expression) you indexed: equality and prefix matches ride it (LIKE 'Spring%'), leading wildcards (LIKE '%field') and functions over other columns defeat it, the PRIMARY KEY's index comes automatically, and every write pays a small maintenance tax per index. That is the whole trade.",
  },
];

export const PROJECT: MiniProject = {
  title: "The Operations Review",
  brief:
    "Quarter-end at Meridian Trust used to mean a morning of hand-built queries for the operations desk; this quarter you replace the pile of one-offs with a reporting layer. The review needs four things: which accounts hold the most money within each account type, which single account is the flagship of each branch, whether the stored ledger balances reconcile against the running totals you can recompute from the transactions themselves, and how 2026's activity spreads across the months — then the two headline queries wrapped in CREATE VIEW, so next quarter's review is two SELECTs away. Every tool is Part I: rank() and row_number() for the leaderboards, a signed CASE inside a window sum for the audit, date_trunc bucketing from Part H for the pulse, and views to ship it.",
  requirements: [
    "account_leaderboard: one row per ACTIVE account (is_active) with account_id, account_type, branch (the branch name, via a JOIN), balance and type_rank — rank() OVER (PARTITION BY account_type ORDER BY balance DESC), so checking, savings, business and CD each crown their own number 1 (Reginald Ashton's $92,000.00 savings among them)",
    "branch_flagships: exactly one row per branch — its biggest active account (row_number() in a CTE, keep rn = 1) — with branch, city, account_id, account_type and balance, ordered by balance DESC (Downtown's $92,000.00 savings leads; Fairview's flagship is a $940.60 checking account)",
    "ledger_audit: every transaction where the recomputed running net (deposits and transfer_in signed positive, everything else negative, summed per account in occurred_at then txn_id order) disagrees with the stored balance_after — expect exactly 16 rows across accounts 2, 6, 20 and 28, whose histories open mid-life with a balance the ledger never recorded",
    "monthly_pulse: one row per month of 2026 that has transactions — txn_month (to_char over date_trunc('month', occurred_at), 'YYYY-MM'), transactions (the count) and net_flow (the same signed sum, rounded to 2) — all eleven months appear, and November is the only negative one",
    "The audit and the pulse reuse ONE signed CASE expression — deposits and transfer_in positive, withdrawals, transfer_out and fees negative — written identically in both queries",
    "Save the two headline queries as views: CREATE VIEW account_leaderboard AS ... and CREATE VIEW branch_flagships AS ..., then run a plain SELECT over each to prove the layer works",
    "No window column is filtered in the query level that computes it — rn = 1 and the audit's mismatch filter belong in an outer query or CTE, per the i-01 rule",
  ],
  steps: [
    "Start with the leaderboard core: active accounts JOINed to branches for the name — account_id, account_type, branch, balance — and read the rows before ranking anything.",
    "Add type_rank with rank() OVER (PARTITION BY account_type ORDER BY balance DESC) and check the crowns: savings' number 1 is Reginald Ashton's $92,000.00 account, checking's is Bridget Callahan's $29,425.00.",
    "Build branch_flagships as a CTE over the same rows with row_number() OVER (PARTITION BY branch_id ORDER BY balance DESC) AS rn, then keep rn = 1 from outside the CTE — the top-N-per-group pattern from i-i1, one row per branch.",
    "Write the signed CASE once and test the running net on account 25 first — it should agree with balance_after on all six rows. Then wrap it in sum() OVER (PARTITION BY account_id ORDER BY occurred_at, txn_id), round to 2, and filter the mismatches into the audit report (a CTE again — WHERE cannot see the window column).",
    "Build the monthly pulse with GROUP BY date_trunc('month', occurred_at): count(*) for transactions, round(sum(<the same signed CASE>), 2) for net_flow, and to_char(..., 'YYYY-MM') for the label — GROUP BY is the right tool here, not a window.",
    "Wrap the leaderboard and flagship queries in CREATE VIEW account_leaderboard and CREATE VIEW branch_flagships, then SELECT from both — the whole review is now two statements.",
    "Stress-test the layer: re-run the flagship SELECT, UPDATE one account's balance, and re-run it again — the view answers with the fresh number, because a view stores the query, not the rows. Roll the balance back afterwards.",
  ],
  starter: `-- The Operations Review (Part I mini project)
-- Database: banking (Meridian Trust) — every query runs on a fresh copy.

-- 1) The account leaderboard: every ACTIVE account, ranked inside its type.
SELECT a.account_id,
       a.account_type,
       b.name AS branch,
       a.balance
       -- TODO type_rank: rank() OVER (PARTITION BY a.account_type
       --                              ORDER BY a.balance DESC)
FROM accounts a
JOIN branches b ON b.branch_id = a.branch_id
WHERE a.is_active
ORDER BY a.account_type, a.balance DESC;

-- 2) The branch flagships: the biggest active account of each branch.
WITH ranked AS (
  SELECT a.account_id,
         a.account_type,
         a.balance,
         b.name AS branch,
         b.city
         -- TODO rn: row_number() OVER (PARTITION BY a.branch_id
         --                              ORDER BY a.balance DESC)
  FROM accounts a
  JOIN branches b ON b.branch_id = a.branch_id
  WHERE a.is_active
)
-- TODO SELECT branch, city, account_id, account_type, balance
--      FROM ranked WHERE rn = 1 ORDER BY balance DESC
SELECT * FROM ranked;

-- 3) The ledger audit: recompute each account's running net and keep
--    only the rows that disagree with the stored balance.
-- TODO WITH ledger AS (
--   SELECT txn_id, account_id, occurred_at, balance_after,
--          round(sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
--                         THEN amount ELSE -amount END)
--                OVER (PARTITION BY account_id
--                      ORDER BY occurred_at, txn_id), 2) AS running_net
--   FROM transactions
-- )
-- SELECT txn_id, account_id, occurred_at, running_net, balance_after
-- FROM ledger
-- WHERE running_net <> balance_after
-- ORDER BY account_id, txn_id;

-- 4) The monthly pulse: GROUP BY does the collapsing here.
-- TODO to_char(date_trunc('month', t.occurred_at), 'YYYY-MM') AS txn_month,
--      count(*) AS transactions,
--      round(sum(CASE WHEN ... END), 2) AS net_flow
-- FROM transactions t
-- GROUP BY date_trunc('month', t.occurred_at)
-- ORDER BY date_trunc('month', t.occurred_at);

-- 5) Ship it as a reporting layer.
-- TODO CREATE VIEW account_leaderboard AS (query 1, with type_rank);
-- TODO CREATE VIEW branch_flagships     AS (query 2, the flagship rows);
-- TODO SELECT * FROM account_leaderboard ORDER BY account_type, type_rank;
-- TODO SELECT * FROM branch_flagships;
`,
  concepts: ["window functions", "PARTITION BY", "running totals", "date_trunc", "views"],
  extension:
    "Add a third view, monthly_activity, wrapping the pulse — then teach it quarters too, with date_trunc('quarter', occurred_at) bucketed beside the months. Rank the five branches by their 2026 net flow (a JOIN, the same signed CASE, a GROUP BY, then dense_rank() over the totals), and crown each branch's busiest month with the row_number-per-group trick over a branch-by-month rollup.",
};
