CREATE TABLE big_transactions (
  txn_id     INT PRIMARY KEY,
  account_id INT NOT NULL,
  amount     NUMERIC(10,2) NOT NULL,
  description TEXT NOT NULL,
  occurred_at TIMESTAMP NOT NULL
);
INSERT INTO big_transactions
SELECT g,
       1 + (g % 50),
       ((g % 900) + 1)::numeric + 0.99,
       'txn-' || lpad(g::text, 6, '0'),
       TIMESTAMP '2026-01-01' + (g % 360) * INTERVAL '1 day' + (g % 86400) * INTERVAL '1 second'
FROM generate_series(1, 20000) AS g;
ANALYZE big_transactions;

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
