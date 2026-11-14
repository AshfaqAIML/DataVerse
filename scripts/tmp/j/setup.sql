DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS customers_small CASCADE;
CREATE TABLE events AS
SELECT g AS event_id,
       (g % 50) + 1 AS customer_id,
       'event-' || (g % 200)::text AS label,
       DATE '2026-01-01' + (g % 365) AS event_day
FROM generate_series(1, 20000) AS g;
CREATE TABLE customers_small AS
SELECT g AS customer_id, 'Customer ' || g AS name
FROM generate_series(1, 50) AS g;
ANALYZE events;
ANALYZE customers_small;
