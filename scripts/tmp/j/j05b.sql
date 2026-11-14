CREATE TABLE talks (
  talk_id      INT PRIMARY KEY,
  title        TEXT NOT NULL,
  room_id      INT NOT NULL REFERENCES rooms(room_id),
  starts_at    TIMESTAMP NOT NULL,
  duration_min INT NOT NULL CHECK (duration_min BETWEEN 5 AND 480)
);
CREATE TABLE talk_speakers (
  talk_id    INT NOT NULL REFERENCES talks(talk_id) ON DELETE CASCADE,
  speaker_id INT NOT NULL REFERENCES speakers(speaker_id) ON DELETE CASCADE,
  PRIMARY KEY (talk_id, speaker_id)
);
