import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
function canonDate(d: Date): string {
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const date = `${y}-${mo}-${day}`;
  const h = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  if (h === "00" && mi === "00" && s === "00" && d.getUTCMilliseconds() === 0) return date;
  return `${date} ${h}:${mi}:${s}`;
}
function cell(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return canonDate(v);
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}
const db = new PGlite();
await db.exec("SELECT 1");
await db.exec(readFileSync("public/sql-lab/datasets/university.sql", "utf8"));
const res = await db.query(`
SELECT major, student, gpa
FROM (SELECT d.code AS major,
             s.first_name || ' ' || s.last_name AS student,
             s.gpa,
             row_number() OVER (PARTITION BY s.major_dept_id ORDER BY s.gpa DESC NULLS LAST) AS rn
      FROM students s
      JOIN departments d ON d.dept_id = s.major_dept_id) ranked
WHERE rn = 1
ORDER BY major;`);
const cols = res.fields.map((f: any) => f.name);
console.log(`[${cols.join(", ")}]`);
for (const r of res.rows) console.log("  ", JSON.stringify(cols.map((c: string) => cell((r as any)[c]))));
