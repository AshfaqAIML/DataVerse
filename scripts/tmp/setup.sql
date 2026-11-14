DROP TABLE IF EXISTS crm_contacts;
DROP TABLE IF EXISTS app_users;
CREATE TABLE crm_contacts (contact_id INT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL);
CREATE TABLE app_users (user_id INT PRIMARY KEY, email TEXT NOT NULL, plan TEXT NOT NULL);
INSERT INTO crm_contacts (contact_id, name, email) VALUES
  (1, 'Ravi Patel',  'ravi@meridian.example'),
  (2, 'Mei Chen',    'mei@meridian.example'),
  (3, 'Tom Fletcher', 'tom@example.com');
INSERT INTO app_users (user_id, email, plan) VALUES
  (101, 'ravi@meridian.example', 'pro'),
  (102, 'mei@meridian.example',  'free'),
  (103, 'ana@silva.example',     'pro');
