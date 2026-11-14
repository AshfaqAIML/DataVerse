-- ==== BLOCK: setup (tables + stats)
CREATE TABLE big_transactions (
  txn_id      INT PRIMARY KEY,
  account_id  INT NOT NULL,
  amount      NUMERIC(10,2) NOT NULL,
  description TEXT NOT NULL,
  occurred_at TIMESTAMP NOT NULL
);
INSERT INTO big_transactions
SELECT g,
       1 + (g % 50),
       ((g % 900) + 1)::numeric + 0.99,
       'txn-' || lpad(g::text, 6, '0'),
       TIMESTAMP '2026-01-01' + (g % 360) * INTERVAL '1 day'
FROM generate_series(1, 20000) AS g;
ANALYZE big_transactions;
CREATE TABLE accounts_dim (
  account_id INT PRIMARY KEY,
  tier       TEXT NOT NULL,
  city       TEXT NOT NULL
);
INSERT INTO accounts_dim
SELECT g, CASE WHEN g = 50 THEN 'gold' ELSE 'basic' END, 'Springfield'
FROM generate_series(1, 50) AS g;
ANALYZE accounts_dim;

-- ==== BLOCK: pk lookup plan
EXPLAIN SELECT txn_id, amount
FROM big_transactions
WHERE txn_id = 4242;

-- ==== BLOCK: seq scan plan
EXPLAIN SELECT txn_id, amount
FROM big_transactions
WHERE account_id = 7;

-- ==== BLOCK: analyze stable
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF)
SELECT count(*)
FROM big_transactions
WHERE account_id = 7;

-- ==== BLOCK: hash join plan
EXPLAIN SELECT count(*)
FROM big_transactions b
JOIN accounts_dim a ON a.account_id = b.account_id
WHERE a.tier = 'gold';

-- ==== BLOCK: index changes the join
CREATE INDEX big_txn_account_idx ON big_transactions (account_id);
EXPLAIN SELECT count(*)
FROM big_transactions b
JOIN accounts_dim a ON a.account_id = b.account_id
WHERE a.tier = 'gold';

-- ==== BLOCK: sort node
EXPLAIN SELECT txn_id, amount
FROM big_transactions
WHERE account_id = 7
ORDER BY amount DESC;

-- ==== BLOCK: like prefix
CREATE INDEX big_txn_desc_idx ON big_transactions (description);
EXPLAIN SELECT txn_id
FROM big_transactions
WHERE description LIKE 'txn-0042%';

-- ==== BLOCK: like leading wildcard
EXPLAIN SELECT txn_id
FROM big_transactions
WHERE description LIKE '%00424%';

-- ==== BLOCK: function on indexed column
EXPLAIN SELECT txn_id
FROM big_transactions
WHERE upper(description) = 'TXN-004242';

-- ==== BLOCK: expression index fix
CREATE INDEX big_txn_desc_upper_idx ON big_transactions (upper(description));
EXPLAIN SELECT txn_id
FROM big_transactions
WHERE upper(description) = 'TXN-004242';

-- ==== BLOCK: OR with one index
EXPLAIN SELECT txn_id
FROM big_transactions
WHERE account_id = 7 OR amount > 890.00;

-- ==== BLOCK: offset cost
EXPLAIN SELECT txn_id, amount
FROM big_transactions
ORDER BY amount DESC
LIMIT 5;

-- ==== BLOCK: offset deep cost
EXPLAIN SELECT txn_id, amount
FROM big_transactions
ORDER BY amount DESC
OFFSET 19995 LIMIT 5;
