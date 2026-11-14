CREATE INDEX big_txn_account_idx ON big_transactions (account_id);
EXPLAIN SELECT count(*)
FROM big_transactions b
JOIN accounts_dim a ON a.account_id = b.account_id
WHERE a.tier = 'gold';
