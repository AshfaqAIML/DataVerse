import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec("SELECT 1");

// 1. Does query() accept multiple statements (browser grader path)?
try {
  const r = await db.query("CREATE TABLE t1 (a int); INSERT INTO t1 VALUES (1), (2); SELECT a FROM t1;");
  console.log("MULTI-STMT query() OK:", JSON.stringify(r.rows), "fields:", r.fields.map((f: any) => f.name));
} catch (e: any) {
  console.log("MULTI-STMT query() ERROR:", e.message);
}

// 2. Single DDL via query()
try {
  const r = await db.query("CREATE TABLE t2 (a int primary key, b text not null)");
  console.log("DDL query() OK, command:", r.command, "fields:", JSON.stringify(r.fields));
} catch (e: any) {
  console.log("DDL query() ERROR:", e.message);
}

// 3. version()
try {
  const r = await db.query("SELECT version();");
  console.log("version():", JSON.stringify(r.rows));
} catch (e: any) {
  console.log("version ERROR:", e.message);
}

// 4. CREATE DATABASE
try {
  const r = await db.exec("CREATE DATABASE bookstore;");
  console.log("CREATE DATABASE OK", JSON.stringify(r));
} catch (e: any) {
  console.log("CREATE DATABASE ERROR:", e.message);
}

// 5. current_database / current_schema
try {
  const r = await db.query("SELECT current_database() AS db, current_schema() AS schema;");
  console.log("current:", JSON.stringify(r.rows));
} catch (e: any) {
  console.log("current ERROR:", e.message);
}

// 6. CREATE SCHEMA + use
try {
  await db.exec("CREATE SCHEMA inventory;");
  await db.exec("CREATE TABLE inventory.items (item_id int primary key, name text not null, qty int not null);");
  await db.exec("INSERT INTO inventory.items VALUES (1, 'Carabiner', 40), (2, 'Chalk bag', 12);");
  const r = await db.query("SELECT item_id, name, qty FROM inventory.items ORDER BY item_id;");
  console.log("schema table OK:", JSON.stringify(r.rows));
} catch (e: any) {
  console.log("SCHEMA ERROR:", e.message);
}
