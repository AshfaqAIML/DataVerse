INSERT INTO prices (product_id, price, updated)
VALUES (4, 449.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING;
SELECT product_id, price FROM prices ORDER BY product_id;
