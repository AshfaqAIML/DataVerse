INSERT INTO prices (product_id, price, updated)
VALUES (3, 799.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated;
SELECT product_id, price, updated FROM prices ORDER BY product_id;
