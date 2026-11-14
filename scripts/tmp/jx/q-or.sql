CREATE INDEX big_txn_account_idx ON big_transactions (account_id);
EXPLAIN SELECT txn_id FROM big_transactions
WHERE account_id = 7 OR amount > 890.00;
