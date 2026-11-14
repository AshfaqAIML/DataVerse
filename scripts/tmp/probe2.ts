import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec("SELECT 1");

async function tryRun(label: string, sql: string) {
  try {
    const stmts = [sql];
    let last: any = null;
    for (const s of stmts) {
      const rs = await db.exec(s);
      for (const r of rs) last = r;
    }
    console.log(`--- ${label}`);
    console.log("  command:", last?.command, "| fields:", JSON.stringify(last?.fields?.map((f: any) => f.name)), "| rowCount:", last?.rows?.length);
  } catch (e: any) {
    console.log(`--- ${label}`);
    console.log("  ERROR:", e.message);
  }
}

await tryRun("create books", `CREATE TABLE books (book_id INT PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL, published DATE, price NUMERIC(8,2) NOT NULL, copies INT NOT NULL DEFAULT 0, is_reference BOOLEAN NOT NULL DEFAULT false)`);
await tryRun("duplicate create", `CREATE TABLE books (book_id INT PRIMARY KEY, title TEXT NOT NULL)`);
await tryRun("insert one", `INSERT INTO books (book_id, title, author, published, price, copies, is_reference) VALUES (1, 'The Long Way Home', 'Ingrid Andersson', DATE '2019-04-12', 14.50, 3, false)`);
await tryRun("insert returning", `INSERT INTO books (book_id, title, author, price) VALUES (2, 'Salt and Stone', 'Marta Kowalska', 11.00) RETURNING *`);
await tryRun("dup pk", `INSERT INTO books (book_id, title, author, price) VALUES (1, 'Dup', 'Dup', 1.00)`);
await tryRun("create schema", `CREATE SCHEMA inventory`);
await tryRun("drop schema", `DROP SCHEMA inventory`);
await tryRun("set search_path", `SET search_path TO inventory`);
await tryRun("union mismatch", `SELECT first_name, last_name FROM (SELECT 1 AS first_name, 2 AS last_name) t UNION SELECT first_name FROM (SELECT 1 AS first_name) u`);
await tryRun("numeric scale", `SELECT 1299.00::numeric(10,2) * 14 AS v, 1299.00::numeric(10,2) / 12 AS w, 2026 - 2021 AS y, 3.5::numeric(3,2) || ' x' AS s`);
await tryRun("select version cmd", `SELECT version()`);
