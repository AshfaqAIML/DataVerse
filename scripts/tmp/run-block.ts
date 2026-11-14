/**
 * THROWAWAY authoring helper (Task SQL-TASK-3) — not part of the course.
 * Replicates verify-sql-outputs.ts semantics exactly: loads a dataset (or an
 * empty schema for "scratch"), runs a multi-statement SQL text statement by
 * statement (same splitter), and prints the LAST result as an ExpectShape/
 * SqlResult TS snippet with the canonical cell formatting.
 *
 * Usage: bun scripts/tmp/run-block.ts <sql-file> [dataset|scratch]
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, existsSync } from "node:fs";

const file = process.argv[2];
const dataset = process.argv[3] ?? "scratch";
if (!file || !existsSync(file)) {
  console.error("usage: bun scripts/tmp/run-block.ts <sql-file> [dataset|scratch]");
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
  if (v instanceof Date) return canonDate(v);
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

/* --- same splitter as verify-sql-outputs.ts --- */
function splitStatements(src: string): string[] {
  const out: string[] = [];
  let buf = "";
  let i = 0;
  const n = src.length;
  let dollarTag: string | null = null;
  while (i < n) {
    const ch = src[i];
    const two = src.substr(i, 2);
    if (dollarTag) {
      buf += ch;
      if (ch === "$" && src.startsWith(dollarTag, i)) {
        buf += src.slice(i + 1, i + dollarTag.length);
        i += dollarTag.length;
        dollarTag = null;
        continue;
      }
      i++;
      continue;
    }
    if (two === "--") {
      while (i < n && src[i] !== "\n") buf += src[i++];
      continue;
    }
    if (two === "/*") {
      buf += "/*";
      i += 2;
      while (i < n && src.substr(i, 2) !== "*/") buf += src[i++];
      buf += "*/";
      i += 2;
      continue;
    }
    if (ch === "$") {
      const m = src.slice(i).match(/^(\$[A-Za-z_]*\$)/);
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
        buf += sql[i];
        if (sql[i] === quote) {
          if (quote === "'" && src[i + 1] === "'") {
            buf += src[i + 1];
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
  await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
}

const stmts = splitStatements(sql);
let last: { fields: { name: string }[]; rows: Record<string, unknown>[]; command?: string } | null = null;
for (const stmt of stmts) {
  try {
    const results = await db.exec(stmt);
    for (const r of results as typeof last[]) last = r;
  } catch (err: any) {
    console.log(`ERROR: ${String(err?.message ?? err)}`);
    process.exit(0);
  }
}

if (!last) {
  console.log("(no result)");
} else {
  const columns = last.fields.map((f) => f.name);
  const rows = last.rows.map((r) => columns.map((c) => cell(r[c])));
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
  if (last.command) console.log(`  command: ${JSON.stringify(last.command)},`);
  console.log(`},`);
  console.log(`// ${rows.length} rows on ${dataset} — command: ${last.command ?? "?"}`);
}
