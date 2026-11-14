CREATE INDEX big_txn_account_idx ON big_transactions (account_id);
CREATE INDEX big_txn_amount_idx ON big_transactions (amount);
EXPLAIN SELECT txn_id FROM big_transactions
WHERE account_id = 7 OR amount > 890.00;
