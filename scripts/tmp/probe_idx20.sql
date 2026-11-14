DROP TABLE IF EXISTS demo_events;
CREATE TABLE demo_events (id INT, label TEXT);
INSERT INTO demo_events SELECT generate_series(1, 20000), 'event-' || generate_series(1, 20000);
SELECT count(*) AS rows_loaded FROM demo_events;
EXPLAIN SELECT label FROM demo_events WHERE id = 17345;
