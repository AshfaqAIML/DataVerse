SELECT g.name, t AS tag
FROM gear g
CROSS JOIN LATERAL unnest(g.tags) AS t
ORDER BY g.gear_id, t;
