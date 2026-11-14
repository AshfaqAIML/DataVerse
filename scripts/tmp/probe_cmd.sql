DROP TABLE IF EXISTS probe_t;
CREATE TABLE probe_t (id INT PRIMARY KEY, note TEXT);
CREATE INDEX probe_t_note_idx ON probe_t (note);
CREATE VIEW probe_v AS SELECT id FROM probe_t;
CREATE OR REPLACE VIEW probe_v AS SELECT id, note FROM probe_t;
