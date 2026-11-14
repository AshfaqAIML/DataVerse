CREATE TABLE rooms (
  room_id   INT PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  floor     INT NOT NULL CHECK (floor >= 0),
  capacity  INT NOT NULL CHECK (capacity > 0)
);
CREATE TABLE speakers (
  speaker_id INT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name  TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE
);
