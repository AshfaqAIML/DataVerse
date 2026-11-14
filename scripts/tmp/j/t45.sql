CREATE INDEX txn_account_idx ON transactions (account_id);
EXPLAIN SELECT * FROM transactions WHERE account_id = 22;
