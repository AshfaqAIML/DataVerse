DROP TABLE IF EXISTS probe_nums;
CREATE TABLE probe_nums (n INT, label TEXT);
INSERT INTO probe_nums SELECT generate_series(1, 50000), 'row ' || generate_series(1, 50000);
