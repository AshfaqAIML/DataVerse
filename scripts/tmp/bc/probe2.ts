import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec("SELECT 1");

async function q(label: string, sql: string) {
  try {
    const res = await db.query<any>(sql);
    console.log(`OK   [${label}] ${JSON.stringify(res.rows)}`);
  } catch (err: any) {
    console.log(`ERR  [${label}] ${String(err?.message ?? err).split("\n")[0]}`);
  }
}

await q("version-row", "SELECT version() AS v;");
await q("current_database", "SELECT current_database() AS d;");
await q("databases", "SELECT datname FROM pg_database ORDER BY oid;");
await q("schemas", "SELECT schema_name FROM information_schema.schemata ORDER BY schema_name;");
await q("create-schema", "CREATE SCHEMA library;");
await q("set-path", "SET search_path TO library;");
await q("current_schema", "SELECT current_schema() AS s;");
await q("create-in-library", "CREATE TABLE shelves (shelf_id INT PRIMARY KEY, label TEXT);");
await q("table-in-public", "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY 1,2;");
await q("pg-tables", "SELECT schemaname, tablename FROM pg_tables WHERE schemaname NOT IN ('pg_catalog','information_schema') ORDER BY 1,2;");
await q("reset-path", "SET search_path TO public;");
await q("pg-describe", `SELECT column_name, data_type, is_nullable FROM information_schema.columns WHERE table_schema = 'library' AND table_name = 'shelves' ORDER BY ordinal_position;`);
await q("multi-query", "SELECT 1 AS a; SELECT 2 AS b;");
