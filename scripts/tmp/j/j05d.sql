INSERT INTO rooms (room_id, name, floor, capacity) VALUES
  (1, 'Aurora Hall',   0, 300),
  (2, 'Basalt Room',   1, 120),
  (3, 'Cedar Suite',   2,  60);
INSERT INTO speakers (speaker_id, first_name, last_name, email) VALUES
  (1, 'Maya',   'Okafor',  'maya.okafor@conf.example'),
  (2, 'Dev',    'Raman',   'dev.raman@conf.example'),
  (3, 'Sofia',  'Lindqvist','sofia.lindqvist@conf.example');
INSERT INTO talks (talk_id, title, room_id, starts_at, duration_min) VALUES
  (1, 'Keys to Resilient Schemas', 1, '2026-03-12 09:30', 45),
  (2, 'PostgreSQL at Planet Scale', 1, '2026-03-12 11:00', 45),
  (3, 'Hands-on: Reading Query Plans', 3, '2026-03-12 14:00', 90);
INSERT INTO talk_speakers (talk_id, speaker_id) VALUES
  (1, 1), (2, 2), (3, 2), (3, 3);
INSERT INTO attendees (attendee_id, first_name, last_name, email, ticket) VALUES
  (1, 'Ravi',  'Nair',     'ravi.nair@conf.example',  'full'),
  (2, 'Emine', 'Yilmaz',   'emine.yilmaz@conf.example','student'),
  (3, 'Marco', 'Bianchi',  'marco.bianchi@conf.example','day');
INSERT INTO registrations (attendee_id, talk_id, registered_at) VALUES
  (1, 1, DATE '2026-03-01'), (1, 2, DATE '2026-03-01'),
  (2, 1, DATE '2026-03-02'), (3, 3, DATE '2026-03-03');
SELECT t.title, r.name AS room, t.starts_at
FROM talks t
JOIN rooms r ON r.room_id = t.room_id
ORDER BY t.starts_at;
