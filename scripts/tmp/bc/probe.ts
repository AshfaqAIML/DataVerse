/**
 * probe.ts — throwaway probe for Part B/C authoring (SQL-TASK-1).
 * Checks command tags, error texts, schema behavior in PGlite.
 */
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec("SELECT 1");

async function tryExec(label: string, sql: string) {
  try {
    const res = await db.exec(sql);
    const r: any = res[res.length - 1];
    console.log(`OK   [${label}] command=${JSON.stringify(r?.command)} cols=${JSON.stringify(r?.fields?.map((f: any) => f.name))} rows=${r?.rows?.length}`);
  } catch (err: any) {
    console.log(`ERR  [${label}] ${String(err?.message ?? err).split("\n")[0]}`);
  }
}

console.log("=== version / db identity ===");
await tryExec("version", "SELECT version();");
await tryExec("current_database", "SELECT current_database();");
await tryExec("current_schema", "SELECT current_schema();");

console.log("\n=== command tags ===");
await tryExec("drop", "DROP TABLE IF EXISTS probe_t;");
await tryExec("create", "CREATE TABLE probe_t (id INT PRIMARY KEY, name TEXT NOT NULL);");
await tryExec("insert1", "INSERT INTO probe_t (id, name) VALUES (1, 'alpha');");
await tryExec("insert-multi", "INSERT INTO probe_t (id, name) VALUES (2, 'beta'), (3, 'gamma');");
await tryExec("returning", "INSERT INTO probe_t (id, name) VALUES (4, 'delta') RETURNING id, name;");
await tryExec("select", "SELECT * FROM probe_t ORDER BY id;");

console.log("\n=== error texts ===");
await tryExec("dup-table", "CREATE TABLE probe_t (id INT);");
await tryExec("dup-pk", "INSERT INTO probe_t (id, name) VALUES (1, 'again');");
await tryExec("notnull", "INSERT INTO probe_t (id, name) VALUES (5, NULL);");
await tryExec("badcol", "SELECT citty FROM probe_t;");
await tryExec("union-cols", "SELECT id, name FROM probe_t UNION SELECT id FROM probe_t;");
await tryExec("union-types", "SELECT id FROM probe_t UNION SELECT name FROM probe_t;");
await tryExec("no-table", "SELECT * FROM nope;");
await tryExec("createdb", "CREATE DATABASE probe_db;");
await tryExec("bad-date", "INSERT INTO probe_t (id, name) VALUES (6, 'x') RETURNING id, name;");
