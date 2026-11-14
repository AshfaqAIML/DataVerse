  project: {
    title: "The Year-End Customer Statement",
    brief:
      "Meridian Trust's relationship managers want a year-end statement header for every customer: a readable name, a privacy-safe email, how long the customer has banked with Meridian in whole years (as of the course's pinned 'today' DATE '2026-11-14'), their total account balance as formatted money, and a 'Customer since' line — with the whole result sorted by a TYPED column, never by the formatted text. The build combines Part H's entire toolkit: text functions to build and mask labels, date arithmetic for tenure, to_char for money and dates, and casts to glue numbers into strings. When you are done you will have the one-page pattern every customer-facing report reuses.",
    requirements: [
      "One row per customer — all 20 customers appear, including the prospects with no accounts (LEFT JOIN)",
      "customer: first and last name joined with a single space",
      "masked_email: the first two characters, five asterisks, then everything from the @ onward (left, a literal, substring from position)",
      "years_with_bank: whole years between since and DATE '2026-11-14' (extract the year from age(), or divide the day count by 365.25 and round)",
      "total_balance: the sum of the customer's account balances, displayed through to_char as money like '$41,250.00' (customers with no accounts show '$0.00' — think coalesce)",
      "since_line: the literal 'Customer since ' followed by the since month and year via to_char(since, 'Mon YYYY')",
      "ORDER BY on a typed column (years_with_bank or the unformatted balance) — never on the formatted money text",
    ],
    steps: [
      "Start from customers alone: customer and since, ordered by since — run it and read the rows before adding anything.",
      "Add masked_email with left(email, 2), the '*****' literal, and substring(email FROM position('@' IN email)).",
      "Add years_with_bank with age(DATE '2026-11-14', since) wrapped in extract(YEAR FROM it) — sanity-check Reginald Ashton, a customer since 2007.",
      "LEFT JOIN accounts and GROUP BY the customer to sum balances — the fan-out discipline from Part G still applies at the customer grain.",
      "Wrap the sum in coalesce(total, 0) so the no-account prospects keep a '$0.00' line, then format it with to_char and build since_line.",
      "Sort by the typed years (or the raw balance) descending and read the top of the list as a relationship manager would.",
      "Re-read every column: is anything formatted that should stay typed? Is anything typed that a statement reader would want shaped?",
    ],
    starter: `-- The Year-End Customer Statement (Part H mini project)
-- Database: banking (Meridian Trust)   "Today": DATE '2026-11-14'

SELECT cu.first_name || ' ' || cu.last_name AS customer,
       -- TODO masked_email: left(email, 2) + '*****' + substring from the @
       -- TODO years_with_bank: whole years from age(DATE '2026-11-14', since)
       -- TODO total_balance: sum of the customer's account balances as to_char
       --      money (coalesce to 0 so prospects keep their '$0.00' line)
       -- TODO since_line: 'Customer since ' + to_char(since, 'Mon YYYY')
       cu.since
FROM customers cu
-- LEFT JOIN accounts a ON a.customer_id = cu.customer_id (prospects stay)
-- GROUP BY the customer (one row per customer despite the account fan-out)
-- ORDER BY <a TYPED column, not the formatted money>
`,
    concepts: ["text functions", "masking", "date arithmetic", "to_char", "typed sorting"],
    extension:
      "Add an activity line to the statement: the customer's transactions per month of 2026, bucketed with date_trunc and labeled with to_char(transacted, 'Mon YYYY'), with a count and a sum per month — then a CASE flag marking each customer's busiest month. Finish by masking the account numbers exactly the way you masked the emails, and check that no ORDER BY anywhere touches formatted text.",
  },
};
