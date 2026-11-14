SELECT jsonb_build_object(
         'product', name,
         'weight_kg', (attrs ->> 'weight_g')::numeric / 1000,
         'tags', jsonb_agg(DISTINCT t)
       ) AS card
FROM gear g
LEFT JOIN LATERAL unnest(g.tags) AS t ON true
GROUP BY g.gear_id, g.name
ORDER BY g.gear_id;
