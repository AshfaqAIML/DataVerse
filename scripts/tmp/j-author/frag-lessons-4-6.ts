import type { Lesson } from "@/lib/sqlcourse/types";

export const LESSONS_B: Lesson[] = [
  {
    slug: "j-04",
    title: "Designing a database from scratch",
    minutes: 16,
    summary:
      "A blank page and a paragraph of wants: turn a conference brief into six tables — entities, keys, a junction table for the many-to-many, and constraints that enforce the prose — then prove the design with test inserts and one seat-pressure query.",
    kind: "coding",
    objectives: [
      "Turn a paragraph of requirements into entities, attributes and relationships",
      "Choose primary keys — including the composite key that guards a junction table",
      "Write CREATE TABLE statements whose NOT NULL, UNIQUE, CHECK and REFERENCES constraints enforce the brief",
      "Test a fresh schema by seeding awkward rows and trying to break it on purpose",
      "Answer a business question — seat pressure per talk — with one query over the design you built",
    ],
    why: "For nine parts you have queried databases other people designed. The real job usually starts differently: a paragraph of wants — track rooms, speakers, signups, and do not oversell the workshops — and a blank editor. This lesson walks that exact journey for a one-day conference: nouns become tables, verbs become foreign keys, the many-to-many becomes a junction table, and the promises in the prose become constraints the database enforces at 2 a.m. when nobody is watching. Design is the highest-leverage SQL skill there is: every query you ever write gets easier when the schema underneath it is right.",
    blocks: [
      {
        kind: "text",
        text: "Every database you have queried in this course was designed by someone else — the tables were waiting, keys chosen, relationships fixed. Today nobody has done that work. You are organizing **DevIsland**, a one-day developer conference, and the entire brief is one paragraph of wants: three studios with fixed capacities; two speakers; a few hundred attendees, each with a unique email and a standard or VIP ticket; talks in three formats — talk, workshop, panel — each with exactly one speaker; a schedule that puts a talk in a room at a time (some talks start life unscheduled); and signups, where any attendee can reserve a seat at any talk, because the organizers want to watch **seat pressure**. Your job: turn that paragraph into tables, keys and constraints, prove the design with test inserts — including one that must fail — and answer the seat-pressure question with a single query. No dataset today; everything you see, you build.",
      },
      {
        kind: "steps",
        title: "The design checklist",
        items: [
          "Read the requirements twice. Underline the nouns — room, speaker, attendee, talk — each is a candidate table. Underline the verbs — speaks, is scheduled in, attends — each is a candidate relationship.",
          "Give every table a primary key. Prefer a surrogate (room_id INT PRIMARY KEY) over real-world data; real-world identifiers get UNIQUE instead, so they can change without breaking references.",
          "Cardinality every relationship: one speaker speaks many talks (1:N, a foreign key on the many side); an attendee attends many talks and a talk hosts many attendees (M:N, a junction table whose primary key is the pair).",
          "Split optional facts into their own table when the optionality matters: schedule is separate from talks because not-scheduled-yet is a state worth representing, and UNIQUE (talk_id) makes it at most one slot per talk.",
          "Translate every promise from the prose into a constraint: NOT NULL for required, UNIQUE for one-of, CHECK for value rules, REFERENCES for must-exist.",
          "Write the CREATE TABLE statements parents-first — a foreign key can only reference a table that already exists.",
          "Seed test data that includes the awkward cases, then try to break the schema on purpose before trusting it.",
          "Answer one real requirement with one query. If the query reads naturally, the design is right.",
        ],
      },
      {
        kind: "visual",
        title: "The DevIsland design",
        ascii:
          "speakers -1:N- talks\n" +
          "              |-1:N- talk_attendees -N:1- attendees\n" +
          "              |-1:1- schedule -N:1- rooms",
        caption:
          "Six tables, five relationships, every arrow a foreign key. talk_attendees turns many-to-many into two one-to-manys meeting in the middle; schedule's UNIQUE (talk_id) lets a talk have at most one slot, so unscheduled is representable.",
      },
      {
        kind: "sql",
        title: "Six CREATE TABLEs, parents first",
        code: `CREATE TABLE rooms (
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
);`,
        result: { columns: [], rows: [] },
        explain: [
          "Parents first: rooms, speakers and attendees reference nothing; talks references speakers; schedule references talks and rooms; talk_attendees references attendees and talks. The order is not cosmetic — it is the dependency chain, because a foreign key can only point at a table that already exists.",
          "Every table gets a surrogate primary key — an invented number that identifies the row and never changes. Real-world data like email earns UNIQUE instead: still enforced, but not asked to be immortal.",
          "The prose becomes constraints: CHECK (capacity > 0) means no negative rooms, CHECK (ticket_type IN ('standard','vip')) means no invented ticket tiers, and UNIQUE on schedule(talk_id) means a talk gets at most one slot — which is exactly why schedule lives in its own table rather than as three columns on talks.",
          "talk_attendees has no surrogate key at all: PRIMARY KEY (attendee_id, talk_id) — the pair itself — means Amara can sign up for many talks, a talk can hold many attendees, but the same person can never sign up for the same talk twice.",
        ],
      },
      {
        kind: "sql",
        title: "Seed data — with the awkward cases planted",
        code: `INSERT INTO rooms (room_id, name, capacity) VALUES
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
  (2, 'Designing schemas that last', 2, 'workshop'),
  (3, 'JSONB and arrays in the wild', 1, 'talk'),
  (4, 'Closing panel: the state of SQL', 2, 'panel');
INSERT INTO schedule (talk_id, room_id, starts_at) VALUES
  (1, 1, TIMESTAMP '2027-03-04 10:00:00'),
  (2, 3, TIMESTAMP '2027-03-04 13:00:00'),
  (3, 2, TIMESTAMP '2027-03-04 15:00:00');
INSERT INTO talk_attendees (attendee_id, talk_id) VALUES
  (1, 1), (2, 1), (3, 2);`,
        result: { columns: [], rows: [] },
        explain: [
          "Three rooms, two speakers, three attendees, four talks, three schedule rows, three signups — a conference in miniature. The output is just the INSERT command tags: each statement reports how many rows it added.",
          "Talk 4, the closing panel, is deliberately left off the schedule. The requirements said some talks start life unscheduled, so the test data must contain one — otherwise the design promise is never exercised.",
          "Talk 3 is scheduled but has zero signups — the other awkward case. Both of these rows will earn their keep in the next three blocks.",
        ],
      },
      {
        kind: "sql",
        title: "Trying to book a ghost room",
        code: `INSERT INTO schedule (talk_id, room_id, starts_at)
VALUES (4, 999, TIMESTAMP '2027-03-04 16:00:00');`,
        expectError: "COMPUTE",
        explain: [
          "Room 999 does not exist in rooms, and the foreign key on schedule(room_id) refuses the insert: PostgreSQL reports that the value has no matching row in the parent table.",
          "This is not the design failing — it is the design working. The brief promised no ghost rooms; the constraint enforces the promise at write time, and nobody had to remember to check.",
          "This block is the payoff of constraint-first design: the database polices the data when you are not watching, at 2 a.m., under load, forever.",
        ],
      },
      {
        kind: "sql",
        title: "The requirement, answered: seat pressure",
        code: `SELECT t.title,
       r.name AS room,
       r.capacity,
       count(sa.attendee_id) AS signups,
       r.capacity - count(sa.attendee_id) AS seats_left
FROM talks t
JOIN schedule s ON s.talk_id = t.talk_id
JOIN rooms r ON r.room_id = s.room_id
LEFT JOIN talk_attendees sa ON sa.talk_id = t.talk_id
GROUP BY t.talk_id, t.title, r.name, r.capacity
ORDER BY seats_left;`,
        result: { columns: [], rows: [] },
        explain: [
          "The brief asked to watch seat pressure, and this is the query that answers it: title, room, capacity, signups and seats left, one row per scheduled talk, most pressurized first.",
          "Designing schemas that last — the workshop in Studio B, capacity 80 — has 1 signup and 79 seats left, the tightest room in the building. JSONB and arrays in the wild sits in Studio A with 80 seats and zero signups: count(sa.attendee_id) counts the matches that exist, finds none, and reports an honest 0, so seats_left equals the full 80.",
          "Reading query plans like a pro fills the Main Hall's 400 seats with just 2 signups — 398 free, no pressure at all. ORDER BY seats_left puts the rooms that need attention at the top: exactly what an organizer wants on the morning of the event.",
          "The LEFT JOIN to talk_attendees is doing the quiet work — an inner join would have silently dropped the zero-signup talk, and the organizer would never know it existed.",
        ],
      },
      {
        kind: "sql",
        title: "The same schema, an inner-join lie",
        code: `SELECT t.title, count(sa.attendee_id) AS signups
FROM talks t
JOIN schedule s ON s.talk_id = t.talk_id
JOIN talk_attendees sa ON sa.talk_id = t.talk_id
GROUP BY t.talk_id, t.title
ORDER BY t.title;`,
        result: { columns: [], rows: [] },
        explain: [
          "Same schema, weaker query: both joins are INNER this time, and the output shrinks to two talks — the 2-signup and 1-signup ones.",
          "The inner join to schedule removed talk 4 (unscheduled, no row to match) and the inner join to talk_attendees removed talk 3 (zero signups). The query is legal, runs without a single warning, and lies: it reports a conference with two talks.",
          "This is why the seed data planted those awkward rows on purpose. A schema is proven by the queries it survives — and the difference between this output and the previous one is the entire argument for LEFT JOIN in reporting.",
        ],
      },
      {
        kind: "lab",
        title: "Find the talk with no room yet",
        task:
          "Rebuild DevIsland from a blank schema (the starter does it for you), then find the talks that are still unscheduled — the closing panel is homeless. Then give talk 4 a slot and prove the gap closes.",
        code: `DROP TABLE IF EXISTS talk_attendees, schedule, talks, attendees, speakers, rooms CASCADE;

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
);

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
  (2, 'Designing schemas that last', 2, 'workshop'),
  (3, 'JSONB and arrays in the wild', 1, 'talk'),
  (4, 'Closing panel: the state of SQL', 2, 'panel');
INSERT INTO schedule (talk_id, room_id, starts_at) VALUES
  (1, 1, TIMESTAMP '2027-03-04 10:00:00'),
  (2, 3, TIMESTAMP '2027-03-04 13:00:00'),
  (3, 2, TIMESTAMP '2027-03-04 15:00:00');
INSERT INTO talk_attendees (attendee_id, talk_id) VALUES
  (1, 1), (2, 1), (3, 2);

SELECT t.talk_id,
       t.title
FROM talks t
LEFT JOIN schedule s ON s.talk_id = t.talk_id
WHERE s.talk_id IS NULL
ORDER BY t.talk_id;`,
        hint: "The LEFT JOIN keeps every talk; a NULL schedule side means unscheduled. Book the panel with INSERT INTO schedule (talk_id, room_id, starts_at) VALUES (4, 2, TIMESTAMP '2027-03-04 16:00:00'); — then re-run the SELECT and watch the gap list empty out.",
      },
    ],
    terms: [
      { term: "Entity", definition: "A noun the business needs to remember — a room, a speaker, a talk. Entities become tables; their attributes become columns." },
      { term: "Surrogate key", definition: "A column invented purely to identify a row (room_id INT PRIMARY KEY) instead of reusing real-world data like an email, which can change." },
      { term: "Junction table", definition: "A table whose only job is to resolve many-to-many: one row per pairing, with a composite primary key (attendee_id, talk_id) so the same pairing can never happen twice." },
      { term: "Foreign key constraint", definition: "REFERENCES table(column) — the database refuses values that do not exist in the parent, so ghost rooms and unknown speakers are impossible." },
      { term: "CHECK constraint", definition: "A rule a column's values must satisfy — CHECK (capacity > 0), CHECK (ticket_type IN ('standard','vip')) — enforced on every insert and update." },
    ],
    mistakes: [
      {
        mistake: "Modeling attendees-attend-many-talks with a talk_id column on attendees",
        why: "A foreign key column holds one value, so each attendee could attend exactly one talk — the second signup is forced to overwrite the first, and history is silently destroyed.",
        fix: "Create a junction table talk_attendees with foreign keys to both sides and PRIMARY KEY (attendee_id, talk_id) — one row per pairing.",
      },
      {
        mistake: "Writing CREATE TABLE talks before CREATE TABLE speakers",
        why: "talks.speaker_id REFERENCES speakers(speaker_id), and PostgreSQL refuses to create a foreign key against a table that does not exist yet — the statement errors immediately.",
        fix: "Order the CREATEs parents-first (rooms, speakers, attendees, then talks, schedule, talk_attendees), or add the constraint later with ALTER TABLE ... ADD FOREIGN KEY.",
      },
      {
        mistake: "Seeding only the happy path — every talk scheduled, every talk signed-up",
        why: "The inner-join seat count in this lesson returns two talks instead of three and looks perfectly plausible; without an unscheduled talk and a zero-signup talk in the data, the bug is invisible.",
        fix: "Plant the awkward rows on purpose — one talk with no slot, one talk with no signups — then re-run the report and check it still tells the truth.",
      },
    ],
    takeaways: [
      "Nouns become tables, verbs become foreign keys — read the requirements twice, write the DDL once.",
      "Many-to-many is always two one-to-manys meeting in a junction table whose primary key is the pair.",
      "Constraints are the requirements translated: the database enforces them at write time, every time.",
      "Seed the awkward cases on purpose — the unscheduled talk and the empty workshop are what make queries prove themselves.",
    ],
    quiz: [
      {
        id: "j-04-q1",
        prompt: "Attendees can sign up for many talks, and talks can be attended by many attendees. Which design implements that?",
        options: [
          { text: "A junction table talk_attendees with foreign keys to both sides and PRIMARY KEY (attendee_id, talk_id)", correct: true, feedback: "Exactly — one row per pairing, and the composite key makes a duplicate signup impossible." },
          { text: "A talk_id foreign key column on attendees", correct: false, feedback: "A column holds one value — each attendee could attend only one talk, and the second signup would overwrite the first." },
          { text: "An attendee_id foreign key column on talks", correct: false, feedback: "The mirror image of the same trap: a talk could then have only one attendee." },
          { text: "Storing attendee ids in a TEXT column on talks", correct: false, feedback: "It works until you need a foreign key, a count or a join — comma-separated ids are a file, not a relationship." },
        ],
        explanation: "Many-to-many always resolves the same way: a junction table whose composite primary key is the pair of foreign keys — duplicates impossible, both directions joinable.",
      },
      {
        id: "j-04-q2",
        prompt: "INSERT INTO schedule (talk_id, room_id, starts_at) VALUES (4, 999, TIMESTAMP '2027-03-04 16:00:00') fails. Why?",
        options: [
          { text: "Room 999 does not exist in rooms — the foreign key on schedule(room_id) refuses the insert", correct: true, feedback: "That is the constraint doing exactly what the requirements promised: no ghost rooms." },
          { text: "Talk 4 does not exist in talks", correct: false, feedback: "Talk 4 exists — it is the closing panel, seeded but deliberately unscheduled." },
          { text: "TIMESTAMP values need a time zone to be inserted", correct: false, feedback: "A plain timestamp is perfectly legal; time zones are a type choice, not an insert requirement." },
          { text: "schedule requires every room to be used exactly once", correct: false, feedback: "The UNIQUE constraint sits on talk_id — one slot per talk — not on room_id; rooms can host many talks." },
        ],
        explanation: "Foreign keys are checked at write time: the value must exist in the parent table or the whole statement is refused before any row lands.",
      },
      {
        id: "j-04-q3",
        prompt: "Why does the seat-pressure query LEFT JOIN talk_attendees instead of joining normally?",
        options: [
          { text: "So scheduled talks with zero signups still appear, with count(sa.attendee_id) reporting an honest 0", correct: true, feedback: "The LEFT JOIN keeps the talk row; counting a nullable column from the right side turns no-matches into a real zero." },
          { text: "Because an inner join would be a syntax error here", correct: false, feedback: "It is perfectly legal — it just silently drops zero-signup talks, which is worse than an error." },
          { text: "To make the query faster", correct: false, feedback: "Speed is not the issue; existence is. LEFT JOIN is about which rows survive, not how quickly." },
          { text: "Because talk_attendees has no primary key", correct: false, feedback: "It has one — the composite (attendee_id, talk_id) — and it plays no part in the join choice." },
        ],
        explanation: "In reporting, LEFT JOIN is how you say keep the left side no matter what — and counting a nullable column from the right turns absence into an honest zero.",
      },
    ],
  },
  {
    slug: "j-05",
    title: "Advanced SQL I — UPSERT and MERGE",
    minutes: 14,
    summary:
      "Feeds re-deliver the same rows every night: make INSERT idempotent with ON CONFLICT DO NOTHING and DO UPDATE ... EXCLUDED, collect receipts with RETURNING, and mirror a whole table with MERGE — deletes included.",
    kind: "coding",
    objectives: [
      "Explain why re-running a plain INSERT fails, and what idempotent means for a nightly feed",
      "Skip conflicting rows with ON CONFLICT DO NOTHING",
      "Overwrite them deliberately with ON CONFLICT (target) DO UPDATE ... EXCLUDED",
      "Get a per-row receipt from RETURNING — including the honest empty receipt from DO NOTHING",
      "Mirror a whole source table with MERGE, including WHEN NOT MATCHED BY SOURCE THEN DELETE",
    ],
    why: "Feeds are how data actually arrives: ShopSphere's suppliers send a price list every night, and they do not care that yesterday's list is still sitting in your table. A plain INSERT dies on the first duplicate primary key; a plain UPDATE ignores the new products. What you need is SQL that is idempotent — safe to run twice, safe to run at 3 a.m., safe to re-run after a crash. ON CONFLICT DO NOTHING, DO UPDATE with EXCLUDED, RETURNING receipts, and MERGE turn the feed ran again from an incident into a non-event.",
    blocks: [
      {
        kind: "text",
        text: "ShopSphere's suppliers send price lists every night. Not diffs — *whole lists* — and they neither know nor care that yesterday's list is already sitting in your `prices` table. A plain INSERT runs fine the first night and dies the second: `duplicate key value violates unique constraint \"prices_pkey\"`. A plain UPDATE is wrong in the other direction: it fixes the rows the feed mentions and never notices the brand-new products. What you need is SQL that is **idempotent** — the tenth run leaves the table in exactly the state the feed describes. That is the upsert family: `ON CONFLICT DO NOTHING`, `ON CONFLICT ... DO UPDATE` with `EXCLUDED`, `RETURNING` for receipts, and — when the feed is the whole truth — `MERGE`. No dataset today; you build the feed and the target table yourself.",
      },
      {
        kind: "sql",
        title: "The table the feed will hammer",
        code: `CREATE TABLE prices (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0),
  updated    DATE NOT NULL
);
INSERT INTO prices (product_id, price, updated) VALUES
  (1, 1299.00, DATE '2026-01-10'),
  (2, 2199.00, DATE '2026-01-10'),
  (3,  899.00, DATE '2026-01-10');
SELECT product_id, price FROM prices ORDER BY product_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "The target table: three products with prices and a last-updated date, product_id as the primary key, and CHECK (price > 0) to keep the feed honest.",
          "This is ShopSphere's world in miniature — the catalog table that a supplier's nightly price feed will hammer, every night, forever.",
          "The output is the three-row table: the before picture that every following block will be measured against.",
        ],
      },
      {
        kind: "sql",
        title: "ON CONFLICT DO NOTHING: skip what exists",
        code: `INSERT INTO prices (product_id, price, updated)
VALUES (1, 1199.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING;
SELECT product_id, price FROM prices ORDER BY product_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "The feed says product 1 costs 1199.00 — but product 1 already exists, and a plain INSERT would have died right there on the primary key.",
          "ON CONFLICT (product_id) DO NOTHING catches the collision and skips the row instead of failing. The statement completes; nothing changed.",
          "The SELECT proves it: product 1 still costs 1299.00. This flavor is right when the feed means new products only — existing rows are left strictly alone.",
        ],
      },
      {
        kind: "sql",
        title: "ON CONFLICT DO UPDATE: overwrite with EXCLUDED",
        code: `INSERT INTO prices (product_id, price, updated)
VALUES (1, 1199.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated;
SELECT product_id, price, updated FROM prices ORDER BY product_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "Same statement, different ending: ON CONFLICT (product_id) DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated.",
          "EXCLUDED is the row you tried to insert — the one that lost the conflict. EXCLUDED.price is 1199.00, this feed's value; an unqualified price would mean the row that won, the old 1299.00 still sitting in the table.",
          "The SELECT shows product 1 moved to 1199.00 with updated stamped 2026-11-14, while products 2 and 3 keep their January dates. Insert-or-update — the upsert.",
        ],
      },
      {
        kind: "sql",
        title: "RETURNING: a receipt for the update",
        code: `INSERT INTO prices (product_id, price, updated)
VALUES (2, 2099.00, DATE '2026-11-14')
ON CONFLICT (product_id)
DO UPDATE SET price = EXCLUDED.price, updated = EXCLUDED.updated
RETURNING product_id, price;`,
        result: { columns: [], rows: [] },
        explain: [
          "Add RETURNING product_id, price and the write becomes a query: the block's output is the affected row itself — product 2, now 2099.00.",
          "Without RETURNING you would need a second SELECT to learn what happened — and in a busy feed, a second statement can observe a different state of the world. RETURNING is atomic truth: this row, this statement, this moment.",
        ],
      },
      {
        kind: "sql",
        title: "RETURNING with DO NOTHING: the honest empty receipt",
        code: `INSERT INTO prices (product_id, price, updated)
VALUES (2, 2099.00, DATE '2026-11-14')
ON CONFLICT (product_id) DO NOTHING
RETURNING product_id, price;`,
        result: { columns: [], rows: [] },
        explain: [
          "Same feed row, same RETURNING — but the DO NOTHING branch took over, and the output is empty: zero rows.",
          "That empty result is not a bug; it is the receipt. RETURNING emits one row per row actually inserted or updated, and DO NOTHING did neither.",
          "An application reading this output can tell the difference between updated to 2099.00 and skipped, untouched — without querying the table again.",
        ],
      },
      {
        kind: "sql",
        title: "A conflict target with no arbiter",
        code: `CREATE TABLE stock_notes (note_id INT PRIMARY KEY, sku TEXT, qty INT);
INSERT INTO stock_notes VALUES (1, 'A-1', 10), (2, 'B-2', 20);
INSERT INTO stock_notes (note_id, sku, qty) VALUES (3, 'A-1', 30)
ON CONFLICT (sku) DO UPDATE SET qty = EXCLUDED.qty;`,
        expectError: "COMPUTE",
        explain: [
          "stock_notes has a primary key on note_id — but sku, the column named in ON CONFLICT (sku), has no UNIQUE constraint and no unique index. The seed even contains a genuine sku duplicate: A-1 sits in row 1 and in the row you are inserting, so the conflict is real.",
          "PostgreSQL refuses the statement: there is no unique or exclusion constraint matching the ON CONFLICT specification. The conflict target must be backed by an arbiter — a primary key, a UNIQUE constraint, or a unique index — because that index is the machinery that detects the collision at all.",
          "The fix is on the design side: add UNIQUE (sku) to stock_notes, after which ON CONFLICT (sku) works. Upserts are only ever as good as the constraints beneath them.",
        ],
      },
      {
        kind: "sql",
        title: "MERGE: match a source, update or insert",
        code: `CREATE TABLE price_updates (
  product_id INT PRIMARY KEY,
  price      NUMERIC(10,2) NOT NULL CHECK (price > 0)
);
INSERT INTO price_updates (product_id, price) VALUES
  (1, 1099.00),
  (3,  849.00),
  (4,  399.00);
MERGE INTO prices AS t
USING price_updates AS s
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET price = s.price, updated = DATE '2026-11-14'
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated)
  VALUES (s.product_id, s.price, DATE '2026-11-14');
SELECT product_id, price, updated FROM prices ORDER BY product_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "A bigger problem: the feed is now a table, price_updates, with three rows — an update for product 1, an update for 3, and a brand-new product 4. ON CONFLICT handles rows one at a time; MERGE matches the whole source against the whole target.",
          "WHEN MATCHED THEN UPDATE: products 1 and 3 exist, so their prices become 1099.00 and 849.00, updated stamped 2026-11-14. WHEN NOT MATCHED THEN INSERT: product 4 is new, so it is born at 399.00.",
          "The SELECT shows four rows — three touched by the feed plus product 2, untouched because the feed never mentioned it. Every row now carries the 2026-11-14 stamp except that product 2 got there in an earlier block.",
          "And that last fact is the crack in upsert's armor: product 2 was withdrawn from the feed, but no INSERT ... ON CONFLICT can ever delete it. For that, you need the next block.",
        ],
      },
      {
        kind: "sql",
        title: "MERGE, full sync: delete what the feed dropped",
        code: `MERGE INTO prices AS t
USING price_updates AS s
  ON t.product_id = s.product_id
WHEN MATCHED THEN
  UPDATE SET price = s.price
WHEN NOT MATCHED THEN
  INSERT (product_id, price, updated)
  VALUES (s.product_id, s.price, DATE '2026-11-14')
WHEN NOT MATCHED BY SOURCE THEN
  DELETE;
SELECT product_id, price FROM prices ORDER BY product_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "MERGE grows a third branch: WHEN NOT MATCHED BY SOURCE THEN DELETE — target rows that the source no longer mentions are removed. Product 2 is in prices but not in price_updates, so it goes.",
          "The SELECT confirms it: products 1, 3 and 4 exactly — the table is now a mirror of the feed, not an archive of everything ever fed.",
          "That is the ETL moral, the whole lesson in one sentence: DO NOTHING and DO UPDATE keep everything ever seen; MERGE with BY SOURCE makes the target agree with the source. Never lose a price and the feed is the truth are both legitimate business rules — but they are different systems, and SQL lets you build either one on purpose.",
        ],
      },
    ],
    terms: [
      { term: "UPSERT", definition: "INSERT's conflict-aware form: insert if new, and if the row already exists do something chosen — nothing, or an update. Safe to re-run." },
      { term: "Conflict target", definition: "The column(s) in ON CONFLICT (...) that define what already exists means; it must be backed by a unique or exclusion constraint — the arbiter that detects the collision." },
      { term: "EXCLUDED", definition: "The pseudo-table holding the row you attempted to insert — the one that lost the conflict. EXCLUDED.price is this feed's value." },
      { term: "RETURNING", definition: "A clause that turns a write into a query: it emits the affected rows, so your application gets a receipt without a second SELECT." },
      { term: "MERGE", definition: "The full-sync statement: match a target table against a source, then UPDATE, INSERT or DELETE per branch — including rows that vanished from the source." },
    ],
    mistakes: [
      {
        mistake: "ON CONFLICT (sku) DO UPDATE on a column with no unique constraint",
        why: "The conflict target is the arbiter — PostgreSQL uses a unique or exclusion index to detect the conflict, and with none on sku there is nothing to detect with, so the statement fails.",
        fix: "Target a column with a primary key or UNIQUE constraint, or add one: ALTER TABLE ... ADD CONSTRAINT ... UNIQUE (sku).",
      },
      {
        mistake: "DO UPDATE SET price = 1199.00 — copying the feed's literal into the statement",
        why: "It works tonight and lies forever after: tomorrow's feed also sets 1199.00 no matter what it actually says, and the mismatch is invisible in the logs.",
        fix: "Reference EXCLUDED.price — the value this feed tried to insert — so the statement updates with whatever arrives, forever.",
      },
      {
        mistake: "Expecting INSERT ... ON CONFLICT to remove rows the feed stopped sending",
        why: "Upserts only touch rows the feed mentions; a withdrawn product simply never appears again, yet stays in the table with a healthy-looking old price.",
        fix: "When the feed is the full truth, use MERGE with WHEN NOT MATCHED BY SOURCE THEN DELETE — the only branch that can remove target rows.",
      },
    ],
    takeaways: [
      "ON CONFLICT turns INSERT from a once-only statement into a feed-safe one — idempotent by design.",
      "EXCLUDED is the row that lost the conflict; the unqualified column is the row that won — mix them up and you overwrite today with yesterday.",
      "RETURNING is your receipt: one row per insert-or-update, and an honest zero rows from DO NOTHING.",
      "When the feed is the whole truth, MERGE ... WHEN NOT MATCHED BY SOURCE THEN DELETE makes the table a mirror, not an archive.",
    ],
    quiz: [
      {
        id: "j-05-q1",
        prompt: "Inside ON CONFLICT (product_id) DO UPDATE SET price = EXCLUDED.price — what is EXCLUDED?",
        options: [
          { text: "The row this statement tried to insert — the one that lost the conflict", correct: true, feedback: "EXCLUDED.price is the feed's value; the unqualified price is the row that won, already in the table." },
          { text: "The row already stored in prices", correct: false, feedback: "That is the target row — you reach it with the plain column name, like SET price = prices.price for the old value." },
          { text: "Every row the statement skipped", correct: false, feedback: "There is no skipped-set here — EXCLUDED is exactly the conflicting candidate row." },
          { text: "A keyword for deleting the losing row", correct: false, feedback: "Nothing is deleted — EXCLUDED is just a name for the incoming row, waiting to be read." },
        ],
        explanation: "Think of it as winner and loser: the table row is addressed by bare column names, the rejected insert row by EXCLUDED.column — DO UPDATE is where the two finally meet.",
      },
      {
        id: "j-05-q2",
        prompt: "ON CONFLICT (sku) fails with there is no unique or exclusion constraint matching the ON CONFLICT specification. What is missing?",
        options: [
          { text: "A unique constraint or index on sku — the arbiter that detects the conflict", correct: true, feedback: "Without an index on the target, PostgreSQL has no way to notice two rows claiming the same sku." },
          { text: "The VALUES list needs more columns", correct: false, feedback: "The statement's shape is fine; the failure is about the schema, not the column list." },
          { text: "ON CONFLICT only works on primary keys, and sku is not one", correct: false, feedback: "Any primary key, UNIQUE constraint or exclusion constraint works — sku simply has none of them." },
          { text: "A WHERE clause before DO UPDATE", correct: false, feedback: "A WHERE on the update branch is optional refinement; the error would be identical with or without it." },
        ],
        explanation: "The conflict target must name a constraint that guarantees uniqueness — that index is the machinery that detects the collision in the first place.",
      },
      {
        id: "j-05-q3",
        prompt: "The feed is the complete truth and product 2 has been withdrawn from it. Your nightly job runs INSERT ... SELECT ... ON CONFLICT DO UPDATE. What happens to product 2?",
        options: [
          { text: "Nothing — upserts never delete; you need MERGE with WHEN NOT MATCHED BY SOURCE THEN DELETE", correct: true, feedback: "Rows the feed never mentions are simply never touched — removal is a separate, deliberate branch." },
          { text: "It is deleted automatically", correct: false, feedback: "No INSERT variant deletes rows; that is precisely the gap MERGE was standardized to fill." },
          { text: "The statement errors because a row is missing from the feed", correct: false, feedback: "Absent rows are not an error — they are just silence, which is exactly the problem." },
          { text: "Its price is set to NULL", correct: false, feedback: "Nothing writes to the row at all — it keeps its old price and old date, looking alive forever." },
        ],
        explanation: "The ETL moral: DO NOTHING and DO UPDATE keep everything ever seen; only MERGE's BY SOURCE branch can make the target agree with the source when the source shrinks.",
      },
    ],
  },
  {
    slug: "j-06",
    title: "Advanced SQL II — JSON, arrays and set mastery",
    minutes: 14,
    summary:
      "The finale: stack results with UNION, UNION ALL, INTERSECT and EXCEPT to find returners and the quietly-lapsed, then meet jsonb and text[] — ->, ->>, @> containment, jsonb_build_object, = ANY, array_agg and unnest — and close the course with where to go next.",
    kind: "coding",
    objectives: [
      "Stack and compare query results with UNION, UNION ALL, INTERSECT and EXCEPT",
      "Drill into jsonb with -> (stay jsonb) and ->> (get text) — and know why the difference bites in WHERE",
      "Filter documents with the @> containment operator and build new ones with jsonb_build_object",
      "Work with text[] arrays: test membership with = ANY, aggregate with array_agg, explode with unnest",
    ],
    why: "The last two superpowers, and both answer the same complaint: the data does not arrive shaped like your tables. Real questions often need answers stitched from two populations that never met — everyone who ordered or reviewed, the buyers who came back, the customers who quietly left — and that is set operations: UNION, UNION ALL, INTERSECT, EXCEPT. And real columns are no longer always neat scalars: product specs arrive as nested JSON, tags arrive as arrays, and PostgreSQL stores both natively — jsonb and text[] — with operators to drill in, filter and rebuild. This is modern SQL: relational where it fits, document-shaped where it must be.",
    blocks: [
      {
        kind: "text",
        text: "Two superpowers in one finale, and both answer the same complaint: *the data does not come shaped like my tables.* First, **set operations** — `UNION`, `UNION ALL`, `INTERSECT`, `EXCEPT` — which stitch query results together when the answer lives across two populations: who came back, who left quietly. Then **jsonb and text[]** — PostgreSQL's native types for document-shaped and stack-shaped data — with operators to drill in (`->`, `->>`), to filter (`@>` containment, `= ANY`), and to build (`jsonb_build_object`, `array_agg`). ShopSphere supplies the customers; Trailhead Outdoors supplies the messy gear catalog. This lesson's blocks run on different databases — watch each block's label.",
      },
      {
        kind: "sql",
        title: "UNION vs UNION ALL: who, versus how many events",
        dataset: "ecommerce",
        code: `SELECT (SELECT count(*) FROM (
          SELECT customer_id FROM orders
          WHERE order_date >= DATE '2026-01-01'
          UNION
          SELECT customer_id FROM reviews
          WHERE created_at >= DATE '2026-01-01'
        ) AS u_dedupe) AS distinct_customers,
       (SELECT count(*) FROM (
          SELECT customer_id FROM orders
          WHERE order_date >= DATE '2026-01-01'
          UNION ALL
          SELECT customer_id FROM reviews
          WHERE created_at >= DATE '2026-01-01'
        ) AS u_all) AS all_rows;`,
        result: { columns: [], rows: [] },
        explain: [
          "Two counts in one result: distinct_customers uses UNION, all_rows uses UNION ALL — the same two queries underneath, one operator apart.",
          "The top half is everyone who ordered in 2026 plus everyone who reviewed in 2026. UNION deduplicates the stack, so a customer who did both is counted once: the number of distinct humans.",
          "UNION ALL keeps every row, so all_rows is the bigger number — the same people, counted once per 2026 order and once per 2026 review. The gap between the two counts is exactly the repeats.",
          "Rule of thumb: UNION when the question is who; UNION ALL when the question is how many events — or when you know the sets are disjoint and want the cheaper plan.",
        ],
      },
      {
        kind: "sql",
        title: "INTERSECT: the customers who came back",
        dataset: "ecommerce",
        code: `SELECT customer_id FROM orders WHERE order_date < DATE '2025-01-01'
INTERSECT
SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01'
ORDER BY customer_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "Both halves come from the same table this time: customers who bought before 2025 above, customers who bought in 2026 below. INTERSECT keeps only the customer_ids in both — the returners, back after a year or more away.",
          "Like UNION, INTERSECT deduplicates: one row per customer, no matter how many orders sit on each side of the operator.",
          "The ORDER BY applies to the whole result — set operations output an unordered set, so the final ordering is yours to add.",
        ],
      },
      {
        kind: "sql",
        title: "EXCEPT: the customers who quietly left",
        dataset: "ecommerce",
        code: `SELECT c.first_name || ' ' || c.last_name AS customer
FROM (SELECT customer_id FROM orders
      WHERE order_date >= DATE '2025-01-01' AND order_date < DATE '2026-01-01'
      EXCEPT
      SELECT customer_id FROM orders WHERE order_date >= DATE '2026-01-01') AS s
JOIN customers c ON c.customer_id = s.customer_id
ORDER BY c.customer_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "EXCEPT keeps what is in the first set but not in the second: bought during 2025, silent all of 2026 — the quietly lapsed, ShopSphere's at-risk list, with names attached.",
          "The set operation runs first inside the subquery; its result is then joined to customers for the names. Set operations compose like any subquery — they are not a special mode.",
          "Notice what the three operators give you together: new versus returning versus lapsed, one operator per population — no DISTINCT, no OR-chain, no window-function gymnastics.",
        ],
      },
      {
        kind: "sql",
        title: "A table with a jsonb column and a text[] column",
        code: `DROP TABLE IF EXISTS gear CASCADE;
CREATE TABLE gear (
  gear_id  INT PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  specs    JSONB NOT NULL,
  tags     TEXT[] NOT NULL
);
INSERT INTO gear VALUES
 (1, 'TerraLight 30 Pack',  'packs',   '{"weight_g": 890, "color": "orange", "waterproof": true, "materials": {"body": "ripstop", "frame": "alloy"}}', ARRAY['ultralight','rain']),
 (2, 'NimbusShell Jacket',  'apparel', '{"weight_g": 320, "color": "blue", "waterproof": true, "materials": {"body": "nylon"}}', ARRAY['rain','packable']),
 (3, 'BaseCamp Stove',      'camp',    '{"weight_g": 1200, "color": "silver", "fuel": "gas", "materials": {"body": "steel"}}', ARRAY['car-camping']);
SELECT name,
       specs -> 'materials'  AS materials_jsonb,
       specs ->> 'materials' AS materials_text,
       specs -> 'color'      AS color_jsonb,
       specs ->> 'color'     AS color_text,
       tags
FROM gear
ORDER BY gear_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "Trailhead Outdoors' catalog, redesigned: fixed columns (name, category) for what every product has, one jsonb column specs for what only some have, and a text[] column tags for labels that stack.",
          "jsonb — not json — is the type that matters: it stores the document parsed and normalized, whitespace gone, keys reordered, which is what makes operators, comparisons and indexes possible. Plain json keeps the original text and can do almost none of this.",
          "materials_jsonb and materials_text print identically — but -> returns jsonb, which chains (specs -> 'materials' ->> 'body' drills on to 'ripstop' as text), while ->> returns text and stops. The difference is the type, and you see it plainly on scalars:",
          "color_jsonb is \"orange\" — a jsonb string, quotes and all — while color_text is orange, plain text. That quote difference is why filtering on scalars needs ->>: specs ->> 'color' = 'orange' matches, while specs -> 'color' = 'orange' is not even a valid comparison of like with like.",
          "And tags renders as {ultralight,rain} — an array: one column, many values, no junction table required.",
        ],
      },
      {
        kind: "sql",
        title: "Containment (@>) and jsonb_build_object",
        code: `SELECT jsonb_build_object(
         'item', name,
         'weight_g', specs -> 'weight_g',
         'tags', to_jsonb(tags)
       ) AS listing
FROM gear
WHERE specs @> '{"waterproof": true}'::jsonb
ORDER BY gear_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "The WHERE uses @>, containment: does specs contain the fragment {\"waterproof\": true}? The TerraLight and the NimbusShell do; the BaseCamp Stove has fuel but no waterproof key, so it is out. The two listings in the output are the answer to the containment question.",
          "Containment beats key-by-key equality: it checks a whole fragment in one operator, works at any nesting depth, and — unlike ->> comparisons — it is the operator a GIN index can accelerate.",
          "jsonb_build_object assembles a fresh document per row: item from the name column, weight_g drilled out of specs with -> (staying jsonb, so 890 remains a number), and tags converted from a text[] array to a jsonb array by to_jsonb.",
          "That is the full loop — SQL reading documents (->, ->>, @>) and SQL writing them (jsonb_build_object, to_jsonb): a relational database that speaks JSON when the data insists on it.",
        ],
      },
      {
        kind: "sql",
        title: "= ANY: membership in an array",
        code: `SELECT name, tags FROM gear WHERE 'rain' = ANY (tags) ORDER BY gear_id;`,
        result: { columns: [], rows: [] },
        explain: [
          "'rain' = ANY (tags) asks: does the tags array contain 'rain'? ANY is the array-side of IN — the value on the left, the array on the right.",
          "Two rows match: the TerraLight 30 Pack (ultralight, rain) and the NimbusShell Jacket (rain, packable). The BaseCamp Stove, tagged only car-camping, stays out.",
          "The mistakes this replaces are worth naming: 'rain' IN tags errors because IN wants a list of scalars or a subquery, and tags = 'rain' compares a whole array to one text value. An array column needs = ANY — or the containment form tags @> ARRAY['rain'].",
        ],
      },
      {
        kind: "sql",
        title: "unnest and array_agg: the tag census",
        code: `SELECT tag,
       count(*) AS items,
       array_agg(name ORDER BY gear_id) AS gear_names
FROM (SELECT name, gear_id, unnest(tags) AS tag FROM gear) AS t
GROUP BY tag
ORDER BY tag;`,
        result: { columns: [], rows: [] },
        explain: [
          "unnest explodes each tags array into one row per element — the subquery turns 3 gear rows into 4 tag rows — and from there it is plain GROUP BY: every tag, and how many items carry it.",
          "array_agg is unnest's mirror image: it collects values back into an array, one array per group. The rain group collects both the TerraLight and the NimbusShell; car-camping, packable and ultralight each collect a single name.",
          "This tag census is a real query pattern — labels in, counted and listed categories out — and it shows off the round trip: arrays exist so one column can hold many values, and unnest exists so GROUP BY can still see inside.",
        ],
      },
      {
        kind: "steps",
        title: "Closing the course: the path from a-01 to here",
        items: [
          "Look how far the road actually went. a-01 opened with what a database even is; since then you have learned to select and filter, to join tables honestly, to group and aggregate, to write functions over text and dates, to design a schema from a blank page, and — this part — to sync feeds and reshape documents. That is not a tutorial you finished. That is a working skill set.",
          "The case studies (#/sql/cases) are the next room: six businesses — ShopSphere's store, Meridian Trust's branch bank, the hospital, the university, the retailer, the HR desk — each with real questions and no bolded answers. Go be the analyst.",
          "The SQL lab (#/sql/lab) stays open: a live editor connected to every sample database. Keep your hands on the keys — a week without queries and the fluency starts to fade.",
          "Be honest about what is next, because this course was honest with you: correctness came first here, and it should have. Performance at scale is its own study — EXPLAIN ANALYZE to read what the planner chose, indexes beyond the primary key, and partitioning when tables grow past comfort.",
          "Master psql, the tool professionals actually live in: \\d to inspect schema, \\copy to move data, \\timing to measure. Fluency in the terminal is a quiet superpower.",
          "And then build one real thing of your own: a schema for something you care about, fed by something messy. The graduation that matters is the first query you write that nobody assigned.",
          "You earned this. Ten parts, six databases, and every error message along the way was a lesson too. Congratulations — go ask a database something worth asking.",
        ],
      },
    ],
    terms: [
      { term: "Set operation", definition: "An operator that combines two query results: UNION (all rows, deduplicated), UNION ALL (all rows, as-is), INTERSECT (in both), EXCEPT (in the first, not the second)." },
      { term: "jsonb", definition: "PostgreSQL's parsed, normalized binary JSON type — operators, comparisons and indexes all work. Plain json keeps the original text and little else." },
      { term: "Containment (@>)", definition: "The jsonb operator asking does the left document contain the right fragment — specs @> '{\"waterproof\": true}' matches any document carrying that exact pair." },
      { term: "ANY", definition: "The array membership comparison: 'rain' = ANY (tags) is true when tags contains 'rain' — the array-side form of IN." },
      { term: "unnest", definition: "The function that expands an array into rows — one row per element — so GROUP BY and joins can see inside it. array_agg is its mirror, collecting rows back into an array." },
    ],
    mistakes: [
      {
        mistake: "Writing UNION when the question is how many events",
        why: "UNION deduplicates the combined result, so a customer with three 2026 orders and a review collapses into one row — the count silently answers how many people instead.",
        fix: "Use UNION ALL for concatenation and event counts; reserve UNION for questions about the distinct members of a population.",
      },
      {
        mistake: "Filtering with specs -> 'color' = 'orange'",
        why: "-> returns jsonb — the value \"orange\" with its quotes — and PostgreSQL has no jsonb = text operator, so the comparison itself is invalid and the query fails.",
        fix: "Use ->> to unwrap scalars to text: specs ->> 'color' = 'orange'.",
      },
      {
        mistake: "'rain' IN tags on a text[] column",
        why: "IN compares a value against a list of scalar expressions or a subquery; an array column is a single array value, not a list, so PostgreSQL raises an operator error.",
        fix: "Use the array form: 'rain' = ANY (tags), or containment: tags @> ARRAY['rain'].",
      },
      {
        mistake: "Declaring the column JSON instead of JSONB",
        why: "json stores the document as its original text — key order and whitespace preserved, no containment operator, no indexing, almost no tooling.",
        fix: "Use jsonb: parsed, normalized, operator-rich and indexable. Keep json only for the rare case a document must round-trip byte-for-byte.",
      },
    ],
    takeaways: [
      "UNION deduplicates, UNION ALL concatenates — the counts differ by exactly the repeats, so pick per question.",
      "-> stays jsonb and chains; ->> unwraps to text and stops — scalars in WHERE belong to ->>.",
      "@> asks does this document contain that fragment — one operator, any depth, and the one an index can help with.",
      "Arrays round-trip: = ANY asks membership, array_agg collects, unnest explodes — and then it is just rows again.",
    ],
    quiz: [
      {
        id: "j-06-q1",
        prompt: "You count (SELECT customer_id FROM orders_2026 UNION SELECT customer_id FROM reviews_2026) and then the same two queries with UNION ALL. What is always true?",
        options: [
          { text: "The UNION ALL count is greater than or equal to the UNION count — the gap is every duplicated customer_id", correct: true, feedback: "UNION deduplicates the stack; UNION ALL keeps one row per underlying row, repeats included." },
          { text: "The UNION count is greater", correct: false, feedback: "Deduplication can only remove rows, never add them — UNION can never out-count UNION ALL." },
          { text: "They are always equal", correct: false, feedback: "Equal only when no customer appears in both sets or twice within one — a coincidence, not a law." },
          { text: "UNION ALL fails when the two queries return different column counts", correct: false, feedback: "Both operators require compatible columns — that rule is shared, not a difference between them." },
        ],
        explanation: "Pick by question: UNION for how many people, UNION ALL for how many events — the operators differ by exactly the deduplication step.",
      },
      {
        id: "j-06-q2",
        prompt: "SELECT name FROM gear WHERE specs -> 'color' = 'orange' — what happens?",
        options: [
          { text: "An error: -> returns jsonb and there is no jsonb = text operator — use ->> to unwrap the scalar", correct: true, feedback: "'orange' on the right is text; the jsonb on the left cannot be compared to it with =." },
          { text: "It returns the orange gear", correct: false, feedback: "It never gets that far — the comparison itself is invalid, and PostgreSQL refuses loudly." },
          { text: "It returns no rows, silently", correct: false, feedback: "A silent empty result would be worse — but PostgreSQL stops you before that, at the operator." },
          { text: "It works, because ->> and -> are interchangeable in WHERE", correct: false, feedback: "They are not: -> keeps jsonb, ->> unwraps to text — only ->> compares cleanly to a text literal." },
        ],
        explanation: "The two arrows differ by return type: -> gives jsonb (chainable), ->> gives text (terminal). The quoted jsonb string \"orange\" is not the text orange — and = will not pretend otherwise.",
      },
      {
        id: "j-06-q3",
        prompt: "tags is a text[] column. Which WHERE clause finds the gear tagged 'rain'?",
        options: [
          { text: "WHERE 'rain' = ANY (tags)", correct: true, feedback: "ANY compares the left value against every element of the right array — the array-side form of IN." },
          { text: "WHERE 'rain' IN tags", correct: false, feedback: "IN wants a list of scalar expressions or a subquery; an array column is neither, so PostgreSQL raises an operator error." },
          { text: "WHERE tags = 'rain'", correct: false, feedback: "That compares the whole array to one text value — an array equals an array, never a scalar." },
          { text: "WHERE tags LIKE '%rain%'", correct: false, feedback: "LIKE is a scalar text operator; against an array it is a type error — and even on text it would match 'training' too." },
        ],
        explanation: "Arrays have their own comparison forms: 'rain' = ANY (tags) for membership, tags @> ARRAY['rain'] for containment — both idiomatic, both indexable.",
      },
    ],
  },
];
