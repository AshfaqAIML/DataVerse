DROP TABLE IF EXISTS prices CASCADE;
DROP TABLE IF EXISTS price_updates CASCADE;
CREATE TABLE prices (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0),
  updated    DATE NOT NULL
);
INSERT INTO prices (product_id, price, updated) VALUES
  (1, 1299.00, DATE '2026-01-10'),
  (2, 2199.00, DATE '2026-01-10'),
  (3,  899.00, DATE '2026-01-10');
CREATE TABLE price_updates (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0)
);
INSERT INTO price_updates (product_id, price) VALUES
  (1, 1199.00),
  (3,  849.00),
  (4,  399.00);
SELECT * FROM prices ORDER BY product_id;
