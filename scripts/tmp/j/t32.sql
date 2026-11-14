DROP TABLE IF EXISTS gear CASCADE;
CREATE TABLE gear (
  gear_id  INT PRIMARY KEY,
  name     TEXT NOT NULL,
  attrs    JSONB NOT NULL,
  tags     TEXT[] NOT NULL DEFAULT '{}'
);
INSERT INTO gear (gear_id, name, attrs, tags) VALUES
  (1, 'TrailShoe GTX', '{"color": "orange", "weight_g": 320, "sizes": [42, 43, 44], "waterproof": true}', '{"trail","running","gore-tex"}'),
  (2, 'Summit Pack 40L', '{"color": "slate", "weight_g": 1250, "volume_l": 40, "rain_cover": true}', '{"hiking","ultralight"}'),
  (3, 'Canyon Drybag', '{"color": "yellow", "volume_l": 20, "roll_top": true}', '{"kayak","watersports"}');
SELECT name, attrs -> 'color' AS color_json, attrs ->> 'color' AS color_text
FROM gear
ORDER BY gear_id;
