import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const db = new PGlite();
await db.exec("SELECT 1");
await db.exec(readFileSync("public/sql-lab/datasets/hospital.sql", "utf8"));
const res = await db.query(`SELECT pr.prescription_id,
       pr.medication,
       pr.start_date,
       pr.start_date + 30 AS plus_30_int,
       pr.start_date + INTERVAL '30 days' AS plus_30_interval,
       pg_typeof(pr.start_date + 30) AS type_of_int,
       pg_typeof(pr.start_date + INTERVAL '30 days') AS type_of_interval
FROM prescriptions pr
WHERE pr.end_date IS NULL
ORDER BY pr.prescription_id
LIMIT 5;`);
console.log(JSON.stringify(res.rows, null, 1));
