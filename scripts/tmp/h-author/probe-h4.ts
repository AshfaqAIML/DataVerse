import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
await db.exec("SELECT 1");
async function q(label: string, sql: string) {
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f) => f.name);
    console.log(`### ${label}`, JSON.stringify(cols.map((c) => (res.rows[0] as any)[c])));
  } catch (e: any) { console.log(`### ${label}  ERROR: ${e?.message}`); }
}
await q("lpad truncates", `SELECT lpad('checking', 4, '0') AS l4, rpad('savings', 4, '.') AS r4;`);
await q("Day padded", `SELECT to_char(DATE '2026-11-14', 'Day') AS padded, length(to_char(DATE '2026-11-14', 'Day')) AS len;`);
await q("FM no pad", `SELECT to_char(DATE '2026-11-14', 'FMDay') AS fm;`);
await q("interval display", `SELECT TIMESTAMP '2026-11-14 09:30:00' - TIMESTAMP '2026-11-14 07:45:00' AS gap, (TIMESTAMP '2026-11-14 09:30:00' - TIMESTAMP '2026-11-14 07:45:00')::text AS gap_text;`);
