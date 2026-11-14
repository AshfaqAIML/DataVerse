/** Prototype: Part B scratch-lesson blocks (b-03, b-04, b-05) + lab checks. */
import { runLesson } from "../lib";

/* ------------------------------------------------------------------ */
/* b-03 — databases and schemas (scratch)                              */
/* ------------------------------------------------------------------ */
const b03 = [
  {
    label: "b-03 blk A: create a schema and switch to it",
    code: `DROP SCHEMA IF EXISTS library CASCADE;
CREATE SCHEMA library;
SET search_path TO library;`,
  },
  {
    label: "b-03 blk B: where are we now",
    code: `SELECT current_schema() AS schema, current_database() AS database;`,
  },
  {
    label: "b-03 blk C: create a table (lands in library)",
    code: `CREATE TABLE shelves (
  shelf_id  INT PRIMARY KEY,
  label     TEXT NOT NULL
);`,
  },
  {
    label: "b-03 blk D: prove where it landed",
    code: `SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema = 'library';`,
  },
  {
    label: "b-03 blk E: back to public",
    code: `SET search_path TO public;
SELECT current_schema() AS schema;`,
  },
  {
    label: "b-03 blk F: EXPECT ERROR — unqualified name now fails",
    code: `SELECT * FROM shelves;`,
  },
  {
    label: "b-03 blk G: schema-qualified name always works",
    code: `SELECT * FROM library.shelves;`,
  },
];

/* ------------------------------------------------------------------ */
/* b-04 — CREATE TABLE (scratch)                                       */
/* ------------------------------------------------------------------ */
const BOOKS_DDL = `CREATE TABLE books (
  book_id   INT PRIMARY KEY,
  title     TEXT NOT NULL,
  author    TEXT NOT NULL,
  published DATE NOT NULL,
  pages     INT,
  price     NUMERIC(8,2),
  fiction   BOOLEAN NOT NULL DEFAULT false
);`;

const b04 = [
  {
    label: "b-04 blk A: create the books table",
    code: `DROP TABLE IF EXISTS books;
${BOOKS_DDL}`,
  },
  {
    label: "b-04 blk B: read the definition back",
    code: `SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'books';`,
  },
  {
    label: "b-04 blk C: EXPECT ERROR — creating it twice",
    code: `${BOOKS_DDL}`,
  },
  {
    label: "b-04 blk D: a table exists before it has rows",
    code: `SELECT * FROM books;`,
  },
];

/* b-04 lab starter check (runs after the blocks above) */
const b04lab = [
  {
    label: "b-04 LAB starter: authors (self-sufficient)",
    code: `DROP TABLE IF EXISTS authors;
CREATE TABLE authors (
  author_id INT PRIMARY KEY,
  name      TEXT NOT NULL,
  country   TEXT
);
SELECT * FROM authors;`,
  },
];

/* ------------------------------------------------------------------ */
/* b-05 — INSERT (scratch; rebuilds books first)                       */
/* ------------------------------------------------------------------ */
const b05 = [
  {
    label: "b-05 blk A: rebuild the playground",
    code: `DROP TABLE IF EXISTS books;
${BOOKS_DDL}`,
  },
  {
    label: "b-05 blk B: one row, every column named",
    code: `INSERT INTO books (book_id, title, author, published, pages, price, fiction)
VALUES (1, 'The Salt Marsh', 'Mara Ellison', '2021-06-01', 412, 18.99, true);`,
  },
  {
    label: "b-05 blk C: four rows in one statement (one has an apostrophe)",
    code: `INSERT INTO books (book_id, title, author, published, pages, price, fiction)
VALUES
  (2, 'Northern Rail', 'Peter Osei', '2019-03-14', 356, 14.50, true),
  (3, 'Concrete Gardens', 'Livia Ferro', '2022-08-05', 268, 16.00, false),
  (4, 'The Firefly''s Field', 'Jonas Winter', '2020-11-19', 389, 21.00, true),
  (5, 'Storm Season', 'Ada Mensah', '2023-02-27', 301, 12.75, false);`,
  },
  {
    label: "b-05 blk D: read them back",
    code: `SELECT * FROM books;`,
  },
  {
    label: "b-05 blk E: RETURNING",
    code: `INSERT INTO books (book_id, title, author, published, pages, price, fiction)
VALUES (6, 'Maps We Made', 'Irina Petrov', '2018-09-09', 344, 15.50, true)
RETURNING book_id, title, price;`,
  },
  {
    label: "b-05 blk F: EXPECT ERROR — duplicate primary key",
    code: `INSERT INTO books (book_id, title, author, published, pages, price, fiction)
VALUES (1, 'A Duplicate Saga', 'Nobody In Particular', '2024-01-01', 100, 9.99, false);`,
  },
  {
    label: "b-05 blk G: DEFAULT fills the column you skip",
    code: `INSERT INTO books (book_id, title, author, published, pages, price)
VALUES (7, 'Riverlight', 'Sana Iqbal', '2023-01-30', 298, 12.00)
RETURNING book_id, title, fiction;`,
  },
  {
    label: "b-05 blk H: the shelf so far",
    code: `SELECT * FROM books;`,
  },
];

