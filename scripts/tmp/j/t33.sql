SELECT name,
       attrs -> 'sizes' AS sizes_json,
       attrs ->> 'sizes' AS sizes_text,
       attrs -> 'weight_g' AS weight_json,
       attrs ->> 'weight_g' AS weight_text,
       jsonb_typeof(attrs -> 'sizes') AS kind
FROM gear
WHERE gear_id = 1;
