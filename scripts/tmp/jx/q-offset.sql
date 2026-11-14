EXPLAIN SELECT txn_id, amount FROM big_transactions
ORDER BY amount DESC
OFFSET 19995 LIMIT 5;
