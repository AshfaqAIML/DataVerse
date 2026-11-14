CREATE TABLE big_transactions (
  txn_id     INT PRIMARY KEY,
  account_id INT NOT NULL,
  amount     NUMERIC(10,2) NOT NULL,
  occurred_at TIMESTAMP NOT NULL
);
INSERT INTO big_transactions
SELECT g,
       1 + (g % 50),
       ((g % 900) + 1)::numeric + 0.99,
       TIMESTAMP '2026-01-01' + (g % 360) * INTERVAL '1 day' + (g % 86400) * INTERVAL '1 second'
FROM generate_series(1, 20000) AS g;
ANALYZE big_transactions;
