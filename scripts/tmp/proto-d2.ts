/** Prototype: Part D lessons d-03 (constraints) and d-04 (types), scratch schema. */
import { runLesson } from "./lib";

const d03 = [
  {
    label: "d-03 b1: guarded waitlist table + valid inserts",
    code: `CREATE TABLE event_waitlist (
  waitlist_id INT PRIMARY KEY,
  email       TEXT NOT NULL UNIQUE,
  full_name   TEXT NOT NULL,
  party_size  INT NOT NULL CHECK (party_size BETWEEN 1 AND 6),
  vip         BOOLEAN NOT NULL DEFAULT false
);

INSERT INTO event_waitlist (waitlist_id, email, full_name, party_size, vip) VALUES
  (1, 'h.mori@example.com',  'Hank Mori',     2, true),
  (2, 'l.brandt@example.com','Lena Brandt',   4, false),
  (3, 'v.cho@example.com',   'Vincent Cho',   1, false);

SELECT waitlist_id, email, full_name, party_size, vip
FROM event_waitlist
ORDER BY waitlist_id;`,
  },
  {
    label: "d-03 b2: expectError NOT NULL violation",
    code: `INSERT INTO event_waitlist (waitlist_id, email, full_name, party_size)
VALUES (4, 'y.farouk@example.com', NULL, 3);`,
    expectError: true,
  },
  {
    label: "d-03 b3: expectError UNIQUE violation (duplicate email)",
    code: `INSERT INTO event_waitlist (waitlist_id, email, full_name, party_size)
VALUES (5, 'h.mori@example.com', 'Hank Mori Again', 2);`,
    expectError: true,
  },
  {
    label: "d-03 b4: expectError CHECK violation (party_size 9)",
    code: `INSERT INTO event_waitlist (waitlist_id, email, full_name, party_size)
VALUES (6, 'c.doyle@example.com', 'Colin Doyle', 9);`,
    expectError: true,
  },
  {
    label: "d-03 b5: expectError PRIMARY KEY violation (duplicate id)",
    code: `INSERT INTO event_waitlist (waitlist_id, email, full_name, party_size)
VALUES (1, 'new.person@example.com', 'New Person', 2);`,
    expectError: true,
  },
  {
    label: "d-03 b6: DEFAULT fills the column you skip",
    code: `INSERT INTO event_waitlist (waitlist_id, email, full_name, party_size)
VALUES (7, 'm.nowak@example.com', 'Marta Nowak', 5);

SELECT waitlist_id, email, full_name, party_size, vip
FROM event_waitlist
ORDER BY waitlist_id;`,
  },
  {
    label: "d-03 b7: foreign key, default NO ACTION",
    code: `CREATE TABLE demo_orders (
  order_id INT PRIMARY KEY,
  customer TEXT NOT NULL
);

CREATE TABLE demo_items (
  order_id INT NOT NULL REFERENCES demo_orders(order_id),
  product  TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product)
);

INSERT INTO demo_orders (order_id, customer) VALUES
  (1, 'Hank Mori'),
  (2, 'Lena Brandt');

INSERT INTO demo_items (order_id, product, quantity) VALUES
  (1, 'TrailBack 25L Backpack', 1),
  (1, 'FlexStand Aluminum Dock', 2),
  (2, 'MoodLight Strip 5m', 3);

SELECT order_id, product, quantity FROM demo_items ORDER BY order_id, product;`,
  },
  {
    label: "d-03 b8: expectError FK on INSERT (order 99)",
    code: `INSERT INTO demo_items (order_id, product, quantity)
VALUES (99, 'ChargeHub 100W GaN', 1);`,
    expectError: true,
  },
  {
    label: "d-03 b9: expectError FK on DELETE parent (NO ACTION refuses)",
    code: `DELETE FROM demo_orders WHERE order_id = 1;`,
    expectError: true,
  },
  {
    label: "d-03 b10: ON DELETE CASCADE in action",
    code: `DROP TABLE demo_items;

CREATE TABLE demo_items (
  order_id INT NOT NULL REFERENCES demo_orders(order_id) ON DELETE CASCADE,
  product  TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product)
);

INSERT INTO demo_items (order_id, product, quantity) VALUES
  (1, 'TrailBack 25L Backpack', 1),
  (1, 'FlexStand Aluminum Dock', 2),
  (2, 'MoodLight Strip 5m', 3);

DELETE FROM demo_orders WHERE order_id = 1;

SELECT order_id, product, quantity FROM demo_items ORDER BY order_id, product;`,
  },
];

