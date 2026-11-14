SELECT DISTINCT customer_id FROM orders WHERE order_date >= TIMESTAMP '2025-01-01' AND order_date < TIMESTAMP '2026-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date < TIMESTAMP '2025-01-01'
ORDER BY customer_id;
