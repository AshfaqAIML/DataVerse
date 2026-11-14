CREATE TABLE attendees (
  attendee_id INT PRIMARY KEY,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  ticket      TEXT NOT NULL CHECK (ticket IN ('full','day','student'))
);
CREATE TABLE registrations (
  attendee_id   INT NOT NULL REFERENCES attendees(attendee_id) ON DELETE CASCADE,
  talk_id       INT NOT NULL REFERENCES talks(talk_id) ON DELETE CASCADE,
  registered_at DATE NOT NULL,
  PRIMARY KEY (attendee_id, talk_id)
);
