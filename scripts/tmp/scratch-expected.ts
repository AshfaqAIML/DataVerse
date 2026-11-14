/**
 * scratch-expected.ts — throwaway helper for authoring scratch-schema lessons.
 *
 * Runs a file of SQL blocks (separated by lines starting with
 * "-- ==== BLOCK:" on a fresh EMPTY PGlite schema, in order, with state
 * accumulating across blocks (exactly the verifier's lesson semantics),
 * and prints the normalized result of each block's LAST statement as a
 * TS snippet ready to paste into a `result` / `expected` field.
 *
 * If a block's marker line contains "[EXPECT ERROR]", the block is
 * expected to fail and the error message is printed instead.
 *
 * Usage: bun scripts/tmp/scratch-expected.ts path/to/blocks.sql
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const path = process.argv[2];
if (!path) {
  console.error("usage: bun scripts/tmp/scratch-expected.ts <blocks.sql>");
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
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return canonDate(v);
  if (typeof v === "string") return v;
  return JSON.stringify(v);
}

/* Mirrors the verifier's statement splitter. */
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

interface BlockSpec {
  title: string;
  expectError: boolean;
  sql: string;
}

const raw = readFileSync(path, "utf8");
const lines = raw.split("\n");
const blocks: BlockSpec[] = [];
for (const line of lines) {
  const m = line.match(MARKER);
  if (m) {
    blocks.push({ title: m[1].trim(), expectError: /\[EXPECT ERROR\]/.test(m[1]), sql: "" });
  } else if (blocks.length > 0) {
    blocks[blocks.length - 1].sql += line + "\n";
  } else {
    // preamble before the first marker is run as setup on every fresh engine
    blocks.push({ title: "(preamble)", expectError: false, sql: line + "\n" });
  }
}

const db = new PGlite();
await db.exec("SELECT 1"); // materialize initdb
// fresh empty schema, like the verifier's scratch engine
await db.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");

const tsnip = (s: string) => JSON.stringify(s);
for (const block of blocks) {
  const stmts = splitStatements(block.sql);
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
  console.log(`\n===== BLOCK: ${block.title} =====`);
  if (error !== null) {
    console.log(`ERROR MESSAGE: ${error}`);
    continue;
  }
  if (!last) {
    console.log("(no result)");
    continue;
  }
  const columns: string[] = last.fields.map((f: { name: string }) => f.name);
  const rows = (last.rows as Record<string, unknown>[]).map((r) =>
    columns.map((c) => cell(r[c]))
  );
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
  console.log(`  command: ${JSON.stringify(last.command ?? undefined)},`);
  console.log(`},`);
}
