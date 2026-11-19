/**
 * sql-lab-node — run SQL challenge solutions through the REAL PGlite engine
 * against the same ecommerce dataset the browser lab loads, capturing
 * authoritative expected result tables for the lab challenge data.
 *
 *   bun scripts/sql-lab-node.ts
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, writeFileSync } from "node:fs";

const SETUP = readFileSync("public/sql-lab/datasets/ecommerce.sql", "utf8");

type Cell = string | null;
export interface ChallengeSpec {
  id: string;
  title: string;
  prompt: string;
  solution: string;
  starter: string;
  hint: string;
}

const CHALLENGES: ChallengeSpec[] = [
  {
    id: "sql-first-look",
    title: "First look at the catalog",
    prompt:
      "List every product's `name` and `price` from the `products` table, cheapest first. Return exactly `name` and `price` (in that order).",
    solution: "SELECT name, price FROM products ORDER BY price ASC;",
    starter: "-- Which products are on sale, and for how much?\nSELECT ",
    hint: "ORDER BY price ASC — ASC is the default, but writing it makes intent clear.",
  },
  {
    id: "sql-filter-sort",
    title: "Affordable audio, alphabetically",
    prompt:
      "Show `name`, `price` and `stock` of products in the `products` table that cost strictly less than 80.00, ordered by name ascending.",
    solution: "SELECT name, price, stock FROM products WHERE price < 80.00 ORDER BY name;",
    starter: "-- Filter with WHERE, order with ORDER BY\nSELECT ",
    hint: "WHERE price < 80.00 comes before ORDER BY name.",
  },
  {
    id: "sql-category-agg",
    title: "Products and average price by category",
    prompt:
      "Join `products` to `categories` and report each category's `name` (call the column `category`) with the number of products (call it `product_count`) and the average price rounded to 2 decimals (call it `avg_price`). Order by product_count descending, then category name.",
    solution:
      "SELECT c.name AS category, COUNT(*) AS product_count, ROUND(AVG(p.price), 2) AS avg_price\nFROM products p\nJOIN categories c ON c.category_id = p.category_id\nGROUP BY c.name\nORDER BY product_count DESC, category;",
    starter: "-- JOIN, GROUP BY, aggregate\nSELECT ",
    hint: "JOIN categories c ON c.category_id = p.category_id, then GROUP BY c.name.",
  },
  {
    id: "sql-big-spenders",
    title: "Customers who spent the most",
    prompt:
      "From `orders`, find customers whose total spend across all their orders exceeds 500. Return `customer_id` and the sum as `total_spent`, highest first. Only count orders that were NOT cancelled.",
    solution:
      "SELECT customer_id, SUM(total) AS total_spent\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY customer_id\nHAVING SUM(total) > 500\nORDER BY total_spent DESC;",
    starter: "-- WHERE filters rows; HAVING filters groups\nSELECT ",
    hint: "WHERE status <> 'cancelled' first, then GROUP BY customer_id, then HAVING SUM(total) > 500.",
  },
  {
    id: "sql-monthly-revenue",
    title: "Revenue by month",
    prompt:
      "For every month present in `orders`, show the month (as `month`, formatted YYYY-MM) and the revenue (sum of `total` as `revenue`) from non-cancelled orders. Order chronologically.",
    solution:
      "SELECT to_char(order_date, 'YYYY-MM') AS month, SUM(total) AS revenue\nFROM orders\nWHERE status <> 'cancelled'\nGROUP BY 1\nORDER BY 1;",
    starter: "-- to_char(order_date, 'YYYY-MM') groups rows into months\nSELECT ",
    hint: "GROUP BY to_char(order_date, 'YYYY-MM') — or GROUP BY 1 as a shorthand.",
  },
  {
    id: "sql-null-phone",
    title: "Who to call (and who not to)",
    prompt:
      "Count the customers whose `phone` is NULL versus those with a phone, in one row: two columns, `with_phone` and `without_phone`.",
    solution:
      "SELECT\n  COUNT(phone) AS with_phone,\n  COUNT(*) - COUNT(phone) AS without_phone\nFROM customers;",
    starter: "-- COUNT(column) skips NULLs; COUNT(*) does not\nSELECT ",
    hint: "COUNT(phone) counts non-null phones only.",
  },
];

async function main() {
  const db = new PGlite();
  await db.exec(SETUP);

  const out: Record<string, { columns: string[]; rows: Cell[][]; rowCount: number }> = {};
  for (const c of CHALLENGES) {
    const result = await db.query<Cell[]>(c.solution);
    const columns = result.fields.map((f: { name: string }) => f.name);
    const rows = result.rows.map((r: Record<string, Cell>) => columns.map((col) => r[col] as Cell));
    out[c.id] = { columns, rows, rowCount: rows.length };
    console.log(`${c.id}: ${rows.length} rows, cols=[${columns.join(", ")}]`);
  }

  writeFileSync("scripts/sql-challenges.out.json", JSON.stringify(out, null, 2));
  writeFileSync(
    "scripts/sql-challenges.json",
    JSON.stringify({ challenges: CHALLENGES, expected: out }, null, 2)
  );
  console.log("wrote scripts/sql-challenges.json");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
