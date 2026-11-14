SELECT name, tags
FROM gear
WHERE tags @> '{trail}'
ORDER BY gear_id;
