/**
 * exec-last.ts — throwaway authoring helper (Task SQL-TASK-4).
 * Mimics verify-sql-outputs.ts execLast(): runs a (possibly multi-statement)
 * SQL text against a dataset (or an empty schema when dataset is "scratch"),
 * prints the LAST statement's result as an ExpectShape snippet + command tag.
 *
 * Usage: bun scripts/tmp/exec-last.ts <sql-file> [dataset|scratch]
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, existsSync } from "node:fs";

const file = process.argv[2];
const dataset = process.argv[3] ?? "scratch";
if (!file) {
  console.error("usage: bun scripts/tmp/exec-last.ts <sql-file> [dataset|scratch]");
  process.exit(1);
}
const sql = readFileSync(file, "utf8");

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

// same splitter as the verifier
function splitStatements(sqlText: string): string[] {
  const out: string[] = [];
  let buf = "";
  let i = 0;
  const n = sqlText.length;
  let dollarTag: string | null = null;
  while (i < n) {
    const ch = sqlText[i];
    const two = sqlText.substr(i, 2);
    if (dollarTag) {
      buf += ch;
      if (ch === "$" && sqlText.startsWith(dollarTag, i)) {
        buf += sqlText.slice(i + 1, i + dollarTag.length);
        i += dollarTag.length;
        dollarTag = null;
        continue;
      }
      i++;
      continue;
    }
    if (two === "--") {
      while (i < n && sqlText[i] !== "\n") buf += sqlText[i++];
      continue;
    }
    if (two === "/*") {
      buf += "/*";
      i += 2;
      while (i < n && sqlText.substr(i, 2) !== "*/") buf += sqlText[i++];
      buf += "*/";
      i += 2;
      continue;
    }
    if (ch === "$") {
      const m = sqlText.slice(i).match(/^(\$[A-Za-z_]*\$)/);
      if (m) {
        dollarTag = m[1];
        buf += dollarTag;
        i += dollarTag.length;
        continue;
      }
    }
    if (ch === "'" || ch === '"') {
      const quote = ch;
      buf += ch;
      i++;
      while (i < n) {
        buf += sqlText[i];
        if (sqlText[i] === quote) {
          if (quote === "'" && sqlText[i + 1] === "'") {
            buf += sqlText[i + 1];
            i += 2;
            continue;
          }
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === ";") {
      const t = buf.trim();
      if (t.length > 0) out.push(t);
      buf = "";
      i++;
      continue;
    }
    buf += ch;
    i++;
  }
  const tail = buf.trim();
  if (tail.length > 0) out.push(tail);
  return out;
}

const db = new PGlite();
await db.exec("SELECT 1");
if (dataset !== "scratch") {
  const dsPath = `public/sql-lab/datasets/${dataset}.sql`;
  if (!existsSync(dsPath)) throw new Error(`no dataset: ${dsPath}`);
  await db.exec(readFileSync(dsPath, "utf8"));
}

const stmts = splitStatements(sql);
console.error(`>> ${stmts.length} statement(s)`);
let last: { fields: { name: string }[]; rows: Record<string, unknown>[]; command?: string } | null = null;
try {
  for (const stmt of stmts) {
    const results = await db.exec(stmt);
    for (const r of results) last = r as typeof last;
  }
} catch (err: any) {
  console.error(`ERROR: ${String(err?.message ?? err)}`);
  process.exit(2);
}
if (!last) {
  console.log("(no result — no statements)");
  process.exit(0);
}
const columns = last.fields.map((f) => f.name);
const rows = last.rows.map((r: Record<string, unknown>) => columns.map((c: string) => cell(r[c])));
const tsnip = (s: string) => JSON.stringify(s);
console.log(`result: {`);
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
console.log(`  command: ${JSON.stringify(last.command ?? "?")},`);
console.log(`},`);
console.log(`// ${rows.length} rows on ${dataset}`);
