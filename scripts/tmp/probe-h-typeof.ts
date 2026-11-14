import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec("SELECT 1");
const res = await db.query(`SELECT pg_typeof(DATE '2026-11-14' + 30) AS plus_int,
       pg_typeof(DATE '2026-11-14' + INTERVAL '30 days') AS plus_interval,
       pg_typeof(date_trunc('week', TIMESTAMP '2024-05-02 08:40:00')) AS trunc_type,
       pg_typeof(DATE '2026-11-14' - DATE '2026-10-01') AS minus_type`);
console.log(JSON.stringify(res.rows, null, 1));
