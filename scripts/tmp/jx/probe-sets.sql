-- ==== BLOCK: buyers of product 6
SELECT c.first_name, c.last_name
FROM customers c
JOIN orders o ON o.customer_id = c.customer_id
JOIN order_items oi ON oi.order_id = o.order_id
WHERE oi.product_id = 6 AND o.status <> 'cancelled'
ORDER BY c.customer_id;

-- ==== BLOCK: union buyers and reviewers
SELECT customer_id FROM orders o JOIN order_items oi ON oi.order_id = o.order_id
WHERE oi.product_id = 6 AND o.status <> 'cancelled'
UNION
SELECT customer_id FROM reviews WHERE product_id = 6
ORDER BY customer_id;

-- ==== BLOCK: intersect buyers and reviewers
SELECT customer_id FROM orders o JOIN order_items oi ON oi.order_id = o.order_id
WHERE oi.product_id = 6 AND o.status <> 'cancelled'
INTERSECT
SELECT customer_id FROM reviews WHERE product_id = 6
ORDER BY customer_id;

-- ==== BLOCK: except 2024 never returned
SELECT customer_id
FROM orders
WHERE order_date < TIMESTAMP '2025-01-01' AND status <> 'cancelled'
EXCEPT
SELECT customer_id
FROM orders
WHERE order_date >= TIMESTAMP '2025-01-01' AND status <> 'cancelled'
ORDER BY customer_id;

-- ==== BLOCK: intersect returning customers
SELECT customer_id
FROM orders
WHERE order_date < TIMESTAMP '2025-01-01' AND status <> 'cancelled'
INTERSECT
SELECT customer_id
FROM orders
WHERE order_date >= TIMESTAMP '2025-01-01' AND status <> 'cancelled'
ORDER BY customer_id;

-- ==== BLOCK: lateral top product per category
SELECT c.name AS category, p.name AS product, p.price
FROM categories c
JOIN LATERAL (
  SELECT p2.name, p2.price
  FROM products p2
  WHERE p2.category_id = c.category_id
  ORDER BY p2.price DESC
  LIMIT 1
) p ON true
ORDER BY c.name;

-- ==== BLOCK: except reviews never bought
SELECT r.customer_id, r.product_id
FROM reviews r
EXCEPT
SELECT o.customer_id, oi.product_id
FROM orders o
JOIN order_items oi ON oi.order_id = o.order_id
WHERE o.status <> 'cancelled'
ORDER BY customer_id, product_id;
