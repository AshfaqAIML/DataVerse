import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
const db = new PGlite();
await db.exec("SELECT 1");
await db.exec(readFileSync("public/sql-lab/datasets/retail.sql", "utf8"));
const res = await db.query(`SELECT po.po_id,
       s.name AS supplier,
       po.expected_on - po.ordered_on AS promised_days,
       s.lead_time_days AS standard_days
FROM purchase_orders po
JOIN suppliers s ON s.supplier_id = po.supplier_id
WHERE po.status <> 'cancelled'
  AND po.expected_on IS NOT NULL
  AND po.expected_on - po.ordered_on > s.lead_time_days
ORDER BY promised_days DESC, po.po_id;`);
console.log(JSON.stringify(res.rows));
