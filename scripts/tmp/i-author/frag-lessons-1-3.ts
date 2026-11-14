/**
 * Part I fragment A — lessons i-01..i-03 (Window functions I–III).
 *
 * Written for "The Complete SQL & PostgreSQL Course", Part I
 * ("Window Functions, Views & Indexes"). Every executable sql block
 * carries the empty-result placeholder that scripts/compute-part-results.ts
 * recognizes, and the one deliberate-failure block carries the COMPUTE
 * error placeholder — the tooling replaces both with the real output,
 * never by hand. (This comment deliberately avoids writing those two
 * literals out, so the tool's document-order replacement stays aligned
 * with the blocks below.)
 *
 * Datasets: i-01 and i-02 run on "hr" (HeliosWorks). i-03 defaults to
 * "hr" with its ledger blocks (and the lab) explicitly on "banking"
 * (Meridian Trust). Every block is a read-only SELECT — no tables or
 * views are created, so lesson state accumulates harmlessly and each
 * lab runs cleanly after its lesson's sql blocks.
 */
import type { Lesson } from "@/lib/sqlcourse/types";

export const LESSONS_A: Lesson[] = [
  {
    slug: "i-01",
    title: "Window functions I — ranking rows",
    minutes: 14,
    summary:
      "What a window function is — an aggregate that keeps every row — plus the salary ladder with row_number(), rank vs dense_rank when ratings tie, the company average beside each salary instead of GROUP BY's one-row collapse, and the WHERE trap with its subquery fix.",
    kind: "coding",
    dataset: "hr",
    objectives: [
      "Say what a window function is: an aggregate with a view of its neighbors that leaves every row in place",
      "Build row ladders with row_number() OVER (ORDER BY ...) — who is first, second, third",
      "Choose between rank() and dense_rank() when values tie — and predict both answers",
      "Put a group-level number (avg, sum) beside every row instead of collapsing rows with GROUP BY",
      "Filter on a rank the legal way: compute it in a subquery, filter from outside",
    ],
    why:
      "HeliosWorks' leadership does not ask 'what is the average salary?' — they ask who sits where: which three employees top the pay ladder, who shares a rating tier with whom, who earns above the company average. Plain aggregates answer the first kind of question by destroying the second: AVG hands you one number and folds 28 people into it, and GROUP BY cannot hand the number back to the rows it just deleted. Window functions are the fix — an aggregate that keeps every row and lets each one know where it stands among its neighbors. They are the backbone of rankings, leaderboards, top-N lists and every 'this row beside its group's average' report you will ever be asked to build.",
    blocks: [
      {
        kind: "text",
        text: "Every aggregate you have met so far has amnesia. Hand `avg(salary)` 28 employees and it hands back one number — having forgotten every single person who produced it. That is its job. But half the questions the People team at HeliosWorks asks need the opposite: *each employee, plus a number computed from the employees around them*. Where does Amara rank on the salary ladder? Is 232000 close to the top? Who earns above the company average? Those are questions about **rows in relation to their neighbors**, and SQL's answer is the **window function**: an aggregate that keeps every row and lets each one look around.",
      },
      {
        kind: "visual",
        title: "A spotlight that slides row by row",
        ascii: `   an aggregate with a spotlight over its neighbors

      A   385000
      B   245000     the spotlight sits on C:
      C   232000 <== C's answer is computed from
      D   228000     A, B, C - the rows in the light

   slide the spotlight down one row:

      A   385000
      B   245000     now it sits on D:
      C   232000     D's answer is computed from
      D   228000 <== A, B, C, D - the light grew`,
        caption:
          "With `OVER ()` the light covers every row in the result at once — the default window. Walls that split the beam per department come in the next lesson; a trailing edge that makes totals *run* comes in the one after.",
      },
      {
        kind: "sql",
        title: "The salary ladder: row_number()",
        code: `SELECT employee_id,
       first_name || ' ' || last_name AS employee,
       salary,
       row_number() OVER (ORDER BY salary DESC) AS rn
FROM employees
WHERE terminated IS NULL
ORDER BY rn
LIMIT 6;`,
        result: { columns: [], rows: [] },
        explain: [
          "row_number() numbers the surviving rows 1, 2, 3, ... in the order the OVER clause dictates — here salary DESC, so the CEO, Amara Osei, is row 1 at 385000.00 and her VP of Engineering, Daniel Kramer, row 2.",
          "The parentheses after OVER hold the window's instructions. This window has only an ORDER BY: all 28 current employees (WHERE already removed Peter Novak and Lucia Moreno, the two who left), walked highest salary first.",
          "Nothing collapsed. Every row kept its columns and gained one more, rn — the ladder position. That is the whole personality difference from GROUP BY.",
          "The final ORDER BY rn sorts the report so you read it ladder-first. The window function itself never sorts the output — hold that thought for the next lesson.",
        ],
      },
      { kind: "heading", text: "When rows tie: rank() vs dense_rank()" },
      {
        kind: "sql",
        title: "Tied ratings: row_number, rank, dense_rank",
        code: `SELECT employee_id, rating,
       row_number() OVER (ORDER BY rating DESC) AS rn,
       rank()       OVER (ORDER BY rating DESC) AS rnk,
       dense_rank() OVER (ORDER BY rating DESC) AS drnk
FROM performance_reviews
WHERE review_cycle = '2025-H2'
ORDER BY rn
LIMIT 15;`,
        result: { columns: [], rows: [] },
        explain: [
          "Seventeen reviews came in for the 2025-H2 cycle; the top fifteen tell the whole story. Employee 12 (Grace Park) is alone at 5.0, so all three functions agree: position 1.",
          "Four people share 4.5 — employees 6, 18, 21 and 8. row_number() is a referee forced to pick: it hands out 2, 3, 4, 5 in an order the data does not justify. rank() and dense_rank() both call all four of them 2 — tied for second.",
          "The split comes at the first 4.0, employee 15: rank() says 6 — five people rated strictly higher (one 5.0 plus four 4.5s), so sixth place — while dense_rank() says 3: 5.0, 4.5, 4.0 is only the third distinct value. rank() counts people; dense_rank() counts values.",
          "Row 15 repeats the split at the 3.5s: employee 16 is rank 15 (fourteen people ahead) but dense_rank 4 (fourth tier).",
          "Reach for row_number() when you need 'the first N rows', rank() when you report placings ('tied 2nd; the cut was 6th'), dense_rank() when you report tiers.",
        ],
      },
      { kind: "heading", text: "Rows survive: the GROUP BY difference" },
      {
        kind: "sql",
        title: "The average beside every salary",
        code: `SELECT first_name || ' ' || e.last_name AS employee,
       e.salary,
       round(avg(e.salary) OVER (), 2) AS company_avg
FROM employees e
WHERE e.terminated IS NULL
ORDER BY e.salary DESC
LIMIT 5;`,
        result: { columns: [], rows: [] },
        explain: [
          "avg() — an aggregate straight out of Part E — with one addition: OVER (). The moment an aggregate grows an OVER, it stops collapsing and starts annotating.",
          "The company average, 158928.57, is computed once and stamped beside every one of the 28 current salaries (the top five are printed).",
          "Every row is intact: name, salary, and the yardstick right next to it. 'Who is above the average?' is now a column you can read off — Amara, Daniel, Sofia, Priya and Lena all clear it in this excerpt.",
        ],
      },
      {
        kind: "sql",
        title: "The same average, GROUP BY's way",
        code: `SELECT round(avg(salary), 2) AS company_avg
FROM employees
WHERE terminated IS NULL;`,
        result: { columns: [], rows: [] },
        explain: [
          "The same 158928.57, computed the way you already knew: a plain aggregate, one row out.",
          "28 employees went in; one number came out. Nothing wrong with that when the question is only 'what is the average?' — Part E territory.",
          "But the moment the question becomes 'who is above it?', this shape has nothing left to answer with: the employees were folded away before you could compare. That is the job the window version does.",
        ],
      },
      {
        kind: "callout",
        tone: "tip",
        title: "Hear the question, pick the tool",
        text: "'What is the average salary at HeliosWorks?' — a plain aggregate or `GROUP BY`: one number, and nobody needs the rows. 'Who earns above the average?' — `avg(salary) OVER ()`: the same number riding beside every employee. The tell is always whether the answer still has to *show you rows* — if it does, the aggregate needs an `OVER`.",
      },
      { kind: "heading", text: "Filtering on a rank: the classic trap" },
      {
        kind: "sql",
        title: "The top three, the tempting way — refused",
        code: `SELECT first_name || ' ' || last_name AS employee,
       salary
FROM employees
WHERE row_number() OVER (ORDER BY salary DESC) <= 3;`,
        expectError: "COMPUTE",
        explain: [
          "PostgreSQL refuses before running anything: `window functions are not allowed in WHERE`.",
          "The refusal is about order of operations. WHERE decides which rows exist; window functions are then computed over exactly those surviving rows. Filtering by 'rank 3 or better' needs the rank before the rows are chosen — a circle the engine will not quietly paper over. HAVING and GROUP BY enforce the same rule.",
          "The error is a favor: it stops a query that would have numbered all 28 employees, thrown 25 away, and re-numbered the survivors.",
        ],
      },
      {
        kind: "sql",
        title: "The fix: rank in a subquery, filter outside",
        code: `SELECT employee
FROM (SELECT first_name || ' ' || last_name AS employee,
             row_number() OVER (ORDER BY salary DESC) AS rn
      FROM employees
      WHERE terminated IS NULL) ranked
WHERE rn <= 3
ORDER BY rn;`,
        result: { columns: [], rows: [] },
        explain: [
          "Two steps, in the only order that works. The inner query — the subquery-in-FROM move from Part G — numbers all 28 current employees.",
          "The outer query treats those numbered rows as a table called ranked and applies WHERE rn <= 3, perfectly legal because the window already happened.",
          "The answer: Amara Osei, Daniel Kramer and Sofia Mancini — chosen by rank, not by eyeballing a sorted list. Every 'top N' query you will ever write is this pattern.",
        ],
      },
      {
        kind: "lab",
        title: "The service-anniversary list",
        task:
          "People Ops is preparing service awards and needs the five longest-serving current HeliosWorks employees (terminated IS NULL): employee, hire_date and seniority — row_number() over hire dates, earliest first. Order by seniority and show five rows. Expected columns: employee, hire_date, seniority.",
        code: `SELECT first_name || ' ' || last_name AS employee,
       hire_date,
       row_number() OVER (ORDER BY hire_date) AS seniority
FROM employees
WHERE terminated IS NULL
ORDER BY seniority
LIMIT 5;`,
        hint:
          "Flip the ladder: change the OVER's ORDER BY to hire_date DESC and you have the five NEWEST employees instead. Then think about what rank() would print differently if two people ever shared a hire date.",
      },
    ],
    terms: [
      { term: "Window function", definition: "A function evaluated once per row over a window of related rows defined by OVER — every input row survives, each carrying its own answer." },
      { term: "OVER clause", definition: "Defines the window: optional PARTITION BY, ORDER BY and frame. OVER () means 'all rows of the result, in no particular order'." },
      { term: "Ranking functions", definition: "row_number() (strict positions, ties broken arbitrarily), rank() (ties share a position, the next one skips) and dense_rank() (ties share, the next one continues)." },
      { term: "Windowed aggregate", definition: "sum, avg, count, min or max with an OVER clause — computed across the window and stamped beside every row instead of collapsing them into one." },
    ],
    mistakes: [
      {
        mistake: "Filtering on a window function in WHERE: WHERE row_number() OVER (...) <= 3",
        why: "WHERE runs before window functions are computed — the filter would need a rank that does not exist yet, and PostgreSQL rejects it with 'window functions are not allowed in WHERE'.",
        fix: "Compute the rank in a subquery (or CTE), then filter on it from the outside: SELECT ... FROM (SELECT ..., row_number() OVER (...) AS rn FROM ...) ranked WHERE rn <= 3.",
      },
      {
        mistake: "Expecting row_number() to break ties in a stable, meaningful order",
        why: "When the OVER's ORDER BY has equal values, the tied rows all satisfy the order — which of them gets 2 and which gets 3 is arbitrary, and can change if the plan changes.",
        fix: "Add a tiebreaker to the window's ORDER BY (... ORDER BY salary DESC, employee_id), or use rank()/dense_rank() when tied rows should share a position.",
      },
      {
        mistake: "Using GROUP BY to attach the company average to each employee's row",
        why: "GROUP BY collapses the result to one row per group — the moment you add the average, the employees you wanted to keep are folded away.",
        fix: "Keep the aggregate but add OVER (): avg(salary) OVER () rides beside every row, and nothing collapses.",
      },
    ],
    takeaways: [
      "A window function adds a column to every row — it never removes, sorts or collapses rows.",
      "OVER () means the window is the whole result; the ORDER BY inside it is the ladder's order.",
      "row_number() breaks ties arbitrarily, rank() shares and skips, dense_rank() shares and continues.",
      "GROUP BY answers 'what is the average?'; a window answers 'who is above it?'.",
      "Window functions are not allowed in WHERE — number the rows in a subquery, filter outside it.",
    ],
    quiz: [
      {
        id: "i-01-q1",
        prompt: "Four employees tie for 2nd place with a 4.5 rating, and the next rating group is 4.0. What do rank() and dense_rank() give the first 4.0 employee?",
        options: [
          { text: "rank 6, dense_rank 3", correct: true, feedback: "Correct — rank counts people (one 5.0 plus four 4.5s are ahead, so 6th place); dense_rank counts values (5.0, 4.5, 4.0 is the third one)." },
          { text: "rank 3, dense_rank 3", correct: false, feedback: "dense_rank is 3, but rank counts everyone ahead: one 5.0 plus four 4.5s makes this 6th place." },
          { text: "rank 3, dense_rank 6", correct: false, feedback: "The two are swapped — rank() skips ahead to 6, dense_rank() stays compact at 3." },
          { text: "rank 6, dense_rank 6", correct: false, feedback: "rank is 6, but dense_rank never skips: 5.0, 4.5 and 4.0 are only the third distinct value." },
        ],
        explanation: "When k people tie at rank r, the next distinct group gets rank r + k, while dense_rank moves on by only one: rank counts people, dense_rank counts values.",
      },
      {
        id: "i-01-q2",
        prompt: "The report needs every employee's salary AND the company average on the same row. Which one query does it?",
        options: [
          { text: "SELECT salary, avg(salary) OVER () FROM employees", correct: true, feedback: "Correct — OVER () turns the average into a per-row column while every salary stays." },
          { text: "SELECT salary, avg(salary) FROM employees GROUP BY salary", correct: false, feedback: "Legal, but it folds same-salaried employees into one row each and leaves no employee identity to report." },
          { text: "SELECT salary FROM employees WHERE salary > avg(salary)", correct: false, feedback: "Aggregates are not allowed in WHERE either — and this hides the below-average rows the report may still need." },
          { text: "SELECT salary, avg(salary) OVER (salary) FROM employees", correct: false, feedback: "OVER's contents must start with PARTITION BY, ORDER BY or a frame — a bare column is a syntax error." },
        ],
        explanation: "An aggregate with OVER () is computed across the whole result and attached to every row — the average rides beside each salary, and no row is lost.",
      },
    ],
  },
  {
    slug: "i-02",
    title: "Window functions II — partitions",
    minutes: 14,
    summary:
      "PARTITION BY gives every department its own private ladder and its own totals, the window's ORDER BY turns out to be a different knob from the report's ORDER BY, sum() over a partition rides beside every row, and the GROUP BY-vs-window choice becomes easy to make.",
    kind: "coding",
    dataset: "hr",
    objectives: [
      "Reset rankings per group with PARTITION BY — a private ladder per department",
      "Keep the window's ORDER BY and the output's ORDER BY straight — and use both in one query",
      "Compute group totals with sum() and avg() OVER (PARTITION BY ...) beside every row",
      "Choose deliberately between GROUP BY (collapse to one row per group) and a window (keep every row)",
    ],
    why:
      "When someone asks 'who is the best-paid engineer?', a whole-company salary ladder is the wrong instrument: it says Daniel Kramer is second of 28 and nothing about where he stands among the twelve people in Engineering. Real reports are full of per-group questions — rank within department, each salary against its own department's payroll, every product against its category's average. PARTITION BY answers them by drawing a wall around each group inside the window: every group gets its own private ladder and its own totals, while every single employee row stays in the report. It is the difference between one company-wide org chart and eight department org charts — written in a single clause.",
    blocks: [
      {
        kind: "text",
        text: "One company-wide ladder is almost never the report anyone wants. Nobody at HeliosWorks asks 'where do you rank among all 28 of us?' — the CEO will always be 1 and the newest hire will always be 28. The questions are **per group**: who is the best-paid engineer, whose salary is unusual *for their department*, what does each person make relative to their own team. `PARTITION BY` draws a wall around each group inside the window, and every group gets its own private ladder — while every single row stays in the report.",
      },
      {
        kind: "sql",
        title: "A private ladder per department",
        code: `SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       rank() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY d.name, dept_rank
LIMIT 12;`,
        result: { columns: [], rows: [] },
        explain: [
          "The window grew one word: PARTITION BY e.dept_id. The 28 current employees are sliced into 8 departments, and rank() runs fresh inside each slice.",
          "Customer Success prints first (alphabetically): Beatrice Laurent rank 1 at 124000.00, Sam Whitfield rank 2 — then the wall. Tara Singh restarts at rank 1 in Data, and Daniel Kramer restarts at rank 1 in Engineering.",
          "Engineering's ladder counts down 1 through 9 before the LIMIT clips the report (twelve engineers in all).",
          "Not a single row was lost — partitioning organizes rows into windows; it never filters them.",
          "No two current colleagues share a salary within a department in this data, so rank() and row_number() would agree here. rank() is still the better habit: the day two salaries tie, it shares the position instead of inventing an arbitrary one.",
        ],
      },
      {
        kind: "visual",
        title: "One ladder vs a wall of ladders",
        ascii: `   OVER () - one ladder for the whole company:

     1    2    3    4    5    6    7   ...

   PARTITION BY dept - a wall between departments:

     Engineering   |  1    2    3    4    5   ...
     Sales         |  1    2    3    4
     Data          |  1

   same rank() call, but every department gets
   its own ladder and the count restarts at 1`,
        caption:
          "The window is still there — it just got walls. Everything from i-01 (rank, ties, row_number, aggregates with OVER) works unchanged inside each partition.",
      },
      { kind: "heading", text: "The window's order vs the report's order" },
      {
        kind: "sql",
        title: "Two ORDER BYs, two jobs",
        code: `SELECT first_name || ' ' || last_name AS employee,
       salary,
       hire_date,
       row_number() OVER (ORDER BY hire_date) AS tenure_rank
FROM employees
WHERE terminated IS NULL
ORDER BY salary DESC
LIMIT 6;`,
        result: { columns: [], rows: [] },
        explain: [
          "The report prints the six highest salaries — but tenure_rank did not count salaries. Amara Osei is tenure 1 (hired 2017-01-09, the company's very first employee) and Daniel Kramer tenure 2; the window numbered hire dates.",
          "Lena Hoffman is the tell: fifth by salary in this excerpt, but tenure 4 — she joined in April 2019, before four of the people paid above her. Priya Nair, hired in 2020, is tenure 8; Marcus Tran is 10.",
          "Two ORDER BYs, two jobs: the one inside OVER is the order the function walks its window in; the final one is the order you read. Neither obeys the other.",
          "Drop the final ORDER BY and PostgreSQL still computes the same tenure numbers — printed in whatever order suits the engine. Correct, and unreadable.",
        ],
      },
      { kind: "heading", text: "Aggregates over partitions" },
      {
        kind: "sql",
        title: "The department payroll beside every salary",
        code: `SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       sum(e.salary) OVER (PARTITION BY e.dept_id) AS dept_payroll
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY d.name, e.salary DESC
LIMIT 10;`,
        result: { columns: [], rows: [] },
        explain: [
          "sum() — the same aggregate from Part E — now carries PARTITION BY e.dept_id: it computes each department's payroll and stamps it on every member's row.",
          "Both Customer Success rows read 200000.00 (124000 + 76000). Every engineer's row reads 1862000.00 — the twelve-engineer payroll, computed once per partition and reused, not re-added 28 times.",
          "Tara Singh's window contains exactly one row — she IS the Data department — so her department payroll is simply her own salary, 141000.00.",
          "This is the report shape the intro promised: each salary with its own department's total right beside it, nobody collapsed.",
        ],
      },
      {
        kind: "sql",
        title: "Each salary as a share of its payroll",
        code: `SELECT d.name AS department,
       e.first_name || ' ' || e.last_name AS employee,
       e.salary,
       round(100 * e.salary / sum(e.salary) OVER (PARTITION BY e.dept_id), 1) AS pct_of_payroll
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY d.name, pct_of_payroll DESC
LIMIT 10;`,
        result: { columns: [], rows: [] },
        explain: [
          "A row divided by an aggregate over its own group — the classic window pattern, no JOIN to a summary table needed: 100 * e.salary / sum(e.salary) OVER (PARTITION BY e.dept_id).",
          "Beatrice Laurent is 62.0 percent of Customer Success's payroll and Sam Whitfield 38.0 — two people, 100 percent between them.",
          "Tara Singh is 100.0: alone in the Data department, she is the entire payroll.",
          "Engineering is the flattest: Daniel Kramer, the best-paid engineer, is only 13.2 percent of his payroll, because the denominator is twelve salaries deep.",
        ],
      },
      { kind: "heading", text: "Collapse vs keep: the same question, two shapes" },
      {
        kind: "sql",
        title: "The GROUP BY version: 28 rows become 8",
        code: `SELECT d.name AS department,
       count(*) AS headcount,
       sum(e.salary) AS dept_payroll
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
GROUP BY d.name
ORDER BY dept_payroll DESC;`,
        result: { columns: [], rows: [] },
        explain: [
          "The same payroll question, answered the Part E way: GROUP BY d.name folds the 28 current employees into 8 rows, one per department.",
          "The totals agree with the window version exactly — Engineering 1862000.00, Customer Success 200000.00 — both tools compute the same sums.",
          "What differs is what survives. Here the employees are gone; in the window version every employee kept its row and carried the total along.",
          "count(*) rides along for free — headcount per department: twelve engineers, five in Product, and the three one-person departments, Executive, People Ops and Data.",
        ],
      },
      {
        kind: "table",
        title: "GROUP BY vs a windowed aggregate",
        headers: ["", "GROUP BY", "Aggregate OVER (PARTITION BY ...)"],
        rows: [
          ["Rows out", "one per group", "every input row"],
          ["What it computes", "one summary per group", "the group summary, stamped beside each row"],
          ["Made for", "'payroll per department'", "'each salary beside its department payroll'"],
        ],
        caption:
          "Same sums, different shape. Pick by what the reader needs to see afterwards: a summary, or the rows themselves.",
      },
      {
        kind: "callout",
        tone: "analogy",
        title: "Walls vs the compactor",
        text: "`PARTITION BY` builds walls; `GROUP BY` runs a compactor. The wall keeps every runner on the track but gives each lane its own scoreboard — rank 1 in Engineering's lane and rank 1 in Data's lane are different achievements, and both runners are still standing. The compactor melts each lane down to one number and hands you the medal table. Both are honest tools; they just answer differently shaped questions.",
      },
      {
        kind: "lab",
        title: "Top earner in every department",
        task:
          "Leadership wants one row per department: its top-paid current employee (terminated IS NULL). The starter ranks everyone inside their department with rank() OVER (PARTITION BY ...), then keeps only dept_rank = 1 — the i-01 subquery pattern doing per-group work. Order by department. Expected columns: department, employee, salary.",
        code: `SELECT department, employee, salary
FROM (SELECT d.name AS department,
             e.first_name || ' ' || e.last_name AS employee,
             e.salary,
             rank() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS dept_rank
      FROM employees e
      JOIN departments d ON d.dept_id = e.dept_id
      WHERE e.terminated IS NULL) ranked
WHERE dept_rank = 1
ORDER BY department;`,
        hint:
          "Two variations worth running: change dept_rank = 1 to dept_rank <= 2 for a top-two-per-department report, and swap rank() for row_number() — the day two people tie for a department's top salary, only one of them gets the crown.",
      },
    ],
    terms: [
      { term: "Partition", definition: "The slice of rows a window function sees after PARTITION BY divides the result — each partition computes its rankings and aggregates independently, restarting from scratch." },
      { term: "Window order", definition: "The ORDER BY inside OVER — the order in which the function walks its window. It is a different knob from the query's output ORDER BY." },
      { term: "Peers", definition: "Rows tied in the window's ORDER BY — they share a rank() position, like the four 4.5-rated employees in i-01." },
      { term: "Top-N per group", definition: "The pattern of filtering on a rank inside a partition: window in a subquery, WHERE rank <= N outside — how 'top earner per department' is actually written." },
    ],
    mistakes: [
      {
        mistake: "Calling rank() OVER () with no ORDER BY inside the parentheses",
        why: "Ranking needs an order to rank by; with none, every row is a peer of every other and they all silently tie for rank 1.",
        fix: "Always give a ranking function an ORDER BY inside the OVER clause: rank() OVER (ORDER BY salary DESC).",
      },
      {
        mistake: "Hoping PARTITION BY will filter the rows down to one department",
        why: "PARTITION BY organizes rows into windows — it never removes any. Every employee still appears, ranked within their own department.",
        fix: "Filter with WHERE before the window runs, or wrap the windowed query in a subquery and filter on the rank outside.",
      },
      {
        mistake: "Expecting the output to come out sorted by the OVER clause's ORDER BY",
        why: "The ORDER BY inside OVER defines the order the function walks its window in — it promises nothing about the order rows are returned in.",
        fix: "Add an explicit ORDER BY at the end of the query for the report's order, and let the window's ORDER BY be whatever the function needs.",
      },
    ],
    takeaways: [
      "PARTITION BY draws walls, not filters — every row keeps its place and gets its own group's answer.",
      "The ORDER BY inside OVER is the window's walking order; the final ORDER BY sorts the report.",
      "sum(...) OVER (PARTITION BY ...) is the group total stamped beside every row — same sums as GROUP BY, different shape.",
      "GROUP BY collapses to one row per group; a window keeps them all. Pick by what the reader needs to see.",
    ],
    quiz: [
      {
        id: "i-02-q1",
        prompt: "rank() OVER (PARTITION BY dept_id ORDER BY salary DESC): the highest-paid engineer is rank 1. What rank does the highest-paid salesperson get?",
        options: [
          { text: "1 — every partition restarts its own ladder", correct: true, feedback: "Correct — the wall resets the count: rank 1 in Sales is computed inside Sales alone." },
          { text: "13 — engineering's twelve people all rank ahead", correct: false, feedback: "Only without PARTITION BY — the walls keep the departments' ladders completely separate." },
          { text: "NULL — the partition boundary breaks the ordering", correct: false, feedback: "Nothing breaks: each partition is simply a fresh, complete little result set for the function." },
          { text: "2 — the window keeps counting across the company", correct: false, feedback: "Counting would continue only with plain OVER () — PARTITION BY exists precisely to restart it." },
        ],
        explanation: "PARTITION BY gives every group its own private window: numbering, sums and averages all restart from scratch at each wall.",
      },
      {
        id: "i-02-q2",
        prompt: "A query prints rows ORDER BY salary DESC but computes row_number() OVER (ORDER BY hire_date). The first row on screen shows tenure number 5. What happened?",
        options: [
          { text: "Nothing is wrong — the window numbered hire dates while the report sorts by salary", correct: true, feedback: "Correct — two ORDER BYs, two jobs: the OVER's order feeds the function; the final ORDER BY feeds the reader." },
          { text: "The window function is broken and ignored its ORDER BY", correct: false, feedback: "It obeyed the only order it was given — hire_date. It never promised to sort the output." },
          { text: "PostgreSQL sorted by hire_date because the window ran last", correct: false, feedback: "Windows run before the final ORDER BY — but the final ORDER BY is what actually sorts the rows you see." },
          { text: "That row is the fifth-highest salary", correct: false, feedback: "The first printed row IS the top salary — its 5 counts hire dates, not salaries." },
        ],
        explanation: "The ORDER BY inside OVER and the ORDER BY at the end are independent knobs: the first defines the window's walk, the second defines the page.",
      },
      {
        id: "i-02-q3",
        prompt: "Leadership wants to email every current employee their salary next to their OWN department's average. Which query?",
        options: [
          { text: "SELECT e.salary, avg(e.salary) OVER (PARTITION BY e.dept_id) FROM employees e", correct: true, feedback: "Correct — the department average stamped beside every employee row, nobody collapsed." },
          { text: "SELECT avg(salary) FROM employees GROUP BY dept_id", correct: false, feedback: "One row per department holding the average — the employees you needed to email are gone." },
          { text: "SELECT salary, avg(salary) OVER () FROM employees", correct: false, feedback: "Close — but OVER () is the company-wide average, not each department's." },
          { text: "SELECT salary, avg(salary) FROM employees HAVING salary IS NOT NULL", correct: false, feedback: "HAVING filters groups, and salary is not grouped — this errors rather than averages anything." },
        ],
        explanation: "PARTITION BY is the word that turns a company-wide window into a per-department one — the average resets at each wall.",
      },
    ],
  },
  {
    slug: "i-03",
    title: "Window functions III — time travel in rows",
    minutes: 14,
    summary:
      "lag and lead read the neighboring row (salary raises, balance steps between consecutive transactions), first_value and last_value grab a partition's edges, ntile cuts the payroll into quartile bands, and an ORDER BY inside OVER grows the frame into a running total that rebuilds a bank balance from transactions alone.",
    kind: "coding",
    dataset: "hr",
    objectives: [
      "Reach to the neighboring row with lag() and lead() — raises from salary history, balance steps from a ledger",
      "Grab a partition's edges with first_value() and last_value() — and widen the frame last_value() needs",
      "Slice an ordered column into equal bands with ntile() — pay quartiles",
      "Build running totals with ORDER BY inside OVER — and audit a bank ledger against its own balance_after column",
    ],
    why:
      "HeliosWorks keeps every salary each employee has ever had, and Meridian Trust keeps every cent that moved through an account — but neither table says the interesting part out loud: how big was each raise, how far did the balance drop, what was the balance after this exact transaction? Those answers live in the gaps BETWEEN rows, and no GROUP BY can read them. This lesson's functions can: lag and lead lean one row back and one row forward, first_value and last_value grab a partition's edges, ntile slices a whole column into pay bands, and an ORDER BY inside OVER turns sum into a running total that rebuilds a bank balance from transactions alone — checked here against the very column the bank recorded itself.",
    blocks: [
      {
        kind: "text",
        text: "Ranking asks *where does this row stand?* — the questions in this lesson ask something stranger: *what happened between this row and the one before it?* HeliosWorks stores every salary an employee has ever had, but not the size of each raise, because that lives between two rows. Meridian Trust stores every cent that moved through an account, but the step from one balance to the next also lives between rows. The functions here — `lag`, `lead`, `first_value`, `last_value`, `ntile` and running totals — are how SQL reads those gaps.",
      },
      {
        kind: "sql",
        title: "Raises: lag() and lead() on salary history",
        code: `SELECT employee_id, effective, amount,
       lag(amount)  OVER w AS prev_salary,
       amount - lag(amount) OVER w AS raise,
       lead(amount) OVER w AS next_salary
FROM salaries
WHERE employee_id IN (1, 2, 3)
WINDOW w AS (PARTITION BY employee_id ORDER BY effective)
ORDER BY employee_id, effective;`,
        result: { columns: [], rows: [] },
        explain: [
          "Each employee's salary history is its own partition, walked by effective date from first salary to latest. The WINDOW clause at the bottom names that window w so three OVER clauses can share one definition — the same economy as a column alias.",
          "lag(amount) reads the previous row's salary: NULL on each employee's first row (the 2017 hiring salary had no predecessor), 290000.00 on employee 1's 2020 row.",
          "raise is amount minus that lag — arithmetic between neighbors: employee 1 went 290000.00 to 340000.00 (+50000.00) to 385000.00 (+45000.00). NULL minus anything stays NULL, so first rows honestly report no raise.",
          "lead(amount) looks the other way: employee 1's 2020 row can see the 385000.00 coming; the latest row of every partition sees NULL, because there is no next salary yet.",
          "Employee 3's last two rows both show 17000.00 raises: 198000.00 to 215000.00 to 232000.00. The pattern was never stored anywhere — lag made it visible.",
        ],
      },
      {
        kind: "callout",
        tone: "warning",
        title: "NULL at the edges is information",
        text: "`lag()` returns NULL on each partition's first row and `lead()` on each last row — there is genuinely no neighbor there. Resist `coalesce(lag(amount), 0)`: it would turn Amara's first salary into a 'raise' of 290000.00. Filter the NULLs out (`WHERE prev_salary IS NOT NULL`) or label them 'first' for display.",
      },
      { kind: "heading", text: "Bank balances, one step at a time" },
      {
        kind: "sql",
        title: "Balance steps: lag() on a ledger",
        dataset: "banking",
        code: `SELECT txn_id, occurred_at, txn_type, amount, balance_after,
       balance_after - lag(balance_after) OVER (ORDER BY occurred_at) AS delta
FROM transactions
WHERE account_id = 22
ORDER BY occurred_at;`,
        result: { columns: [], rows: [] },
        explain: [
          "Account 22 is Trevor Bishop's checking account at Meridian Trust; the window walks its ten transactions from March to June 2026.",
          "delta is this row's balance_after minus the previous row's — the step the account took. The opening deposit has no previous row, so NULL.",
          "Read the story the column tells: a +2000.00 opening deposit, a 1450.00 car repair (delta -1450.00) leaves 550.00, an 1100.00 check deposit brings 1650.00 — then rent of 1820.00 pushes the balance to -170.00. Overdraft.",
          "The bank's answer follows immediately: a 35.00 overdraft fee (delta -35.00, balance -205.00). Fee rows post at midnight, which is why their timestamps print as a bare date.",
          "The account never gets back above water — the final step is -38.20 for streaming subscriptions, ending at -48.20. Every step was derivable from two adjacent rows; lag just did the subtraction.",
        ],
      },
      { kind: "heading", text: "The edges: first_value() and last_value()" },
      {
        kind: "sql",
        title: "Edges and the frame trap",
        code: `SELECT effective, amount,
       last_value(amount) OVER (ORDER BY effective) AS last_default,
       first_value(amount) OVER w AS first_salary,
       last_value(amount)  OVER w AS last_salary
FROM salaries
WHERE employee_id = 1
WINDOW w AS (ORDER BY effective
             ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING);`,
        result: { columns: [], rows: [] },
        explain: [
          "Employee 1's salary history again, now asking for the edges: first_salary is 290000.00 on every row (the 2017 start), last_salary is 385000.00 on every row (the 2024 salary) — with one catch you need to see coming.",
          "The catch is last_default: last_value(amount) with a plain ORDER BY and no frame. It prints each row's own amount — 290000.00, 340000.00, 385000.00 — as if every row were the last.",
          "That is the default frame at work. With ORDER BY inside OVER, the frame runs from the partition's start to the CURRENT ROW — each row can only see backwards, so the last value it can see is itself.",
          "The named window w widens the frame explicitly: ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING stretches it across the whole partition, and last_value finds the true end, 385000.00.",
          "first_value never needs the fix — its default frame already starts at the partition's first row. Rule of thumb: last_value without an explicit full frame is almost always a bug.",
        ],
      },
      { kind: "heading", text: "Pay bands: ntile()" },
      {
        kind: "sql",
        title: "Quartiles of the payroll",
        code: `SELECT first_name || ' ' || last_name AS employee,
       salary,
       ntile(4) OVER (ORDER BY salary) AS pay_band
FROM employees
WHERE terminated IS NULL
ORDER BY pay_band, salary DESC
LIMIT 12;`,
        result: { columns: [], rows: [] },
        explain: [
          "ntile(4) does not rank — it cuts. The 28 current salaries, walked from lowest to highest, are split into 4 bands as evenly as possible: 7 people each.",
          "Band 1 is the bottom quarter of pay at HeliosWorks: 76000.00 (Sam Whitfield) up to 124000.00 (Beatrice Laurent), printed highest-first inside the band.",
          "Band 2's first five rows run 145000.00 down to 134000.00; its last two (128000.00 and 126000.00) and bands 3 and 4 fall below the LIMIT.",
          "28 divides evenly by 4 here; when it does not, the earlier bands get the extra rows — ntile(4) over 29 salaries would make band 1 eight people.",
          "This is the quartile report compensation teams ask for — 'which quarter of our pay range are you in?' — with no CASE ladder and no self-join.",
        ],
      },
      { kind: "heading", text: "Running totals: ORDER BY grows the frame" },
      {
        kind: "visual",
        title: "What ORDER BY inside OVER does to the window",
        ascii: `   sum(x) OVER (PARTITION BY p) - the whole partition:

     row 1  [* * * *]   sees all 4 rows
     row 2  [* * * *]   sees all 4 rows   (grand total
     row 3  [* * * *]   sees all 4 rows    everywhere)

   sum(x) OVER (PARTITION BY p ORDER BY t):

     row 1  [* . . .]   sees row 1        (running total:
     row 2  [* * . .]   sees rows 1-2      the frame
     row 3  [* * * .]   sees rows 1-3      grows row
     row 4  [* * * *]   catches up          by row)`,
        caption:
          "The dots are rows the window cannot see yet. Adding ORDER BY inside OVER is the switch between a grand total and a running one.",
      },
      {
        kind: "sql",
        title: "Rebuilding the balance from transactions alone",
        dataset: "banking",
        code: `SELECT txn_id, occurred_at,
       round(sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
                      THEN amount ELSE -amount END)
             OVER (ORDER BY occurred_at), 2) AS computed_balance,
       balance_after
FROM transactions
WHERE account_id = 22
ORDER BY occurred_at;`,
        result: { columns: [], rows: [] },
        explain: [
          "The CASE — a Part G move — signs each amount: deposits and incoming transfers positive; withdrawals, outgoing transfers and fees negative.",
          "sum(...) OVER (ORDER BY occurred_at): the ORDER BY turns on the growing frame, so each row's sum runs from the account's first transaction through the current one. A running total.",
          "Walk it: 2000.00 after the opening deposit, 550.00 after the car repair, 1650.00 after the check, -170.00 after rent, -205.00 after the overdraft fee, all the way to -48.20.",
          "Now the payoff: computed_balance equals balance_after on every single row. Meridian Trust stored that column precisely so the ledger can be audited this way — ten transactions, ten exact matches, one expression.",
          "Without window functions the alternative is a self-join of transactions to transactions ('sum every earlier transaction for each row') — the kind of query that gets slower the longer the account lives.",
        ],
      },
      {
        kind: "table",
        title: "The row-time-travel toolkit",
        headers: ["Function", "It answers", "Watch out for"],
        rows: [
          ["lag(x)", "what did the previous row have?", "NULL on each partition's first row"],
          ["lead(x)", "what does the next row have?", "NULL on each partition's last row"],
          ["first_value(x)", "the partition's first x", "safe under the default frame"],
          ["last_value(x)", "the partition's last x", "needs an explicit full frame"],
          ["ntile(n)", "which of n equal bands is this row in?", "bands differ by one row when n does not divide evenly"],
          ["sum(x) OVER (ORDER BY ...)", "the running total through this row", "no ORDER BY means the grand total instead"],
        ],
        caption: "All six need an OVER clause; all six keep every row.",
      },
      {
        kind: "lab",
        title: "Account 6: the ledger that starts mid-story",
        dataset: "banking",
        task:
          "Meridian Trust's stored history for account 6 (Kwame Mensah's checking) begins after the account already existed — its first recorded transaction is a 180.00 withdrawal that ends at 820.00, not at -180.00. The starter rebuilds the running balance from transactions alone, then measures the gap: opening_offset = balance_after - computed_balance. Run it, read the constant, then switch to account_id = 22 — an account that truly started from zero — and watch the offset become 0.00. Expected columns: txn_id, txn_type, amount, balance_after, computed_balance, opening_offset.",
        code: `SELECT txn_id, txn_type, amount, balance_after,
       computed_balance,
       balance_after - computed_balance AS opening_offset
FROM (SELECT txn_id, txn_type, amount, balance_after,
             round(sum(CASE WHEN txn_type IN ('deposit', 'transfer_in')
                            THEN amount ELSE -amount END)
                   OVER (ORDER BY occurred_at), 2) AS computed_balance
      FROM transactions
      WHERE account_id = 6) ledger
ORDER BY txn_id;`,
        hint:
          "Why is the gap constant? Both columns walk the same twelve transactions in the same order, so they can only differ by whatever the balance was before txn 50. That constant — 1000.00 — is account 6's opening balance, money that predates its recorded history.",
      },
    ],
    terms: [
      { term: "Frame", definition: "The stretch of rows inside the window relative to the current row — UNBOUNDED PRECEDING through CURRENT ROW to UNBOUNDED FOLLOWING. With ORDER BY inside OVER, aggregates default to 'partition start through the current row'." },
      { term: "Offset functions", definition: "lag(x, n) and lead(x, n): read a column's value n rows behind or ahead in the window's order (n defaults to 1). No neighbor means NULL." },
      { term: "first_value / last_value", definition: "The values at the window's edges. last_value needs an explicit full frame, or it only sees up to the current row." },
      { term: "ntile(n)", definition: "Splits the partition's ordered rows into n bands as equal in size as possible — ntile(4) is quartiles." },
      { term: "Running total", definition: "sum with ORDER BY inside OVER: the frame grows row by row, so each row's total spans the partition's start through that row." },
    ],
    mistakes: [
      {
        mistake: "Using last_value() without widening the frame",
        why: "With ORDER BY inside OVER, the default frame runs from the partition's start to the CURRENT ROW — so the last value the function can see is the row itself.",
        fix: "Name the full frame: last_value(x) OVER (ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING).",
      },
      {
        mistake: "Treating lag()'s NULL on the first row as a bug and patching it with 0",
        why: "The first row of every partition genuinely has no previous row — and coalescing to 0 invents history: a first salary would report itself as one giant raise.",
        fix: "Keep the NULL and let it mean 'no previous row', filter with WHERE prev IS NOT NULL, or coalesce only for display labels.",
      },
      {
        mistake: "Writing sum(x) OVER (PARTITION BY p) and expecting a running total",
        why: "Without ORDER BY inside the OVER, the frame is the whole partition at once — every row gets the grand total of its group.",
        fix: "Add the ORDER BY that gives the frame direction: sum(x) OVER (PARTITION BY p ORDER BY t).",
      },
    ],
    takeaways: [
      "lag() and lead() read the neighboring row — NULL on a partition's first (respectively last) row, because there is no neighbor.",
      "last_value() sees only up to the current row by default — widen the frame to UNBOUNDED FOLLOWING to find the true end.",
      "ntile(n) cuts the ordered rows into n equal bands — quartiles, deciles, percentiles without a single CASE.",
      "ORDER BY inside OVER turns an aggregate into a running one: the frame grows row by row.",
      "The running total rebuilt account 22's balance exactly — window functions are how ledgers get audited.",
    ],
    quiz: [
      {
        id: "i-03-q1",
        prompt: "The FIRST transaction in an account's ledger: what does lag(balance_after) OVER (ORDER BY occurred_at) return on that row?",
        options: [
          { text: "NULL — there is no previous row to read", correct: true, feedback: "Correct — lag reads a neighbor, and the first row has none. NULL, not 0." },
          { text: "0 — the balance before the account existed", correct: false, feedback: "lag never invents values: no neighbor means NULL, and 0 would be a fake balance." },
          { text: "The account's opening balance", correct: false, feedback: "It cannot know that — lag only reads rows inside the window, and none came before." },
          { text: "An error: lag() needs a preceding row", correct: false, feedback: "No error — a first-row NULL is normal, expected lag() behavior." },
        ],
        explanation: "Expect NULL at partition edges: lag's first row and lead's last row have no neighbor to reach.",
      },
      {
        id: "i-03-q2",
        prompt: "Why does last_value(amount) OVER (ORDER BY effective) echo each row's own amount instead of the final salary?",
        options: [
          { text: "The default frame ends at the current row, so each row is its own last", correct: true, feedback: "Correct — ORDER BY turns on the growing frame: partition start through CURRENT ROW, so the 'last' visible value is the row itself." },
          { text: "last_value always returns the current row's value", correct: false, feedback: "Only under the default frame — give it the full frame and it returns the partition's final value." },
          { text: "The window forgot the ORDER BY and is unordered", correct: false, feedback: "The order is fine — it is the frame's right edge that stops at the current row." },
          { text: "amount must be sorted DESC for last_value to work", correct: false, feedback: "Sort direction changes which value is last, not whether the function can see it." },
        ],
        explanation: "Fix: ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING stretches the frame across the whole partition, and last_value finds the true end.",
      },
      {
        id: "i-03-q3",
        prompt: "sum(amount) OVER (ORDER BY occurred_at) versus sum(amount) OVER () — what is the difference?",
        options: [
          { text: "The first is a running total that grows row by row; the second stamps the grand total on every row", correct: true, feedback: "Correct — ORDER BY slides the frame's right edge along; without it, the window is the whole set at once." },
          { text: "They are the same thing spelled differently", correct: false, feedback: "Run them side by side: one column accumulates, the other repeats a single number." },
          { text: "The first sorts the output; the second leaves it unsorted", correct: false, feedback: "Neither touches the output order — only a final ORDER BY does that." },
          { text: "The first is per account; the second is per customer", correct: false, feedback: "Grouping comes from PARTITION BY — this pair differs by frame growth, not by grouping." },
        ],
        explanation: "ORDER BY inside OVER is the running-total switch: the frame starts at the partition's first row and grows to include the current one.",
      },
    ],
  },
];