const d04 = [
  {
    label: "d-04 b1: float vs numeric — the money demo",
    code: `SELECT 0.1::float8 + 0.2::float8 AS float_sum,
       0.1::numeric + 0.2::numeric AS numeric_sum;`,
  },
  {
    label: "d-04 b2: summing 0.1 a thousand times",
    code: `SELECT sum(0.1::float8)  AS float_total,
       sum(0.1::numeric) AS numeric_total
FROM generate_series(1, 1000);`,
  },
  {
    label: "d-04 b3: expectError integer overflow",
    code: `SELECT 2147483647::int + 1;`,
    expectError: true,
  },
  {
    label: "d-04 b4: bigint has headroom",
    code: `SELECT 2147483647::bigint + 1 AS bigint_answer;`,
  },
  {
    label: "d-04 b5: a realistic typed table (Trailhead)",
    code: `CREATE TABLE trail_products (
  product_id  INT PRIMARY KEY,
  name        TEXT NOT NULL,
  cost        NUMERIC(10,2) NOT NULL,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  launched    DATE NOT NULL,
  retired     DATE,
  in_stock    BOOLEAN NOT NULL DEFAULT true
);

INSERT INTO trail_products (product_id, name, cost, price, launched, retired, in_stock) VALUES
  (1, 'Alpine 45L Backpack', 84.00, 149.00, DATE '2019-04-18', NULL, true),
  (2, 'Skyline 2P Tent', 138.00, 249.00, DATE '2021-06-01', NULL, true),
  (3, 'Cirrus 4P Family Tent (old)', 176.00, 299.00, DATE '2016-03-12', DATE '2024-09-30', false);

SELECT product_id, name, cost, price, launched, retired, in_stock
FROM trail_products
ORDER BY product_id;`,
  },
  {
    label: "d-04 b6: expectError varchar too long",
    code: `CREATE TABLE label_demo (
  sku       INT PRIMARY KEY,
  shortname VARCHAR(12) NOT NULL
);

INSERT INTO label_demo (sku, shortname) VALUES (1, 'GraniteHeadlamp 400lm');`,
    expectError: true,
  },
  {
    label: "d-04 b7: text takes any length",
    code: `CREATE TABLE label_demo_text (
  sku      INT PRIMARY KEY,
  anyname  TEXT NOT NULL
);

INSERT INTO label_demo_text (sku, anyname) VALUES (1, 'GraniteHeadlamp 400lm');

SELECT sku, anyname, length(anyname) AS chars FROM label_demo_text;`,
  },
  {
    label: "d-04 b8: date vs timestamp vs timestamptz",
    code: `CREATE TABLE moments (
  at_date   DATE,
  at_moment TIMESTAMP,
  at_utc    TIMESTAMPTZ
);

INSERT INTO moments (at_date, at_moment, at_utc) VALUES
  (DATE '2026-11-14', TIMESTAMP '2026-11-14 09:30:00', TIMESTAMPTZ '2026-11-14 09:30:00+00');

SELECT at_date, at_moment, at_utc FROM moments;`,
  },
  {
    label: "d-04 b9: uuid and jsonb",
    code: `SELECT 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'::uuid AS order_token,
       '{"sku": "ALP45", "colors": ["ember", "slate"]}'::jsonb AS attrs;`,
  },
];

await runLesson(null, [...d03]);
console.log("\n################ PART d-04 ################");
await runLesson(null, [...d04]);
