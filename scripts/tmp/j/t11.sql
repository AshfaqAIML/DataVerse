CREATE TABLE customers_small AS
SELECT g AS customer_id, 'Customer ' || g AS name
FROM generate_series(1, 50) AS g;
