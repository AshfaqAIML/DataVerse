SELECT c.customer_id, c.first_name, c.last_name,
       o.order_id, o.total
FROM customers c
JOIN LATERAL (
  SELECT order_id, total
  FROM orders
  WHERE customer_id = c.customer_id
  ORDER BY total DESC
  LIMIT 1
) o ON true
ORDER BY o.total DESC, c.customer_id
LIMIT 5;
