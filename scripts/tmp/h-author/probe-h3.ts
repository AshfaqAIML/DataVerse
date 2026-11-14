/** probe 3 — error texts and numeric facts (scratch, throwaway) */
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec("SELECT 1");

async function q(label: string, sql: string) {
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f) => f.name);
    console.log(`### ${label}  cols=[${JSON.stringify(cols)}]`);
    for (const r of res.rows) console.log("   ", JSON.stringify(cols.map((c) => (r as any)[c])));
  } catch (e: any) {
    console.log(`### ${label}  ERROR: ${e?.message}`);
  }
}

await q("date + date", `SELECT DATE '2026-11-14' + DATE '2026-11-14';`);
await q("date - date", `SELECT DATE '2026-11-14' - DATE '2026-10-01' AS days;`);
await q("ts - ts", `SELECT TIMESTAMP '2026-11-14 09:30:00' - TIMESTAMP '2026-11-14 07:45:00' AS gap;`);
await q("interval '30'", `SELECT INTERVAL '30';`);
await q("date + interval 30 days", `SELECT DATE '2026-11-14' + INTERVAL '30 days' AS due;`);
await q("42.9::int", `SELECT 42.9::int AS rounds, trunc(42.9)::int AS truncs;`);
await q("split_part 3rd", `SELECT split_part('marcus.chen@example.com', '@', 3) AS third;`);
await q("substring from 0", `SELECT substring('SoundCore' FROM 0 FOR 5) AS from_zero, substring('SoundCore' FROM 1 FOR 5) AS from_one;`);
await q("like on lower", `SELECT 'Amelia' LIKE 'amelia' AS exact_case, 'Amelia' ILIKE 'amelia' AS insensitive;`);
await q("concat single null", `SELECT 'Hello ' || NULL AS op_null, concat('Hello ', NULL) AS fn_null;`);
await q("date_part dow text", `SELECT extract(DOW FROM DATE '2026-11-14') AS nov14_dow, to_char(DATE '2026-11-14', 'Day') AS day_name;`);
await q("nov 14 2026 facts", `SELECT DATE '2026-11-14' - DATE '2026-08-02' AS aug2_to_nov14;`);
await q("tenure facts", `SELECT DATE '2026-11-14' - DATE '2017-01-09' AS amara_days, round((DATE '2026-11-14' - DATE '2017-01-09') / 365.25, 1) AS amara_years;`);
await q("readmission facts", `SELECT DATE '2025-03-19' AS a11_in, DATE '2025-03-23' AS a11_out, DATE '2025-03-28' AS a30_in, DATE '2025-03-28' - DATE '2025-03-23' AS gap_days;`);
