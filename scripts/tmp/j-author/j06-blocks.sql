-- j-06 blocks, verifier-style pre-flight (ecommerce + gear scratch)
-- ==== BLOCK: union count ====
SELECT count(*) AS distinct_customers FROM (
  SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
  UNION
  SELECT customer_id FROM reviews WHERE created_at >= DATE '2026-01-01'
) AS u;

-- ==== BLOCK: union all count ====
SELECT count(*) AS all_rows FROM (
  SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
  UNION ALL
  SELECT customer_id FROM reviews WHERE created_at >= DATE '2026-01-01'
) AS u;

-- ==== BLOCK: intersect returning ====
SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
ORDER BY customer_id;

-- ==== BLOCK: except lapsed ====
SELECT c.first_name || ' ' || c.last_name AS customer
FROM (SELECT customer_id FROM orders
      WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'
      EXCEPT
      SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01') AS s
JOIN customers c ON c.customer_id = s.customer_id
ORDER BY c.customer_id;

-- ==== BLOCK: build gear + select specs ====
DROP TABLE IF EXISTS gear CASCADE;
CREATE TABLE gear (
  gear_id  INT PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  specs    JSONB NOT NULL,
  tags     TEXT[] NOT NULL
);
INSERT INTO gear VALUES
 (1, 'TerraLight 30 Pack',  'packs',   '{"weight_g": 890, "color": "orange", "waterproof": true, "materials": {"body": "ripstop", "frame": "alloy"}}', ARRAY['ultralight','rain']),
 (2, 'NimbusShell Jacket',  'apparel', '{"weight_g": 320, "color": "blue", "waterproof": true, "materials": {"body": "nylon"}}', ARRAY['rain','packable']),
 (3, 'BaseCamp Stove',      'camp',    '{"weight_g": 1200, "color": "silver", "fuel": "gas", "materials": {"body": "steel"}}', ARRAY['car-camping']);
SELECT name, specs FROM gear ORDER BY gear_id;

-- ==== BLOCK: arrow vs arrow-arrow ====
SELECT name,
       specs -> 'materials' AS materials_jsonb,
       specs ->> 'materials' AS materials_text
FROM gear
ORDER BY gear_id;

-- ==== BLOCK: arrow-arrow in where ====
SELECT name FROM gear WHERE specs ->> 'color' = 'orange';

-- ==== BLOCK: containment ====
SELECT name FROM gear WHERE specs @> '{"waterproof": true}'::jsonb ORDER BY gear_id;

-- ==== BLOCK: build_object ====
SELECT jsonb_build_object('item', name, 'weight_g', specs -> 'weight_g', 'tags', to_jsonb(tags)) AS listing
FROM gear
ORDER BY gear_id;

-- ==== BLOCK: arrays any ====
SELECT name, tags FROM gear WHERE 'rain' = ANY (tags) ORDER BY gear_id;

-- ==== BLOCK: array_agg ====
SELECT array_agg(name ORDER BY gear_id) AS rain_gear
FROM gear
WHERE 'rain' = ANY (tags);

-- ==== BLOCK: unnest census ====
SELECT tag, count(*) AS items
FROM (SELECT unnest(tags) AS tag FROM gear) AS t
GROUP BY tag
ORDER BY tag;
