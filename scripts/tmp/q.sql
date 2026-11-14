-- f-07 ecommerce lab starter (pending orders have no payment)
SELECT o.order_id, c.first_name || ' ' || c.last_name AS customer, p.method, p.amount
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN payments p ON p.order_id = o.order_id
WHERE o.status = 'pending';
