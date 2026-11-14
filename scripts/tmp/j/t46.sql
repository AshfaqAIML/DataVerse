INSERT INTO prices (product_id, price, updated)
VALUES (5, 499.00, DATE '2026-11-14')
ON CONFLICT (price) DO NOTHING;
