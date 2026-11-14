EXPLAIN SELECT c.name, count(*) AS events
FROM customers_small c
JOIN events e ON e.customer_id = c.customer_id
GROUP BY c.name;
