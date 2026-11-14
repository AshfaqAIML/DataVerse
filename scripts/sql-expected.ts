/**
 * sql-expected.ts — helper for course authors.
 *
 * Runs SQL against a sample dataset on real PostgreSQL (PGlite) and prints
 * the exact ExpectShape TS snippet to paste into an exercise/case-study
 * `expected` field — the same normalization the verifier enforces.
 *
 * Usage:
 *   bun scripts/sql-expected.ts "SELECT ..." ecommerce
 *   bun scripts/sql-expected.ts "$(cat query.sql)" hr
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const sql = process.argv[2];
const dataset = process.argv[3] ?? "ecommerce";
if (!sql) {
  console.error("usage: bun scripts/sql-expected.ts \"<sql>\" [dataset]");
  process.exit(1);
}

function canonDate(d: Date): string {
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const date = `${y}-${mo}-${day}`;
  const h = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  const s = String(d.getUTCSeconds()).padStart(2, "0");
  const ms = d.getUTCMilliseconds();
  if (h === "00" && mi === "00" && s === "00" && ms === 0) return date;
  let time = `${h}:${mi}:${s}`;
  if (ms !== 0) time += `.${String(ms).padEnd(3, "0")}`;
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
await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
const res = await db.query(sql);
const columns = res.fields.map((f: { name: string }) => f.name);
const rows = res.rows.map((r: Record<string, unknown>) => columns.map((c: string) => cell(r[c])));

const tsnip = (s: string) => JSON.stringify(s);
console.log(`expected: {`);
console.log(`  columns: [${columns.map(tsnip).join(", ")}],`);
if (rows.length === 0) {
  console.log(`  rows: [],`);
} else {
  console.log(`  rows: [`);
  for (const row of rows) {
    console.log(`    [${row.map((c) => (c === null ? "null" : tsnip(c))).join(", ")}],`);
  }
  console.log(`  ],`);
}
console.log(`},`);
console.log(`// ${rows.length} rows on ${dataset} — command: ${res.command ?? "?"}`);
