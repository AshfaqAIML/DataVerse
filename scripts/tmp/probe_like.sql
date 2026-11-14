DROP TABLE IF EXISTS probe_nums;
CREATE TABLE probe_nums (n INT, label TEXT);
INSERT INTO probe_nums SELECT generate_series(1, 50000), 'row ' || generate_series(1, 50000);
CREATE INDEX probe_label_idx ON probe_nums (label);
EXPLAIN SELECT label FROM probe_nums WHERE label LIKE 'row 424%';
EXPLAIN SELECT label FROM probe_nums WHERE label LIKE '%42424%';
