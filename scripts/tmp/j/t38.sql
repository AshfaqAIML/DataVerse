SELECT c.first_name, c.last_name,
       array_agg(a.account_type ORDER BY a.account_id) AS account_types
FROM customers c
JOIN accounts a ON a.customer_id = c.customer_id
WHERE c.customer_id IN (1, 17)
GROUP BY c.customer_id, c.first_name, c.last_name
ORDER BY c.customer_id;
