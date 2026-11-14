import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const db = new PGlite();
await db.exec("SELECT 1");
await db.exec(readFileSync("public/sql-lab/datasets/hr.sql", "utf8"));
const res = await db.query(`SELECT e.employee_id,
       e.email,
       position('@' in e.email) AS at_pos,
       strpos(e.email, '@') AS at_pos_too,
       substr(e.email, 1, position('@' in e.email) - 1) AS handle,
       substring(e.email from position('@' in e.email) + 1) AS domain
FROM employees e
ORDER BY e.employee_id
LIMIT 5;`);
console.log(JSON.stringify(res.rows, null, 1));
