SELECT t.title,
       r.name AS room,
       string_agg(DISTINCT s.first_name || ' ' || s.last_name, ', '
                  ORDER BY s.first_name || ' ' || s.last_name) AS speakers,
       count(DISTINCT reg.attendee_id) AS registered,
       r.capacity
FROM talks t
JOIN rooms r          ON r.room_id = t.room_id
JOIN talk_speakers ts ON ts.talk_id = t.talk_id
JOIN speakers s       ON s.speaker_id = ts.speaker_id
LEFT JOIN registrations reg ON reg.talk_id = t.talk_id
GROUP BY t.talk_id, t.title, r.name, r.capacity, t.starts_at
ORDER BY t.starts_at;
