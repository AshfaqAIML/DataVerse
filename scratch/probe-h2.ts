/**
 * Scratch probe round 2 — money/date format patterns. NOT part of the course.
 */
import { PGlite } from "@electric-sql/pglite";

function canonDate(d: Date): string {
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const date = `${y}-${mo}-${day}`;
  const h = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  if (h === "00" && mi === "00" && s === "00") return date;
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

const probes: Array<[string, string]> = [
  ["money-zero-pattern", `SELECT to_char(63500::numeric, 'FM$999,999,999.00') AS a, to_char(10939.5::numeric, 'FM$999,999,999.00') AS b, to_char(89.25::numeric, 'FM$999,999,999.00') AS c, to_char(-48.20::numeric, 'FM$999,999,999.00') AS d, to_char(0::numeric, 'FM$999,999,999.00') AS e`],
  ["money-mi", `SELECT to_char(-48.20::numeric, 'FM$999,999,999.00MI') AS mi, to_char(-48.20::numeric, 'FML999G999G999D00') AS l_fmt, to_char(63500::numeric, 'FML999G999G999D00') AS l_pos`],
  ["money-literal", `SELECT '$' || to_char(63500::numeric, 'FM999,999.00') AS glued, '$' || to_char(-48.20::numeric, 'FM999,999.00') AS glued_neg`],
  ["pct", `SELECT to_char(0.067 * 100, 'FM990.0') || '%' AS rate1, to_char(0.129 * 100, 'FM990.0') || '%' AS rate2`],
  ["month-label", `SELECT to_char(DATE '2026-11-14', 'Mon YYYY') AS mon_yyyy, to_char(DATE '2026-11-14', 'FMMonth DD, YYYY') AS long_us, to_char(TIMESTAMP '2026-11-14 21:45:10', 'YYYY-MM') AS yyyymm`],
  ["week-label", `SELECT to_char(DATE '2026-11-14', 'ID') AS iso_dow, to_char(DATE '2026-11-14', 'Day') AS padded_day, length(to_char(DATE '2026-11-14', 'Day')) AS day_len, to_char(DATE '2026-11-14', 'FMDay') AS fm_day`],
  ["age-on-patients", `SELECT age(DATE '2026-11-14', DATE '1939-09-25') AS rose, age(DATE '2026-11-14', DATE '2001-01-16') AS felix, extract(year FROM age(DATE '2026-11-14', DATE '1948-02-11')) AS margaret_years`],
  ["stay-days", `SELECT CAST(TIMESTAMP '2024-05-06 14:15:00' AS date) - CAST(TIMESTAMP '2024-05-02 08:40:00' AS date) AS stay_days, TIMESTAMP '2024-05-06 14:15:00' - TIMESTAMP '2024-05-02 08:40:00' AS stay_interval`],
  ["interval-day-bucket", `SELECT extract(day FROM INTERVAL '4 days 05:35:00') AS d, extract(hour FROM INTERVAL '4 days 05:35:00') AS h`],
  ["text-cast-num", `SELECT '42'::integer AS i, '3.14'::numeric AS n, 42::text AS t, CAST('250.00' AS numeric) AS num_from_text`],
];

for (const [name, sql] of probes) {
  try {
    const res = await db.query(sql);
    const cols = res.fields.map((f: { name: string }) => f.name);
    const rows = res.rows.map((r: Record<string, unknown>) => cols.map((c) => cell(r[c])));
    console.log(`\n### ${name}`);
    console.log(`  cols: ${JSON.stringify(cols)}`);
    for (const row of rows) console.log(`  row: ${JSON.stringify(row)}`);
  } catch (err: any) {
    console.log(`\n### ${name}\n  ERROR: ${String(err?.message ?? err)}`);
  }
}
