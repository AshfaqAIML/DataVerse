EXPLAIN SELECT txn_id, amount FROM big_transactions
WHERE account_id = 7
ORDER BY amount DESC
LIMIT 3;
