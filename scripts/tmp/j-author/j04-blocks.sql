-- j-04 conference design blocks, verifier-style pre-flight (scratch)
-- ==== BLOCK: rooms + speakers ====
CREATE TABLE rooms (
  room_id  INT PRIMARY KEY,
  name     TEXT NOT NULL UNIQUE,
  capacity INT NOT NULL CHECK (capacity > 0)
);
CREATE TABLE speakers (
  speaker_id INT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name  TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE
);

-- ==== BLOCK: attendees + talks ====
CREATE TABLE attendees (
  attendee_id INT PRIMARY KEY,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  ticket_type TEXT NOT NULL CHECK (ticket_type IN ('standard','vip'))
);
CREATE TABLE talks (
  talk_id    INT PRIMARY KEY,
  title      TEXT NOT NULL,
  speaker_id INT NOT NULL REFERENCES speakers(speaker_id),
  format     TEXT NOT NULL CHECK (format IN ('talk','workshop','panel'))
);

-- ==== BLOCK: schedule + junction ====
CREATE TABLE schedule (
  talk_id   INT NOT NULL REFERENCES talks(talk_id) UNIQUE,
  room_id   INT NOT NULL REFERENCES rooms(room_id),
  starts_at TIMESTAMP NOT NULL
);
CREATE TABLE talk_attendees (
  attendee_id INT NOT NULL REFERENCES attendees(attendee_id),
  talk_id     INT NOT NULL REFERENCES talks(talk_id),
  PRIMARY KEY (attendee_id, talk_id)
);

-- ==== BLOCK: seed ====
INSERT INTO rooms (room_id, name, capacity) VALUES
  (1, 'Main Hall', 400),
  (2, 'Studio A', 80),
  (3, 'Studio B', 80);
INSERT INTO speakers (speaker_id, first_name, last_name, email) VALUES
  (1, 'Rosa', 'Delgado', 'rosa@devisland.dev'),
  (2, 'Tomas', 'Lindqvist', 'tomas@devisland.dev');
INSERT INTO attendees (attendee_id, first_name, last_name, email, ticket_type) VALUES
  (1, 'Amara', 'Osei', 'amara@devmail.dev', 'vip'),
  (2, 'Diego', 'Fuentes', 'diego@devmail.dev', 'standard'),
  (3, 'Grace', 'Park', 'grace@devmail.dev', 'standard');
INSERT INTO talks (talk_id, title, speaker_id, format) VALUES
  (1, 'Reading query plans like a pro', 1, 'talk'),
  (2, 'Designing schemas that last', 2, 'workshop');
INSERT INTO schedule (talk_id, room_id, starts_at) VALUES
  (1, 1, TIMESTAMP '2027-03-04 10:00:00'),
  (2, 3, TIMESTAMP '2027-03-04 13:00:00');
INSERT INTO talk_attendees (attendee_id, talk_id) VALUES
  (1, 1), (2, 1), (3, 2);

-- ==== BLOCK: double booking [ERROR] ====
INSERT INTO schedule (talk_id, room_id, starts_at)
VALUES (2, 2, TIMESTAMP '2027-03-04 15:00:00');

-- ==== BLOCK: ghost room [ERROR] ====
INSERT INTO schedule (talk_id, room_id, starts_at)
VALUES (1, 999, TIMESTAMP '2027-03-04 16:00:00');

-- ==== BLOCK: bad ticket [ERROR] ====
INSERT INTO attendees (attendee_id, first_name, last_name, email, ticket_type)
VALUES (4, 'No', 'Go', 'no@devmail.dev', 'press');

-- ==== BLOCK: duplicate signup [ERROR] ====
INSERT INTO talk_attendees (attendee_id, talk_id) VALUES (1, 1);

-- ==== BLOCK: seat pressure ====
SELECT t.title,
       r.name AS room,
       r.capacity,
       count(sa.attendee_id) AS signups,
       r.capacity - count(sa.attendee_id) AS seats_left
FROM talks t
JOIN schedule s ON s.talk_id = t.talk_id
JOIN rooms r ON r.room_id = s.room_id
LEFT JOIN talk_attendees sa ON sa.talk_id = t.talk_id
GROUP BY t.talk_id, t.title, r.name, r.capacity
ORDER BY seats_left;

-- ==== BLOCK: lab starter check ====
DROP TABLE IF EXISTS feedback CASCADE;
CREATE TABLE feedback (
  attendee_id INT NOT NULL REFERENCES attendees(attendee_id),
  talk_id     INT NOT NULL REFERENCES talks(talk_id),
  stars       INT NOT NULL CHECK (stars BETWEEN 1 AND 5),
  PRIMARY KEY (attendee_id, talk_id)
);
INSERT INTO feedback (attendee_id, talk_id, stars) VALUES
  (1, 1, 5), (2, 1, 4), (3, 2, 5);
SELECT t.title, round(avg(f.stars), 2) AS avg_stars
FROM feedback f
JOIN talks t ON t.talk_id = f.talk_id
GROUP BY t.talk_id, t.title
ORDER BY t.title;
