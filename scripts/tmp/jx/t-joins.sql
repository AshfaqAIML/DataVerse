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

-- 1) join without index on the big side
EXPLAIN SELECT count(*)
FROM big_transactions b
JOIN accounts_dim a ON a.account_id = b.account_id
WHERE a.tier = 'gold';

-- 2) now index the join column
CREATE INDEX big_txn_account_idx ON big_transactions (account_id);

EXPLAIN SELECT count(*)
FROM big_transactions b
JOIN accounts_dim a ON a.account_id = b.account_id
WHERE a.tier = 'gold';

-- 3) sort node
EXPLAIN SELECT txn_id, amount FROM big_transactions
WHERE account_id = 7
ORDER BY amount DESC;

-- 4) sort with LIMIT (top-N)
EXPLAIN SELECT txn_id, amount FROM big_transactions
WHERE account_id = 7
ORDER BY amount DESC
LIMIT 3;
