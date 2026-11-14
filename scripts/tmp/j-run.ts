/**
 * Throwaway authoring helper (Part J): execute a multi-statement SQL file
 * exactly the way verify-sql-outputs.ts does (splitStatements + per-stmt
 * db.exec, keep the LAST result) and print the ExpectShape snippet.
 *
 * Usage:
 *   bun scripts/tmp/j-run.ts <file.sql> [dataset|none] [moreFile.sql ...]
 *
 * All files run in order on ONE fresh instance of the dataset (or an empty
 * schema for "none"); the LAST statement of the LAST file is what gets
 * printed. Use earlier files to replay accumulated lesson state.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, existsSync } from "node:fs";

/* ---- copied from verify-sql-outputs.ts (must stay in sync) ---- */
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

function canonCell(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return String(value);
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "boolean") return value ? "true" : "false";
  if (value instanceof Date) return canonDate(value);
  if (typeof value === "string") return value;
  return JSON.stringify(value, (_k, v) => {
    if (typeof v === "bigint") return v.toString();
    if (v instanceof Date) return canonDate(v);
    return v;
  });
}

function normalize(res: {
  fields: { name: string }[];
  rows: Record<string, unknown>[];
  command?: string;
}) {
  const columns = res.fields.map((f) => f.name);
  return {
    columns,
    rows: res.rows.map((r) => columns.map((c) => canonCell(r[c]))),
    command: res.command ?? null,
  };
}

function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let buf = "";
  let i = 0;
  const n = sql.length;
  let dollarTag: string | null = null;
  while (i < n) {
    const ch = sql[i];
    const two = sql.substr(i, 2);
    if (dollarTag) {
      buf += ch;
      if (ch === "$" && sql.startsWith(dollarTag, i)) {
        buf += sql.slice(i + 1, i + dollarTag.length);
        i += dollarTag.length;
        dollarTag = null;
        continue;
      }
      i++;
      continue;
    }
    if (two === "--") {
      while (i < n && sql[i] !== "\n") buf += sql[i++];
      continue;
    }
    if (two === "/*") {
      buf += "/*";
      i += 2;
      while (i < n && sql.substr(i, 2) !== "*/") buf += sql[i++];
      buf += "*/";
      i += 2;
      continue;
    }
    if (ch === "$") {
      const m = sql.slice(i).match(/^(\$[A-Za-z_]*\$)/);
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
          if (quote === "'" && sql[i + 1] === "'") {
            buf += sql[i + 1];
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

/* ---- runner ---- */
const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("usage: bun scripts/tmp/j-run.ts <file.sql> [dataset|none] [more.sql ...]");
  console.error('       first file is SQL; second arg is dataset id or "none"');
  process.exit(1);
}
const sqlFile = files[0];
const datasetArg = files[1] ?? "none";
const extraFiles = files.slice(2);

if (!existsSync(sqlFile)) {
  console.error(`missing file: ${sqlFile}`);
  process.exit(1);
}

const db = new PGlite();
await db.exec("SELECT 1");
if (datasetArg !== "none") {
  await db.exec(readFileSync(`public/sql-lab/datasets/${datasetArg}.sql`, "utf8"));
}

let last: { fields: { name: string }[]; rows: Record<string, unknown>[]; command?: string } | null =
  null;
let error: string | null = null;

const runText = async (text: string) => {
  for (const stmt of splitStatements(text)) {
    const results = await db.exec(stmt);
    for (const r of results) last = r as typeof last;
  }
};

try {
  for (const f of extraFiles) {
    await runText(readFileSync(f, "utf8"));
    last = null; // only the final file's last statement is reported
  }
  await runText(readFileSync(sqlFile, "utf8"));
} catch (err: any) {
  error = String(err?.message ?? err);
}

if (error) {
  console.log(`// ERROR: ${error}`);
} else if (last) {
  const norm = normalize(last);
  const tsnip = (s: string) => JSON.stringify(s);
  console.log(`expected: {`);
  console.log(`  columns: [${norm.columns.map(tsnip).join(", ")}],`);
  if (norm.rows.length === 0) {
    console.log(`  rows: [],`);
  } else {
    console.log(`  rows: [`);
    for (const row of norm.rows) {
      console.log(`    [${row.map((c) => (c === null ? "null" : tsnip(c))).join(", ")}],`);
    }
    console.log(`  ],`);
  }
  console.log(`},`);
  console.log(`// ${norm.rows.length} rows on ${datasetArg} — command: ${norm.command ?? "?"}`);
} else {
  console.log(`// no result (no rows-producing statement)`);
}
