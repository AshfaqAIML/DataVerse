-- j-02 transaction blocks, verifier-style pre-flight (banking)
-- ==== BLOCK: before balances ====
SELECT account_id, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;

-- ==== BLOCK: rollback leaves no trace ====
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;
ROLLBACK;
SELECT account_id, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;

-- ==== BLOCK: commit persists ====
BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 500 WHERE account_id = 2;
COMMIT;
SELECT account_id, balance
FROM accounts
WHERE account_id IN (1, 2)
ORDER BY account_id;

-- ==== BLOCK: see your own writes (tx stays open) ====
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE account_id = 1;
SELECT account_id, balance FROM accounts WHERE account_id = 1;

-- ==== BLOCK: end it with rollback ====
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;

-- ==== BLOCK: mid-tx failure [ERROR] ====
BEGIN;
UPDATE accounts SET balance = balance - 250 WHERE account_id = 1;
INSERT INTO transactions (txn_id, account_id, txn_type, amount, balance_after, occurred_at, channel, description)
VALUES (201, 1, 'withdrawal', -250.00, 10189.50, TIMESTAMP '2026-11-14 10:00:00', 'online', 'Buggy import');

-- ==== BLOCK: select while aborted [ERROR] ====
SELECT account_id, balance FROM accounts WHERE account_id = 1;

-- ==== BLOCK: rollback recovery ====
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;

-- ==== BLOCK: autocommit default ====
UPDATE accounts SET balance = balance + 100 WHERE account_id = 31;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 31;
