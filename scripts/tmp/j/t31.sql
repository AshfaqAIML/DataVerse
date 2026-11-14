MERGE INTO prices p
USING price_updates u
  ON p.product_id = u.product_id
WHEN MATCHED THEN
  UPDATE SET price = u.price, updated = DATE '2026-11-14'
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated)
  VALUES (u.product_id, u.price, DATE '2026-11-14');
SELECT p.product_id, p.price, p.updated
FROM prices p
ORDER BY p.product_id;
