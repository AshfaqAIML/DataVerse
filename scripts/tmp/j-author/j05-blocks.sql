-- j-05 upsert/merge blocks, verifier-style pre-flight (scratch)
-- ==== BLOCK: build prices ====
CREATE TABLE prices (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0),
  updated    DATE NOT NULL
);
INSERT INTO prices (product_id, price, updated) VALUES
  (1, 1299.00, DATE '2026-01-10'),
  (2, 2199.00, DATE '2026-01-10'),
  (3,  899.00, DATE '2026-01-10');
SELECT product_id, price FROM prices ORDER BY product_id;

-- ==== BLOCK: do nothing ====
INSERT INTO prices (product_id, price, updated)
VALUES (1, 1199.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING;
SELECT product_id, price FROM prices ORDER BY product_id;

-- ==== BLOCK: do update ====
INSERT INTO prices (product_id, price, updated)
VALUES (1, 1199.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated;
SELECT product_id, price, updated FROM prices ORDER BY product_id;

-- ==== BLOCK: returning receipt (update) ====
INSERT INTO prices (product_id, price, updated)
VALUES (2, 2099.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated
RETURNING product_id, price;

-- ==== BLOCK: returning receipt (nothing) ====
INSERT INTO prices (product_id, price, updated)
VALUES (2, 2099.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING
RETURNING product_id, price;

-- ==== BLOCK: bad conflict target [ERROR] ====
CREATE TABLE stock_notes (note_id INT PRIMARY KEY, sku TEXT, qty INT);
INSERT INTO stock_notes VALUES (1, 'A-1', 10), (2, 'B-2', 20);
INSERT INTO stock_notes (note_id, sku, qty) VALUES (3, 'A-1', 30)
ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty;

-- ==== BLOCK: build feed + merge ====
CREATE TABLE price_updates (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0)
);
INSERT INTO price_updates (product_id, price) VALUES
  (1, 1099.00),
  (3,  849.00),
  (4,  399.00);
MERGE INTO prices AS t
USING price_updates AS s
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET price = s.price, updated = DATE '2026-11-14'
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated)
  VALUES (s.product_id, s.price, DATE '2026-11-14');
SELECT product_id, price, updated FROM prices ORDER BY product_id;

-- ==== BLOCK: merge full sync with BY SOURCE delete ====
MERGE INTO prices AS t
USING price_updates AS s
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET price = s.price
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated)
  VALUES (s.product_id, s.price, DATE '2026-11-14')
WHEN NOT MATCHED BY SOURCE THEN
  DELETE;
SELECT product_id, price FROM prices ORDER BY product_id;
