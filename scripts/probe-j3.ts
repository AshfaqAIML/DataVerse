/** Probe 3: verifier-style per-statement execution semantics + more plan checks. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

/* mimic the verifier/compute splitter (simplified: no comments/dollar) */
function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let buf = "";
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const ch = sql[i];
    const two = sql.substr(i, 2);
    if (two === "--") { while (i < n && sql[i] !== "\n") buf += sql[i++]; continue; }
    if (ch === "'" || ch === '"') {
      const quote = ch; buf += ch; i++;
      while (i < n) { buf += sql[i]; if (sql[i] === quote) { if (quote === "'" && sql[i + 1] === "'") { buf += sql[i + 1]; i += 2; continue; } i++; break; } i++; }
      continue;
    }
    if (ch === ";") { const t = buf.trim(); if (t.length) out.push(t); buf = ""; i++; continue; }
    buf += ch; i++;
  }
  const tail = buf.trim();
  if (tail.length) out.push(tail);
  return out;
}

async function execLast(db: PGlite, sql: string) {
  const stmts = splitStatements(sql);
  let last: any = null;
  for (const stmt of stmts) {
    const results = await db.exec(stmt);
    for (const r of results) last = r;
  }
  if (!last) return { command: null, cols: [], rows: [] as string[][] };
  const cols: string[] = last.fields.map((f: any) => f.name);
  return { command: last.command, cols, rows: last.rows.map((r: any) => cols.map((c: string) => cell(r[c]))) };
}

async function run(db: PGlite, label: string, sql: string) {
  console.log(`\n=== ${label} ===`);
  try {
    const r = await execLast(db, sql);
    console.log("command:", r.command, "cols:", JSON.stringify(r.cols));
    for (const row of r.rows) console.log(JSON.stringify(row));
    if (!r.rows.length) console.log("(no rows)");
  } catch (e: any) {
    console.log("ERROR:", String(e?.message ?? e));
  }
}

// 1. Verifier-style transactions on banking
{
  const db = new PGlite();
  await db.exec(readFileSync("public/sql-lab/datasets/banking.sql", "utf8"));
  await run(db, "per-stmt: BEGIN, 2 updates, ROLLBACK, SELECT", `
BEGIN;
UPDATE accounts SET balance = balance - 250 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 250 WHERE account_id = 2;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id IN (1, 2) ORDER BY account_id;`);
  await run(db, "per-stmt: BEGIN, 2 updates, COMMIT, SELECT", `
BEGIN;
UPDATE accounts SET balance = balance - 250 WHERE account_id = 1;
UPDATE accounts SET balance = balance + 250 WHERE account_id = 2;
COMMIT;
SELECT account_id, balance FROM accounts WHERE account_id IN (1, 2) ORDER BY account_id;`);
  await run(db, "per-stmt: autocommit UPDATE, ROLLBACK, SELECT", `
UPDATE accounts SET balance = balance - 10 WHERE account_id = 1;
ROLLBACK;
SELECT account_id, balance FROM accounts WHERE account_id = 1;`);
}

// 2. -> vs ->> on objects/arrays + where clauses
{
  const db = new PGlite();
  await db.exec(`CREATE TABLE gear_items (
  item_id INT PRIMARY KEY,
  name    TEXT NOT NULL,
  specs   JSONB NOT NULL,
  tags    TEXT[] NOT NULL
);
INSERT INTO gear_items VALUES
 (1, 'TerraLight 30 Pack',  '{"weight_g": 890, "color": "orange", "waterproof": true, "materials": {"body": "ripstop", "frame": "alloy"}}', ARRAY['ultralight','rain']),
 (2, 'NimbusShell Jacket',  '{"weight_g": 320, "color": "blue", "waterproof": true, "materials": {"body": "nylon"}}', ARRAY['rain']),
 (3, 'BaseCamp Stove',      '{"weight_g": 1200, "color": "silver", "fuel": "gas", "materials": {"body": "steel"}}', ARRAY['car-camping']);`);
  await run(db, "arrow vs arrow-arrow on object", `
SELECT name,
       specs -> 'materials' AS materials_jsonb,
       specs ->> 'materials' AS materials_text
FROM gear_items
ORDER BY item_id;`);
  await run(db, "->> in WHERE (text comparison)", `
SELECT name FROM gear_items WHERE specs ->> 'color' = 'orange';`);
  await run(db, "jsonb = jsonb comparison needs the right side typed", `
SELECT name FROM gear_items WHERE specs -> 'color' = '"orange"'::jsonb;`);
  await run(db, "array_length", `
SELECT name, array_length(tags, 1) AS n_tags FROM gear_items ORDER BY item_id;`);
}

