-- ==== BLOCK: DO NOTHING with RETURNING
INSERT INTO customers (customer_id, first_name, last_name, email, city, state, signup_date) VALUES
  (21, 'Ravi',  'Patel', 'ravi.patel@example.com',  'Austin',  'TX', DATE '2026-11-14'),
  (22, 'Mei',   'Wong',  'mei.wong@example.com',    'Seattle', 'WA', DATE '2026-11-14'),
  (23, 'Amelia','Watson','amelia.watson@example.com','Portland','OR', DATE '2024-01-12')
ON CONFLICT (email) DO NOTHING
RETURNING customer_id, first_name, email;

-- ==== BLOCK: DO UPDATE (the upsert)
INSERT INTO customers (customer_id, first_name, last_name, email, city, state, signup_date) VALUES
  (23, 'Amelia','Watson','amelia.watson@example.com','Bend','OR', DATE '2024-01-12'),
  (24, 'Noah',  'Berger','noah.berger@example.com',  'Denver','CO', DATE '2026-11-14')
ON CONFLICT (email) DO UPDATE
  SET city = EXCLUDED.city, state = EXCLUDED.state
RETURNING customer_id, first_name, city, state;

-- ==== BLOCK: bad conflict target [ERROR]
INSERT INTO customers (customer_id, first_name, last_name, email, city, state, signup_date) VALUES
  (25, 'X', 'Y', 'x.y@example.com', 'Austin', 'TX', DATE '2026-11-14')
ON CONFLICT (city) DO NOTHING;

-- ==== BLOCK: staging table
CREATE TABLE customer_staging (
  customer_id INT PRIMARY KEY,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  city        TEXT NOT NULL,
  state       TEXT NOT NULL
);
INSERT INTO customer_staging (customer_id, first_name, last_name, email, city, state) VALUES
  (1,  'Amelia','Watson','amelia.watson@example.com','Portland', 'OR'),
  (7,  'Sofia', 'Rossi', 'sofia.rossi@example.com',  'Cambridge','MA'),
  (25, 'Wei',   'Chen',  'wei.chen@example.com',     'Seattle',  'WA');

-- ==== BLOCK: MERGE with RETURNING
MERGE INTO customers c
USING customer_staging s
ON c.email = s.email
WHEN MATCHED THEN
  UPDATE SET city = s.city, state = s.state
WHEN NOT MATCHED THEN
  INSERT (customer_id, first_name, last_name, email, city, state, signup_date)
  VALUES (s.customer_id, s.first_name, s.last_name, s.email, s.city, s.state, DATE '2026-11-14')
RETURNING merge_action() AS action, c.customer_id, c.first_name, c.city;

-- ==== BLOCK: proof after MERGE
SELECT customer_id, first_name, city, state
FROM customers
WHERE email IN ('amelia.watson@example.com', 'sofia.rossi@example.com', 'wei.chen@example.com')
ORDER BY customer_id;
