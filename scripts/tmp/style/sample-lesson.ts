export const SQL_PART_H: Part = {
  letter: "H",
  title: "Functions for Text, Numbers & Dates",
  tagline: "Clean, slice, match, format and compute with built-in functions.",
  description:
    "Columns rarely arrive shaped the way the report needs them: names shout in capitals, emails hide a username and a domain inside one string, dates arrive as text, and the database answers 10939.50 where a human wants '$10,939.50'. Part H is the built-in function toolkit: clean and build text with upper, initcap, trim, concat_ws, split_part, replace, lpad and LIKE patterns; master the date/time type system — date, timestamp, timestamptz, interval — with extract and age; do arithmetic with intervals, day counts and date_trunc buckets; and format anything for humans with to_char, while casting safely and never letting a formatted string anywhere near your ORDER BY.",
  stub: false,
  lessons: [
    {
      slug: "h-01",
      title: "Working with text I",
      minutes: 13,
      summary: "upper, lower and initcap for casing, length to measure, the trim family to strip the ends, and — the heart of it — gluing columns into labels with ||, concat and concat_ws when NULL is watching.",
      kind: "coding",
      dataset: "ecommerce",
      objectives: [
        "Change letter case with upper, lower and initcap — and know when each is safe",
        "Measure text with length and strip stray whitespace with trim, ltrim, rtrim and btrim",
        "Glue strings together with ||, concat and concat_ws — and predict what NULL does to each",
        "Build readable labels (order banners, shipping lines) from raw columns",
      ],
      why: "Databases store text the way it was typed: product names in CamelCase from one supplier, brand codes in lowercase from another, form fields padded with stray spaces. Reports need the opposite — clean, consistent, human-readable text. This lesson is your text cleaning kit: change case, measure with length, strip the ends with trim, and — most important — glue columns into labels with ||, concat and concat_ws, where a single NULL decides which of the three spellings survives. Master that one rule and your labels stop vanishing overnight.",
      blocks: [
        {
          kind: "text",
          text: "Text functions take text in and give text back — no tables touched, no rows harmed. The workhorses come in three families: **casing** (`upper`, `lower`, `initcap`), **measuring and cleaning** (`length`, `trim` and friends), and **gluing** (`||`, `concat`, `concat_ws`). ShopSphere's catalog shows all three problems at once:",
        },
        {
          kind: "sql",
          title: "Casing: upper, lower, initcap",
          code: `SELECT p.name,
       initcap(p.name) AS title_case,
       upper(p.name) AS shouting,
       lower(p.brand) AS brand_lower
FROM products p
ORDER BY p.product_id
LIMIT 5;`,
          result: { columns: ["name", "title_case", "shouting", "brand_lower"], rows: [
        ["AeroBook 14 Laptop", "Aerobook 14 Laptop", "AEROBOOK 14 LAPTOP", "aeronix"],
        ["AeroBook 16 Pro Laptop", "Aerobook 16 Pro Laptop", "AEROBOOK 16 PRO LAPTOP", "aeronix"],
        ["WorkMate 15 Business", "Workmate 15 Business", "WORKMATE 15 BUSINESS", "clearlane"],
        ["StudioBook X Creator", "Studiobook X Creator", "STUDIOBOOK X CREATOR", "vantura"],
        ["BudgetBook 11 Everyday", "Budgetbook 11 Everyday", "BUDGETBOOK 11 EVERYDAY", "clearlane"],
      ] },
          explain: [
            "initcap uppercases the first letter of every word and LOWERCASES everything else — watch AeroBook become Aerobook. The internal capital B is gone: initcap is for messy text, and destructive on names that already carry meaning in their capitals.",
            "upper and lower move the whole string in one direction and never invent new structure.",
            "brand_lower shows the other direction: normalizing data so that 'Aeronix' and 'aeronix' can be compared as equals.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Comparisons are case-sensitive",
          text: "In PostgreSQL, `'Amelia' = 'amelia'` is false — text comparison happens character by character, capitals and all. To match regardless of case, compare both sides through the same function: `lower(email) = lower('Amelia@Example.com')`, or use ILIKE (next lesson). Case functions are for matching and display; never re-case the stored data just to make a comparison work.",
        },
        { kind: "heading", text: "How long is that text?" },
        {
          kind: "sql",
          title: "length counts characters — and NULLs stay NULL",
          code: `SELECT r.review_id,
       r.title,
       r.body,
       length(r.title) AS title_chars,
       length(r.body) AS body_chars
FROM reviews r
WHERE r.review_id IN (1, 15, 24, 32)
ORDER BY r.review_id;`,
          result: { columns: ["review_id", "title", "body", "title_chars", "body_chars"], rows: [
        ["1", "Fantastic daily driver", "Six months in and the battery still lasts a full work day.", "22", "58"],
        ["15", "Great value tracker", "Battery lasts 10 days easily.", "19", "29"],
        ["24", "Cozy glow", null, "9", null],
        ["32", "Loyal customer", null, "14", null],
      ] },
          explain: [
            "Review 1's title is 22 characters long and its body 58 — length is how you find the lazy reviewers, the overly long addresses, the suspiciously short notes.",
            "Reviews 24 and 32 have no body at all (the column is NULL), and length(NULL) is NULL — not 0. This is your first sighting of the NULL-in, NULL-out rule: most functions refuse to guess what a missing value means, so they hand the NULL straight back.",
          ],
        },
        { kind: "heading", text: "Trimming the noise from the ends" },
        {
          kind: "sql",
          title: "trim, ltrim, rtrim, btrim — with brackets to see the spaces",
          code: `SELECT '[' || '  Trailhead Outdoors  ' || ']' AS raw,
       '[' || trim('  Trailhead Outdoors  ') || ']' AS trimmed,
       '[' || ltrim('  Trailhead Outdoors  ') || ']' AS left_trimmed,
       '[' || rtrim('  Trailhead Outdoors  ') || ']' AS right_trimmed,
       btrim('xxSKU-0042xx', 'x') AS btrim_custom;`,
          result: { columns: ["raw", "trimmed", "left_trimmed", "right_trimmed", "btrim_custom"], rows: [
        ["[  Trailhead Outdoors  ]", "[Trailhead Outdoors]", "[Trailhead Outdoors  ]", "[  Trailhead Outdoors]", "SKU-0042"],
      ] },
          explain: [
            "The brackets make whitespace visible: raw carries two spaces on each side, trimmed has none. Comparing '  Trailhead Outdoors  ' = 'Trailhead Outdoors' would fail — the spaces are real characters.",
            "ltrim and rtrim clean one end each; trim does both at once. All three strip spaces by default.",
            "btrim is the customizable version: btrim('xxSKU-0042xx', 'x') strips every leading and trailing x, leaving SKU-0042. Give it any set of characters and it cuts those from both ends — and only the ends, never the middle.",
          ],
        },
        { kind: "heading", text: "Gluing strings together" },
        {
          kind: "text",
          text: "Three ways to build a label from pieces: the `||` **operator** (`'Hello ' || name`), the `concat()` **function**, and `concat_ws()` — *concat with separator* — whose first argument is the glue and whose remaining arguments are the pieces. They agree on everything except NULL:",
        },
        {
          kind: "sql",
          title: "One NULL, three different fates",
          code: `SELECT c.customer_id,
       c.first_name || ' ' || c.last_name AS customer,
       c.phone,
       c.first_name || ' ' || c.last_name || ' — ' || c.phone AS with_operator,
       concat(c.first_name, ' ', c.last_name, ' — ', c.phone) AS with_function,
       concat_ws(' ', c.first_name, c.last_name, c.phone) AS with_ws
FROM customers c
ORDER BY c.customer_id
LIMIT 6;`,
          result: { columns: ["customer_id", "customer", "phone", "with_operator", "with_function", "with_ws"], rows: [
        ["1", "Amelia Watson", "+1-503-555-0142", "Amelia Watson — +1-503-555-0142", "Amelia Watson — +1-503-555-0142", "Amelia Watson +1-503-555-0142"],
        ["2", "Marcus Chen", "+1-206-555-0198", "Marcus Chen — +1-206-555-0198", "Marcus Chen — +1-206-555-0198", "Marcus Chen +1-206-555-0198"],
        ["3", "Priya Sharma", null, null, "Priya Sharma — ", "Priya Sharma"],
        ["4", "Diego Alvarez", "+1-305-555-0177", "Diego Alvarez — +1-305-555-0177", "Diego Alvarez — +1-305-555-0177", "Diego Alvarez +1-305-555-0177"],
        ["5", "Hannah Kowalski", "+1-312-555-0110", "Hannah Kowalski — +1-312-555-0110", "Hannah Kowalski — +1-312-555-0110", "Hannah Kowalski +1-312-555-0110"],
        ["6", "Tom Fletcher", "+1-720-555-0166", "Tom Fletcher — +1-720-555-0166", "Tom Fletcher — +1-720-555-0166", "Tom Fletcher +1-720-555-0166"],
      ] },
          explain: [
            "The first two customers have phones, so all three spellings agree: 'Amelia Watson — +1-503-555-0142'.",
            "Priya Sharma (customer 3) opted out of giving a phone — the column is NULL. With ||, the ENTIRE label becomes NULL: one missing piece erases the whole string. That is with_operator going blank on her row.",
            "concat() treats NULL as an empty string: with_function keeps the name but leaves a dangling ' — ' separator at the end. Half a fix.",
            "concat_ws() skips NULLs entirely and only places its separator between pieces that exist: Priya's with_ws is simply 'Priya Sharma'. This is why concat_ws is the label builder you reach for first.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "One NULL poisons a whole || chain",
          text: "`a || b || c` returns NULL if ANY of a, b, c is NULL — not the parts that survived. For labels built from nullable columns, use concat_ws (it skips the NULLs), or replace the missing pieces deliberately with `coalesce(phone, 'no phone')` so the label always exists.",
        },
        {
          kind: "sql",
          title: "Building a label that ships",
          code: `SELECT o.order_id,
       'Order #' || o.order_id || ' — ' || upper(o.status) AS label,
       o.status
FROM orders o
WHERE o.status IN ('pending', 'paid', 'shipped')
ORDER BY o.order_id
LIMIT 6;`,
          result: { columns: ["order_id", "label", "status"], rows: [
        ["36", "Order #36 — SHIPPED", "shipped"],
        ["37", "Order #37 — SHIPPED", "shipped"],
        ["38", "Order #38 — PAID", "paid"],
        ["47", "Order #47 — SHIPPED", "shipped"],
        ["48", "Order #48 — PAID", "paid"],
        ["49", "Order #49 — PENDING", "pending"],
      ] },
          explain: [
            "The label is built entirely in SQL: a literal prefix, the order number, a separator, and the status shouted in capitals — 'Order #36 — SHIPPED' is ready for a warehouse screen with no application code involved.",
            "Notice `'Order #' || o.order_id`: || politely converts the number to text for you. (Some databases refuse; PostgreSQL does not.)",
            "The pieces being glued are all NOT NULL here — order_id, the literals, and a status filtered to three known values — so || is safe. The moment a nullable piece joins in, switch to concat_ws.",
          ],
        },
        {
          kind: "lab",
          title: "Office badges for HeliosWorks",
          task: "On HeliosWorks: print badge lines for current staff (terminated IS NULL) — employee (first and last name joined with one space), badge_role (job title in capitals) and badge_dept (department name in title case, plus the word Department, as in 'Engineering Department'). Order by employee_id, first six rows. Expected columns: employee, badge_role, badge_dept.",
          code: `SELECT e.first_name || ' ' || e.last_name AS employee,
       upper(e.job_title) AS badge_role,
       initcap(d.name) || ' Department' AS badge_dept
FROM employees e
JOIN departments d ON d.dept_id = e.dept_id
WHERE e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 6;`,
          dataset: "hr",
          hint: "Two casing functions and one concatenation — then try breaking it on purpose: what happens to badge_dept if you use concat_ws(', ', d.name, 'Department') instead?",
        },
      ],
      terms: [
        { term: "Case functions", definition: "upper, lower and initcap — rewrite a string's letter casing; initcap lowercases everything that is not a word's first letter." },
        { term: "trim family", definition: "trim, ltrim, rtrim strip whitespace from both ends / the left / the right; btrim strips a chosen set of characters from both ends." },
        { term: "NULL propagation", definition: "Most functions hand NULL straight through: NULL in, NULL out — length(NULL) is NULL, and NULL || anything is NULL." },
        { term: "concat_ws", definition: "Concatenate with a separator, skipping NULL arguments and only placing the separator between pieces that exist." },
      ],
      mistakes: [
        {
          mistake: "Building labels with || when any piece can be NULL",
          why: "A single NULL operand makes the entire || expression NULL — the whole label vanishes from the report, silently.",
          fix: "Use concat_ws(sep, piece1, piece2) which skips NULLs, or wrap nullable pieces in coalesce(piece, 'fallback').",
        },
        {
          mistake: "Running initcap over names that already carry capitals",
          why: "initcap lowercases every letter that is not word-initial: AeroBook becomes Aerobook, McDonnell becomes Mcdonnell.",
          fix: "Apply initcap only to known-lowercase or chaotically-cased data; leave carefully mixed-case names alone.",
        },
        {
          mistake: "Comparing 'AMELIA' = 'amelia' and calling it a data bug",
          why: "Text comparison is exact and case-sensitive — the two strings differ, so they are simply not equal.",
          fix: "Normalize both sides with lower() (or upper()) before comparing, or match case-insensitively with ILIKE.",
        },
      ],
      takeaways: [
        "Case functions shape text for display and for case-insensitive matching — never re-case stored data to fix a comparison.",
        "length(NULL) is NULL, and trim only ever cuts the ends — the middle is untouchable.",
        "|| is destroyed by one NULL; concat() blanks it; concat_ws() skips it — pick your behavior on purpose.",
        "Numbers politely convert to text inside ||, but say it with ::text when the cast should be visible.",
      ],
      quiz: [
        {
          id: "h-01-q1",
          prompt: "c.first_name || ' ' || c.phone returns what when c.phone is NULL?",
          options: [
            { text: "NULL — one NULL operand makes the whole || expression NULL", correct: true, feedback: "Correct — || propagates NULL across the entire chain." },
            { text: "The first name followed by a space", correct: false, feedback: "That is closer to concat() behavior; || loses everything." },
            { text: "The first name with no trailing space", correct: false, feedback: "|| never trims or drops pieces — it returns NULL, full stop." },
            { text: "An error: NULL is not allowed in ||", correct: false, feedback: "It is allowed, and legal — it just poisons the result." },
          ],
          explanation: "|| is all-or-nothing: any NULL operand yields NULL. concat() substitutes an empty string; concat_ws() skips the NULL entirely.",
        },
        {
          id: "h-01-q2",
          prompt: "You want 'first middle last' with a possibly-NULL middle name, and no double spaces when it is missing. Which call?",
          options: [
            { text: "concat_ws(' ', first, middle, last)", correct: true, feedback: "Correct — the separator only appears between pieces that exist." },
            { text: "first || ' ' || middle || ' ' || last", correct: false, feedback: "A NULL middle erases the entire name — the h-01 trap." },
            { text: "concat(first, ' ', middle, ' ', last)", correct: false, feedback: "concat blanks the NULL but keeps both separators — 'First  Last' with two spaces." },
            { text: "initcap(first || middle || last)", correct: false, feedback: "Same NULL trap, plus initcap rewriting every capital you cared about." },
          ],
          explanation: "concat_ws places its separator only between non-NULL arguments — the label reads naturally in every case.",
        },
      ],
    },

    {
