-- ==== BLOCK: json vs jsonb
SELECT '{"b": 2, "a": 1}'::json  AS as_json,
       '{"b": 2, "a": 1}'::jsonb AS as_jsonb;

-- ==== BLOCK: arrow operators
SELECT '{"color": "silver", "battery": {"cells": 6, "watt_hours": 70}}'::jsonb AS specs,
       '{"color": "silver", "battery": {"cells": 6, "watt_hours": 70}}'::jsonb->'color' AS color_arrow,
       '{"color": "silver", "battery": {"cells": 6, "watt_hours": 70}}'::jsonb->>'color' AS color_arrow_text,
       '{"color": "silver", "battery": {"cells": 6, "watt_hours": 70}}'::jsonb->'battery' AS battery_arrow,
       '{"color": "silver", "battery": {"cells": 6, "watt_hours": 70}}'::jsonb->'battery'->>'cells' AS cells_nested;

-- ==== BLOCK: typeof
SELECT jsonb_typeof('["usb-c","hdmi"]'::jsonb) AS t_array,
       jsonb_typeof('"silver"'::jsonb) AS t_string,
       jsonb_typeof('70'::jsonb) AS t_number,
       jsonb_typeof('{"a":1}'::jsonb) AS t_object;

-- ==== BLOCK: build object
SELECT jsonb_build_object('name', 'AeroBook 14 Laptop', 'price', 1299.00, 'tags', jsonb_build_array('laptop', 'aeronix')) AS payload;

-- ==== BLOCK: containment
SELECT '{"color": "silver", "ports": ["usb-c", "hdmi"]}'::jsonb @> '{"color": "silver"}' AS has_color,
       '{"color": "silver", "ports": ["usb-c", "hdmi"]}'::jsonb @> '{"ports": ["usb-c"]}' AS has_port,
       '{"color": "silver", "ports": ["usb-c", "hdmi"]}'::jsonb @> '{"ports": ["usb-a"]}' AS has_missing;

-- ==== BLOCK: array cells
SELECT array_agg(DISTINCT brand ORDER BY brand) AS brands
FROM products
WHERE category_id = 1;

-- ==== BLOCK: any
WITH brand_lists AS (
  SELECT category_id, array_agg(DISTINCT brand ORDER BY brand) AS brands
  FROM products
  GROUP BY category_id
)
SELECT category_id, brands FROM brand_lists WHERE 'PlayWorks' = ANY(brands);

-- ==== BLOCK: unnest
WITH brand_lists AS (
  SELECT category_id, array_agg(DISTINCT brand ORDER BY brand) AS brands
  FROM products
  GROUP BY category_id
)
SELECT category_id, unnest(brands) AS brand
FROM brand_lists
ORDER BY category_id, brand;
