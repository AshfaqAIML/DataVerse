SELECT city FROM customers
UNION
SELECT city FROM branches
ORDER BY city;
