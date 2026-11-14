BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
ROLLBACK;
SELECT balance FROM accounts WHERE account_id = 1;
