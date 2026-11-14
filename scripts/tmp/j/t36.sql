SELECT name
FROM gear
WHERE 'kayak' = ANY (tags);