// 3. PK index scan + ORDER BY index demo
{
  const db = new PGlite();
  await db.exec(`CREATE TABLE support_tickets (
  ticket_id      INT PRIMARY KEY,
  customer_email TEXT NOT NULL,
  subject        TEXT NOT NULL,
  status         TEXT NOT NULL,
  created_at     TIMESTAMP NOT NULL
);`);
  await db.exec(`INSERT INTO support_tickets
SELECT g,
       'customer' || (g % 500) || '@example.com',
       CASE WHEN g % 7 = 0 THEN 'Refund request' ELSE 'Question about order' END,
       CASE WHEN g % 5 = 0 THEN 'open' ELSE 'closed' END,
       TIMESTAMP '2026-01-01 08:00:00' + (g || ' minutes')::interval
FROM generate_series(1, 20000) AS g;`);
  await run(db, "EXPLAIN PK lookup", `EXPLAIN SELECT * FROM support_tickets WHERE ticket_id = 42;`);
  await run(db, "EXPLAIN ORDER BY before index", `EXPLAIN SELECT ticket_id FROM support_tickets ORDER BY created_at LIMIT 10;`);
  await db.exec(`CREATE INDEX idx_tickets_created ON support_tickets (created_at);`);
  await run(db, "EXPLAIN ORDER BY after index", `EXPLAIN SELECT ticket_id FROM support_tickets ORDER BY created_at LIMIT 10;`);
  await run(db, "EXPLAIN SELECT * width vs column width", `
EXPLAIN SELECT * FROM support_tickets WHERE status = 'open';`);
  await run(db, "EXPLAIN SELECT one column width", `
EXPLAIN SELECT ticket_id FROM support_tickets WHERE status = 'open';`);
  await run(db, "EXPLAIN expression index on lower(email)", `
CREATE INDEX idx_tickets_email_lower ON support_tickets (lower(customer_email));
EXPLAIN SELECT ticket_id FROM support_tickets WHERE lower(customer_email) = 'customer42@example.com';`);
}

// 4. conference schema error messages
{
  const db = new PGlite();
  await db.exec(`CREATE TABLE rooms (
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
CREATE TABLE schedule (
  talk_id   INT NOT NULL REFERENCES talks(talk_id) UNIQUE,
  room_id   INT NOT NULL REFERENCES rooms(room_id),
  starts_at TIMESTAMP NOT NULL
);
CREATE TABLE talk_attendees (
  attendee_id INT NOT NULL REFERENCES attendees(attendee_id),
  talk_id     INT NOT NULL REFERENCES talks(talk_id),
  PRIMARY KEY (attendee_id, talk_id)
);`);
  await run(db, "seed conference", `
INSERT INTO rooms (room_id, name, capacity) VALUES (1, 'Main Hall', 400), (2, 'Studio A', 80), (3, 'Studio B', 80);
INSERT INTO speakers (speaker_id, first_name, last_name, email) VALUES (1, 'Rosa', 'Delgado', 'rosa@devisland.dev'), (2, 'Tomas', 'Lindqvist', 'tomas@devisland.dev');
INSERT INTO attendees (attendee_id, first_name, last_name, email, ticket_type) VALUES
 (1, 'Amara', 'Osei', 'amara@devmail.dev', 'vip'),
 (2, 'Diego', 'Fuentes', 'diego@devmail.dev', 'standard'),
 (3, 'Grace', 'Park', 'grace@devmail.dev', 'standard');
INSERT INTO talks (talk_id, title, speaker_id, format) VALUES
 (1, 'Reading query plans like a pro', 1, 'talk'),
 (2, 'Designing schemas that last', 2, 'workshop');
INSERT INTO schedule (talk_id, room_id, starts_at) VALUES (1, 1, TIMESTAMP '2027-03-04 10:00:00'), (2, 3, TIMESTAMP '2027-03-04 13:00:00');
INSERT INTO talk_attendees (attendee_id, talk_id) VALUES (1, 1), (2, 1), (3, 2);`);
  console.log("conference seeded OK");
  try { await db.exec(`INSERT INTO schedule (talk_id, room_id, starts_at) VALUES (2, 2, TIMESTAMP '2027-03-04 15:00:00');`); } catch (e: any) { console.log("double-schedule ERROR:", String(e?.message ?? e)); }
  try { await db.exec(`INSERT INTO schedule (talk_id, room_id, starts_at) VALUES (99, 2, TIMESTAMP '2027-03-04 15:00:00');`); } catch (e: any) { console.log("bad FK ERROR:", String(e?.message ?? e)); }
  try { await db.exec(`INSERT INTO attendees (attendee_id, first_name, last_name, email, ticket_type) VALUES (4, 'No', 'Go', 'no@devmail.dev', 'press');`); } catch (e: any) { console.log("bad check ERROR:", String(e?.message ?? e)); }
  try { await db.exec(`INSERT INTO talk_attendees (attendee_id, talk_id) VALUES (1, 1);`); } catch (e: any) { console.log("dup signup ERROR:", String(e?.message ?? e)); }
  await run(db, "the seat-pressure query", `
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
ORDER BY seats_left;`);
}
