CREATE TABLE accounts_dim (
  account_id INT PRIMARY KEY,
  tier       TEXT NOT NULL,
  city       TEXT NOT NULL
);
INSERT INTO accounts_dim
SELECT g,
       CASE WHEN g = 50 THEN 'gold' ELSE 'basic' END,
       'Springfield'
FROM generate_series(1, 50) AS g;
ANALYZE accounts_dim;
EXPLAIN SELECT count(*)
FROM big_transactions b
JOIN accounts_dim a ON a.account_id = b.account_id
WHERE a.tier = 'gold';
