/** Prototype: Part D lessons d-01 (UPDATE) and d-02 (DELETE) on ecommerce. */
import { runLesson } from "./lib";

const d01 = [
  {
    label: "d-01 b1: starting point (4 accessory products)",
    code: `SELECT product_id, name, brand, price, stock
FROM products
WHERE product_id IN (22, 25, 26, 27)
ORDER BY product_id;`,
  },
  {
    label: "d-01 b2: single-column UPDATE + RETURNING",
    code: `UPDATE products
SET price = 34.99
WHERE product_id = 26
RETURNING product_id, name, price;`,
  },
  {
    label: "d-01 b3: multi-column UPDATE + RETURNING",
    code: `UPDATE products
SET price = round(price * 0.95, 2),
    stock = stock + 25
WHERE product_id = 22
RETURNING product_id, name, price, stock;`,
  },
  {
    label: "d-01 b4: UPDATE several rows via brand",
    code: `UPDATE products
SET price = round(price * 0.95, 2)
WHERE brand = 'Nestara'
RETURNING product_id, name, price;`,
  },
  {
    label: "d-01 b5: verify final state",
    code: `SELECT product_id, name, price
FROM products
WHERE product_id IN (22, 25, 26, 27)
ORDER BY product_id;`,
  },
  {
    label: "d-01 b6: the horror (no WHERE) on a scratch copy",
    code: `CREATE TABLE price_fix AS
SELECT product_id, name, price
FROM products
WHERE product_id IN (22, 25, 26, 27);

UPDATE price_fix SET price = 9.99
RETURNING product_id, name, price;`,
  },
  {
    label: "d-01 lab starter check (SELECT before you change)",
    code: `SELECT product_id, name, price, stock
FROM products
WHERE product_id = 27;`,
  },
];

const d02 = [
  {
    label: "d-02 b1: SELECT with the WHERE first (cancelled orders)",
    code: `SELECT order_id, customer_id, status, total
FROM orders
WHERE status = 'cancelled'
ORDER BY order_id;`,
  },
  {
    label: "d-02 b2: DELETE + RETURNING (cancelled orders)",
    code: `DELETE FROM orders
WHERE status = 'cancelled'
RETURNING order_id, total;`,
  },
  {
    label: "d-02 b3: verify the count after delete",
    code: `SELECT count(*) AS orders_left FROM orders;`,
  },
  {
    label: "d-02 b4: the cascade wiped their line items too",
    code: `SELECT count(*) AS items_left
FROM order_items
WHERE order_id IN (4, 24, 42);`,
  },
  {
    label: "d-02 b5: DELETE without WHERE on a scratch table",
    code: `CREATE TABLE abandoned_carts (
  cart_id     INT,
  customer_id INT,
  total       NUMERIC(10,2)
);

INSERT INTO abandoned_carts (cart_id, customer_id, total) VALUES
  (1, 12, 149.00),
  (2, 17,  29.00),
  (3, 20,  59.00);

DELETE FROM abandoned_carts
RETURNING cart_id, total;`,
  },
  {
    label: "d-02 b6: TRUNCATE the scratch table",
    code: `INSERT INTO abandoned_carts (cart_id, customer_id, total) VALUES
  (4, 3, 89.00);

TRUNCATE abandoned_carts;

SELECT count(*) AS carts_after_truncate FROM abandoned_carts;`,
  },
  {
    label: "d-02 lab starter check",
    code: `DROP TABLE IF EXISTS cart_cleanup;
CREATE TABLE cart_cleanup AS
SELECT order_id, customer_id, total
FROM orders
WHERE status = 'pending';

SELECT * FROM cart_cleanup ORDER BY order_id;`,
  },
];

await runLesson("ecommerce", [...d01]);
console.log("\n################ PART d-02 ################");
await runLesson("ecommerce", [...d02]);
