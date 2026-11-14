DROP TABLE IF EXISTS tshirt_sizes;
DROP TABLE IF EXISTS shirt_colors;
CREATE TABLE tshirt_sizes (size TEXT PRIMARY KEY);
CREATE TABLE shirt_colors (color TEXT PRIMARY KEY);
INSERT INTO tshirt_sizes (size) VALUES ('S'), ('M'), ('L');
INSERT INTO shirt_colors (color) VALUES ('black'), ('forest'), ('sunset');
SELECT tshirt_sizes.size, shirt_colors.color
FROM tshirt_sizes
CROSS JOIN shirt_colors
ORDER BY tshirt_sizes.size, shirt_colors.color;
