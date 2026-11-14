INSERT INTO prices (product_id, price, updated)
VALUES (3, 749.00, DATE '2026-11-20')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated
RETURNING product_id, price, updated;
