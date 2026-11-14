/**
 * Scratch probe for Part H authoring — NOT part of the course.
 * Prints canonical cells exactly like the verifier does.
 */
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
  const ms = d.getMilliseconds();
  if (h === "00" && mi === "00" && s === "00" && ms === 0) return date;
  let time = `${h}:${mi}:${s}`;
  if (ms !== 0) time += `.${String(ms).padStart(3, "0")}`;
  return `${date} ${time}`;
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
  ["types", `SELECT DATE '2026-11-14' AS a_date, TIMESTAMP '2026-11-14 10:30:00' AS a_timestamp, TIMESTAMPTZ '2026-11-14 10:30:00+00' AS a_timestamptz, INTERVAL '90 minutes' AS an_interval`],
  ["timestamptz-offset", `SELECT TIMESTAMPTZ '2026-11-14 10:30:00+02' AS shifted`],
  ["interval-raw", `SELECT INTERVAL '4 days 05:35:00' AS stay`],
  ["interval-sub", `SELECT TIMESTAMP '2024-05-06 14:15:00' - TIMESTAMP '2024-05-02 08:40:00' AS stay`],
  ["age", `SELECT age(DATE '2026-11-14', DATE '1948-02-11') AS age_val`],
  ["age-text", `SELECT age(DATE '2026-11-14', DATE '1948-02-11')::text AS age_text`],
  ["age-extract", `SELECT extract(year FROM age(DATE '2026-11-14', DATE '1948-02-11')) AS years`],
  ["extract", `SELECT extract(year FROM TIMESTAMP '2026-11-14 21:45:10') AS yr, extract(month FROM TIMESTAMP '2026-11-14 21:45:10') AS mo, extract(hour FROM TIMESTAMP '2026-11-14 21:45:10') AS hr, date_part('dow', TIMESTAMP '2026-11-14 21:45:10') AS dow`],
  ["date-arithmetic", `SELECT DATE '2026-11-14' + INTERVAL '30 days' AS plus30, DATE '2026-11-14' - DATE '2026-01-01' AS days_elapsed, DATE '2026-11-14' - INTERVAL '30 days' AS minus30`],
  ["date-plus-int-on-ts", `SELECT TIMESTAMP '2026-01-13 06:20:00' + INTERVAL '30 days' AS review_on`],
  ["date-trunc", `SELECT date_trunc('day', TIMESTAMP '2026-11-14 21:45:10') AS to_day, date_trunc('week', TIMESTAMP '2026-11-14 21:45:10') AS to_week, date_trunc('month', TIMESTAMP '2026-11-14 21:45:10') AS to_month, date_trunc('year', TIMESTAMP '2026-11-14 21:45:10') AS to_year`],
  ["tochar-date", `SELECT to_char(DATE '2026-11-14', 'YYYY-MM-DD') AS iso, to_char(DATE '2026-11-14', 'Day, DD Month YYYY') AS long_form, to_char(DATE '2026-11-14', 'DY DD Mon YY') AS short_form, to_char(DATE '2026-11-14', 'FMDay, DD FMMonth YYYY') AS fm_long`],
  ["tochar-money", `SELECT to_char(63500::numeric, 'FM$999,999,999.99') AS a, to_char(10939.5::numeric, 'FM$999,999.99') AS b, to_char(89.25::numeric, 'FM$999,999.99') AS c, to_char(-48.20::numeric, 'FM$999,999.99') AS d`],
  ["tochar-pct", `SELECT to_char(0.067::numeric, 'FM9.9%') AS pct1, to_char(0.129::numeric, 'FM9.9%') AS pct2`],
  ["tochar-money-pad", `SELECT to_char(63500::numeric, '$999,999,999.99') AS padded, length(to_char(63500::numeric, '$999,999,999.99')) AS padded_len`],
  ["tochar-gpa", `SELECT to_char(3.9::numeric, 'FM9.00') AS gpa1, to_char(3.82::numeric, 'FM9.00') AS gpa2`],
  ["tochar-text-order", `SELECT to_char(63500::numeric, 'FM$999,999.99') AS big, to_char(92000::numeric, 'FM$999,999.99') AS bigger ORDER BY to_char(63500::numeric, 'FM$999,999.99')`],
  ["to_date", `SELECT to_date('14 Nov 2026', 'DD Mon YYYY') AS parsed_date, to_timestamp('2026-11-14 10:30', 'YYYY-MM-DD HH24:MI') AS parsed_ts`],
  ["cast-spellings", `SELECT CAST('2026-11-14' AS date) AS cast_a_date, '2026-11-14'::date AS shorthand, CAST(42 AS text) AS number_as_text, CAST('42' AS integer) AS text_as_number`],
  ["trim-family", `SELECT btrim('  Amara Osei  ') AS b, length('  Amara Osei  ') AS raw_len, length(btrim('  Amara Osei  ')) AS trimmed_len, initcap(btrim('  amara osei  ')) AS display`],
  ["initcap", `SELECT initcap('vp of engineering') AS vp, initcap(lower('VP of Engineering')) AS roundtrip`],
  ["split-email", `SELECT split_part('amelia.watson@example.com', '@', 1) AS local_part, split_part('amelia.watson@example.com', '@', 2) AS domain, split_part(split_part('amelia.watson@example.com', '@', 1), '.', 2) AS surname_guess`],
  ["position-strpos", `SELECT position(' ' IN 'AeroBook 14 Laptop') AS first_space, strpos('AeroBook 14 Laptop', 'Book') AS book_at, left('AeroBook 14 Laptop', position(' ' IN 'AeroBook 14 Laptop') - 1) AS first_word`],
  ["pad", `SELECT rpad('Executive', 16, '.') AS dotted, lpad('Sales Development Rep', 26) AS aligned, length(lpad('Sales Development Rep', 26)) AS len`],
  ["like-ilike", `SELECT 'Seattle' LIKE 's%' AS strict_s, 'Seattle' ILIKE 's%' AS any_case_s, 'Auralux' LIKE '_uralux' AS underscore_match`],
  ["interval-justify", `SELECT interval '90 minutes' AS ninety, INTERVAL '30 days' AS thirty_days, (TIMESTAMP '2025-03-28 09:00:00' + INTERVAL '5 days') AS readmit_window`],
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

// error probes
const errProbes: Array<[string, string]> = [
  ["err-to_date", `SELECT to_date('2026-13-45', 'YYYY-MM-DD')`],
  ["err-cast", `SELECT CAST('four' AS integer)`],
  ["err-shorthand", `SELECT 'four'::integer`],
  ["err-to_number", `SELECT to_number('N/A', '9999999.99')`],
];
for (const [name, sql] of errProbes) {
  try {
    await db.query(sql);
    console.log(`\n### ${name}\n  (ran cleanly — no error!)`);
  } catch (err: any) {
    console.log(`\n### ${name}\n  ERROR: ${String(err?.message ?? err)}`);
  }
}
