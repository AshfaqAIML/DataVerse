/**
 * jx-run.ts — Part J authoring runner (namespaced under scripts/tmp/jx to
 * avoid clashing with other parallel agents' helpers).
 *
 * Replays a file of SQL blocks against a FRESH PGlite (empty schema, or a
 * loaded sample dataset), with state accumulating across blocks — exactly
 * the verifier's lesson semantics — and prints each block's LAST-statement
 * result as a TS snippet ready to paste into `result` / `expected`.
 *
 * Block separator: a line starting with `-- ==== BLOCK:` (label optional,
 * append ` [ERROR]` to expect that block to fail and print the message).
 *
 * Usage: bun scripts/tmp/jx/jx-run.ts <blocks.sql> [dataset-id]
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, existsSync } from "node:fs";

const path = process.argv[2];
const dataset = process.argv[3] ?? null;
if (!path) {
  console.error("usage: bun jx-run.ts <blocks.sql> [dataset-id]");
  process.exit(1);
}

const MARKER = /^--\s*====\s*BLOCK:\s*(.*)$/;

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
  if (v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return canonDate(v);
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

/* verifier's statement splitter (copied from verify-sql-outputs.ts) */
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

/* ---- parse blocks ---- */
const raw = readFileSync(path, "utf8");
const blocks: { label: string; expectError: boolean; sql: string }[] = [];
let cur: { label: string; expectError: boolean; sql: string } | null = null;
for (const line of raw.split("\n")) {
  const m = line.match(MARKER);
  if (m) {
    if (cur) blocks.push(cur);
    const label = m[1].trim();
    cur = { label, expectError: /\[ERROR\]/.test(label), sql: "" };
  } else {
    if (!cur) cur = { label: "0", expectError: false, sql: "" };
    cur.sql += line + "\n";
  }
}
if (cur) blocks.push(cur);

/* ---- replay ---- */
const db = new PGlite();
await db.exec("SELECT 1");
if (dataset) {
  const dsPath = `public/sql-lab/datasets/${dataset}.sql`;
  if (!existsSync(dsPath)) throw new Error(`no dataset ${dsPath}`);
  await db.exec(readFileSync(dsPath, "utf8"));
}

for (const b of blocks) {
  const stmts = splitStatements(b.sql);
  if (stmts.length === 0) continue;
  let last: any = null;
  let error: string | null = null;
  try {
    for (const stmt of stmts) {
      const results = await db.exec(stmt);
      for (const r of results) last = r;
    }
  } catch (err: any) {
    error = String(err?.message ?? err);
  }
  console.log(`\n======== BLOCK: ${b.label} ========`);
  if (b.expectError) {
    console.log(`ERROR TEXT: ${JSON.stringify(error)}`);
    if (error === null) console.log("  !! expected an error but block ran cleanly");
    continue;
  }
  if (error) {
    console.log(`UNEXPECTED ERROR: ${error}`);
    continue;
  }
  if (!last) {
    console.log("(no result)");
    continue;
  }
  const columns: string[] = last.fields.map((f: { name: string }) => f.name);
  const rows = last.rows.map((r: Record<string, unknown>) => columns.map((c) => cell(r[c])));
  const tsnip = (s: string) => JSON.stringify(s);
  console.log(`result: {`);
  console.log(`  columns: [${columns.map(tsnip).join(", ")}],`);
  if (rows.length === 0) {
    console.log(`  rows: [],`);
  } else {
    console.log(`  rows: [`);
    for (const row of rows) {
      console.log(`    [${row.map((c: string | null) => (c === null ? "null" : tsnip(c))).join(", ")}],`);
    }
    console.log(`  ],`);
  }
  console.log(`},`);
  console.log(`// ${rows.length} rows — command: ${last.command ?? "?"}`);
}
