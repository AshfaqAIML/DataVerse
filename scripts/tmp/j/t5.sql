DROP TABLE IF EXISTS events CASCADE;
CREATE TABLE events AS
SELECT g AS event_id,
       (g % 50) + 1 AS customer_id,
       '2026-01-01'::date + (g % 365) AS event_day
FROM generate_series(1, 20000) AS g;