const b05lab = [
  {
    label: "b-05 LAB starter: add your own book",
    code: `INSERT INTO books (book_id, title, author, published, pages, price, fiction)
VALUES (8, 'The Glacier Diaries', 'Noa Bergström', '2024-05-21', 317, 17.25, false)
RETURNING book_id, title, fiction;`,
  },
];

/* ------------------------------------------------------------------ */
/* b-02 — lab tour (ecommerce)                                          */
/* ------------------------------------------------------------------ */
const b02 = [
  {
    label: "b-02 sql EXPECT ERROR: typo column",
    code: `SELECT citty FROM customers;`,
  },
  {
    label: "b-02 LAB 1 starter",
    code: `SELECT * FROM categories;`,
  },
  {
    label: "b-02 LAB 2 starter",
    code: `SELECT name, price FROM products;`,
  },
];

/* ------------------------------------------------------------------ */
/* b-06 — psql (ecommerce lab only)                                     */
/* ------------------------------------------------------------------ */
const b06 = [
  {
    label: "b-06 LAB starter: the SQL behind \\dt",
    code: `SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;`,
  },
];

/* ------------------------------------------------------------------ */
/* b-07 — build a tiny library (scratch, all labs, self-sufficient)     */
/* ------------------------------------------------------------------ */
const REBUILD = `DROP TABLE IF EXISTS loans, members, books;
CREATE TABLE members (
  member_id  INT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name  TEXT NOT NULL,
  joined     DATE NOT NULL
);
CREATE TABLE books (
  book_id  INT PRIMARY KEY,
  title    TEXT NOT NULL,
  author   TEXT NOT NULL
);
INSERT INTO members (member_id, first_name, last_name, joined) VALUES
  (1, 'Ruth', 'Okafor', '2025-04-18'),
  (2, 'Milo', 'Fontaine', '2025-09-02'),
  (3, 'June', 'Parrish', '2026-01-26');
INSERT INTO books (book_id, title, author) VALUES
  (1, 'The Salt Marsh', 'Mara Ellison'),
  (2, 'Concrete Gardens', 'Livia Ferro'),
  (3, 'Maps We Made', 'Irina Petrov'),
  (4, 'Storm Season', 'Ada Mensah');`;

const b07 = [
  {
    label: "b-07 LAB 1 starter: members and books exist",
    code: `${REBUILD}
SELECT * FROM members;`,
  },
  {
    label: "b-07 LAB 2 starter: loans with FKs",
    code: `${REBUILD}
CREATE TABLE loans (
  loan_id   INT PRIMARY KEY,
  member_id INT NOT NULL REFERENCES members(member_id),
  book_id   INT NOT NULL REFERENCES books(book_id),
  borrowed  DATE NOT NULL,
  returned  DATE
);
INSERT INTO loans (loan_id, member_id, book_id, borrowed, returned) VALUES
  (1, 1, 2, '2026-10-05', '2026-10-14'),
  (2, 2, 1, '2026-10-30', '2026-11-09'),
  (3, 3, 3, '2026-11-02', NULL);
SELECT * FROM loans;`,
  },
  {
    label: "b-07 LAB 3 starter: reading the library back",
    code: `${REBUILD}
CREATE TABLE loans (
  loan_id   INT PRIMARY KEY,
  member_id INT NOT NULL REFERENCES members(member_id),
  book_id   INT NOT NULL REFERENCES books(book_id),
  borrowed  DATE NOT NULL,
  returned  DATE
);
INSERT INTO loans (loan_id, member_id, book_id, borrowed, returned) VALUES
  (1, 1, 2, '2026-10-05', '2026-10-14'),
  (2, 2, 1, '2026-10-30', '2026-11-09'),
  (3, 3, 3, '2026-11-02', NULL);
SELECT title, author FROM books;`,
  },
  {
    label: "b-07 LAB 4 starter: FK refusal",
    code: `${REBUILD}
SELECT book_id, title FROM books;`,
  },
];

const run = async (label: string, dataset: string | null, blocks: any[]) => {
  console.log(`\n################ ${label}`);
  await runLesson(dataset, blocks);
};

await run("b-03 (scratch)", null, b03);
await run("b-04 (scratch)", null, [...b04, ...b04lab]);
await run("b-05 (scratch)", null, [...b05, ...b05lab]);
await run("b-02 labs (ecommerce)", "ecommerce", b02);
await run("b-06 lab (ecommerce)", "ecommerce", b06);
await run("b-07 labs (scratch)", null, b07);
