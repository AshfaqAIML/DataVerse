-- j-01 EXPLAIN ANALYZE variants: BUFFERS OFF determinism + remaining checks
-- ==== BLOCK: setup ====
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

-- ==== BLOCK: analyze equality (buffers off) ====
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM big_transactions WHERE account_id = 7;

-- ==== BLOCK: analyze LIKE (buffers off) ====
EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT count(*) FROM big_transactions WHERE description LIKE '%0042%';

-- ==== BLOCK: select star width ====
EXPLAIN SELECT * FROM big_transactions WHERE account_id = 7;

-- ==== BLOCK: two columns width ====
EXPLAIN SELECT txn_id, amount FROM big_transactions WHERE account_id = 7;
