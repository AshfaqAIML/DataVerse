  exercises: [
    {
      id: "h-b1",
      tier: "beginner",
      mode: "sql",
      title: "Shipping labels",
      prompt: "ShopSphere's label printer wants city names in title case and state codes in capitals. Produce the first eight shipping labels: customer (first name and last name joined with a single space) and ship_to, built as initcap(city) || ', ' || upper(state) — so Austin, TX becomes 'Austin, TX' and Dublin, CA stays readable. Order by customer_id and take the first eight rows. Expected columns: customer, ship_to.",
      dataset: "ecommerce",
      sampleTables: ["customers"],
      hint: "Two casing functions and one concatenation — the cities are stored in mixed case already, so initcap mostly polishes them.",
      starter: `SELECT c.first_name || ' ' || c.last_name AS customer,
       -- ship_to: initcap(city), comma, upper(state)
FROM customers c
ORDER BY c.customer_id
LIMIT 8;
`,
      solution: `SELECT c.first_name || ' ' || c.last_name AS customer,
       initcap(c.city) || ', ' || upper(c.state) AS ship_to
FROM customers c
ORDER BY c.customer_id
LIMIT 8;`,
      ordered: true,
      expected: { columns: ["customer", "ship_to"], rows: [
        ["Amelia Watson", "Portland, OR"],
        ["Marcus Chen", "Seattle, WA"],
        ["Priya Sharma", "Austin, TX"],
        ["Diego Alvarez", "Miami, FL"],
        ["Hannah Kowalski", "Chicago, IL"],
        ["Tom Fletcher", "Denver, CO"],
        ["Sofia Rossi", "Boston, MA"],
        ["Liam O'Brien", "Dublin, CA"],
      ] },
      explanation:
        "The customer label is the same || join you built in h-01 (first name, one space, last name). ship_to stacks two casing functions: initcap capitalizes each word of the city, upper shouts the two-letter state code, and the comma with its space is a literal between them. Eight labels from Amelia Watson in 'Portland, OR' to Liam O'Brien in 'Dublin, CA' — every piece of the label is computed, none of it stored.",
      concepts: ["initcap", "upper", "concatenation", "labels"],
    },
    {
      id: "h-b2",
      tier: "beginner",
      mode: "sql",
      title: "Split the emails",
      prompt: "HeliosWorks is migrating email providers and needs a username-and-domain inventory. For every CURRENT employee (terminated IS NULL), return employee (first name and last name joined with one space), username (the part of the email before the @) and domain (the part after it), using split_part twice on the email column. Order by employee_id and take the first eight rows. Expected columns: employee, username, domain.",
      dataset: "hr",
      sampleTables: ["employees"],
      hint: "split_part(email, '@', 1) is the username, split_part(email, '@', 2) is the domain — fields count from 1.",
      starter: `SELECT e.first_name || ' ' || e.last_name AS employee,
       -- username: split_part(email, '@', 1)
       -- domain: split_part(email, '@', 2)
FROM employees e
WHERE e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 8;
`,
      solution: `SELECT e.first_name || ' ' || e.last_name AS employee,
       split_part(e.email, '@', 1) AS username,
       split_part(e.email, '@', 2) AS domain
FROM employees e
WHERE e.terminated IS NULL
ORDER BY e.employee_id
LIMIT 8;`,
      ordered: true,
      expected: { columns: ["employee", "username", "domain"], rows: [
        ["Amara Osei", "amara.osei", "heliosworks.example"],
        ["Daniel Kramer", "daniel.kramer", "heliosworks.example"],
        ["Sofia Mancini", "sofia.mancini", "heliosworks.example"],
        ["Priya Nair", "priya.nair", "heliosworks.example"],
        ["Gerald Weiss", "gerald.weiss", "heliosworks.example"],
        ["Lena Hoffman", "lena.hoffman", "heliosworks.example"],
        ["Marcus Tran", "marcus.tran", "heliosworks.example"],
        ["Elena Petrova", "elena.petrova", "heliosworks.example"],
      ] },
      explanation:
