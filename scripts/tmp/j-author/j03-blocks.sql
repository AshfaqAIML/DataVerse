-- j-03 normalization blocks, verifier-style pre-flight (scratch)
-- ==== BLOCK: flat orders ====
CREATE TABLE flat_orders (
  order_id      INT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  city          TEXT NOT NULL,
  product_names TEXT NOT NULL,
  quantities    TEXT NOT NULL,
  line_totals   TEXT NOT NULL,
  order_total   NUMERIC(10,2) NOT NULL
);
INSERT INTO flat_orders VALUES
  (101, 'Amelia Watson', 'Portland', 'AeroBook 14 Laptop, ChargeHub 100W GaN', '1, 1', '1299.00, 59.00', 1358.00),
  (102, 'Marcus Chen',   'Seattle',  'SoundCore ANC Headphones, SoundCore Lite Earbuds', '1, 1', '249.00, 129.00', 378.00),
  (103, 'Priya Sharma',  'Austin',   'SoundCore ANC Headphones', '1', '249.00', 249.00),
  (104, 'Amelia Watson', 'Portland', 'TabSlate 11 Tablet, ProPad Elite Controller', '1, 1', '649.00, 69.00', 718.00);
SELECT * FROM flat_orders ORDER BY order_id;

-- ==== BLOCK: 1nf split ====
CREATE TABLE orders_1nf (
  order_id     INT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  city         TEXT NOT NULL,
  order_total  NUMERIC(10,2) NOT NULL
);
CREATE TABLE items_1nf (
  order_id    INT NOT NULL,
  product_name TEXT NOT NULL,
  quantity    INT NOT NULL,
  line_total  NUMERIC(10,2) NOT NULL
);
INSERT INTO orders_1nf VALUES
  (101, 'Amelia Watson', 'Portland', 1358.00),
  (102, 'Marcus Chen',   'Seattle',  378.00),
  (103, 'Priya Sharma',  'Austin',   249.00),
  (104, 'Amelia Watson', 'Portland', 718.00);
INSERT INTO items_1nf VALUES
  (101, 'AeroBook 14 Laptop', 1, 1299.00),
  (101, 'ChargeHub 100W GaN', 1, 59.00),
  (102, 'SoundCore ANC Headphones', 1, 249.00),
  (102, 'SoundCore Lite Earbuds', 1, 129.00),
  (103, 'SoundCore ANC Headphones', 1, 249.00),
  (104, 'TabSlate 11 Tablet', 1, 649.00),
  (104, 'ProPad Elite Controller', 1, 69.00);
SELECT * FROM items_1nf ORDER BY order_id, product_name;

-- ==== BLOCK: the impossible question ====
SELECT product_name, sum(quantity) AS sold
FROM items_1nf
GROUP BY product_name
ORDER BY sold DESC, product_name;

-- ==== BLOCK: update anomaly ====
CREATE TABLE order_lines (
  order_id     INT NOT NULL,
  product_id   INT NOT NULL,
  product_name TEXT NOT NULL,
  quantity     INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_lines VALUES
  (101, 1,  'AeroBook 14 Laptop', 1),
  (102, 6,  'SoundCore ANC Headphones', 1),
  (103, 6,  'SoundCore ANC Headphones', 1),
  (104, 20, 'TabSlate 11 Tablet', 1);
UPDATE order_lines SET product_name = 'SoundCore ANC Headphones (2026)'
WHERE order_id = 102 AND product_id = 6;
SELECT product_id, product_name FROM order_lines WHERE product_id = 6 ORDER BY order_id;

-- ==== BLOCK: 2nf fix ====
CREATE TABLE catalog_products (
  product_id INT PRIMARY KEY,
  name       TEXT NOT NULL
);
INSERT INTO catalog_products VALUES
  (1, 'AeroBook 14 Laptop'),
  (6, 'SoundCore ANC Headphones'),
  (20, 'TabSlate 11 Tablet');
CREATE TABLE order_items_norm (
  order_id   INT NOT NULL,
  product_id INT NOT NULL,
  quantity   INT NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
INSERT INTO order_items_norm VALUES
  (101, 1, 1), (102, 6, 1), (103, 6, 1), (104, 20, 1);
UPDATE catalog_products SET name = 'SoundCore ANC Headphones (2026)' WHERE product_id = 6;
SELECT oi.order_id, cp.name, oi.quantity
FROM order_items_norm oi
JOIN catalog_products cp ON cp.product_id = oi.product_id
ORDER BY oi.order_id;

-- ==== BLOCK: 3nf the transitive dependency ====
CREATE TABLE customers_denorm (
  customer_id INT PRIMARY KEY,
  name        TEXT NOT NULL,
  zip         TEXT NOT NULL,
  city        TEXT NOT NULL
);
INSERT INTO customers_denorm VALUES
  (1, 'Amelia Watson',   '97205', 'Portland'),
  (2, 'Marcus Chen',     '98101', 'Seattle'),
  (3, 'Priya Sharma',    '78701', 'Austin'),
  (4, 'Hannah Kowalski', '97205', 'Portland');
SELECT * FROM customers_denorm ORDER BY customer_id;

-- ==== BLOCK: 3nf fix ====
CREATE TABLE zips (
  zip  TEXT PRIMARY KEY,
  city TEXT NOT NULL
);
INSERT INTO zips VALUES
  ('97205', 'Portland'),
  ('98101', 'Seattle'),
  ('78701', 'Austin');
CREATE TABLE customers_norm (
  customer_id INT PRIMARY KEY,
  name        TEXT NOT NULL,
  zip         TEXT NOT NULL REFERENCES zips(zip)
);
INSERT INTO customers_norm VALUES
  (1, 'Amelia Watson',   '97205'),
  (2, 'Marcus Chen',     '98101'),
  (3, 'Priya Sharma',    '78701'),
  (4, 'Hannah Kowalski', '97205');
SELECT c.customer_id, c.name, c.zip, z.city
FROM customers_norm c
JOIN zips z ON z.zip = c.zip
ORDER BY c.customer_id;

-- ==== BLOCK: lab starter check (runs after lesson) ====
DROP TABLE IF EXISTS note_orders CASCADE;
CREATE TABLE note_orders (
  order_id   INT PRIMARY KEY,
  customer   TEXT NOT NULL,
  city       TEXT NOT NULL,
  product    TEXT NOT NULL,
  quantity   INT NOT NULL
);
INSERT INTO note_orders VALUES
  (201, 'Grace Kim', 'Seattle', 'HomeEye Indoor Camera', 1),
  (202, 'Grace Kim', 'Seattle', 'SmartPlug 4-Pack', 2),
  (203, 'Owen Davis', 'Portland', 'HomeEye Indoor Camera', 1);
SELECT customer, product, quantity FROM note_orders ORDER BY order_id;
