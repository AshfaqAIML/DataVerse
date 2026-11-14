CREATE INDEX big_txn_desc_idx ON big_transactions (description);
EXPLAIN SELECT txn_id FROM big_transactions WHERE description LIKE 'txn-0042%';
