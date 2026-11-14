EXPLAIN SELECT * FROM events WHERE customer_id = 7
UNION
SELECT * FROM events WHERE label = 'event-17';
