BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE transactions SET amount = -10 WHERE txn_id = 1;
SELECT balance FROM accounts WHERE account_id = 1;
