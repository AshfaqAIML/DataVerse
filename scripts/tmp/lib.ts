/**
 * Scratch helper for the Part D / Part E author — mirrors the verifier's
 * execution semantics exactly (statement splitting, last-statement result,
 * canonical cells, per-block dataset resets, state accumulation within a
 * lesson). Throwaway tooling: NOT part of the course.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, existsSync } from "node:fs";

export interface TBlock {
  label: string;
  code: string;
  /** dataset override; null = scratch (empty schema) */
  dataset?: string | null;
  expectError?: boolean;
}

const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";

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

const instances = new Map<string, PGlite>();

function datasetSQL(id: string): string {
  const path = `public/sql-lab/datasets/${id}.sql`;
  if (!existsSync(path)) throw new Error(`Dataset file missing: ${path}`);
  return readFileSync(path, "utf8");
}

async function engine(dataset: string | null): Promise<PGlite> {
  const key = dataset ?? "__scratch__";
  if (!instances.has(key)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    if (dataset) await db.exec(datasetSQL(dataset));
    instances.set(key, db);
  }
  return instances.get(key)!;
}

async function reset(dataset: string | null): Promise<PGlite> {
  const db = await engine(dataset);
  await db.exec(RESET);
  if (dataset) await db.exec(datasetSQL(dataset));
  return db;
}

export async function runLesson(
  lessonDataset: string | null,
  blocks: TBlock[]
) {
  const db = await reset(lessonDataset);
  const tsnip = (s: string) => JSON.stringify(s);
  for (const block of blocks) {
    const blockDataset = block.dataset !== undefined ? block.dataset : lessonDataset;
    const useDb = blockDataset === lessonDataset ? db : await reset(blockDataset ?? null);
    const stmts = splitStatements(block.code);
    let last: any = null;
    let error: string | null = null;
    try {
      for (const stmt of stmts) {
        const results = await useDb.exec(stmt);
        for (const r of results) last = r;
      }
    } catch (err: any) {
      error = String(err?.message ?? err);
    }
    console.log(`\n===== ${block.label} =====`);
    if (error) {
      console.log(`ERROR: ${error}`);
      continue;
    }
    if (!last) {
      console.log("(no result)");
      continue;
    }
    const columns: string[] = last.fields.map((f: any) => f.name);
    const rows = last.rows.map((r: any) => columns.map((c: string) => canonCell(r[c])));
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
    console.log(`},`);
    console.log(`// ${rows.length} rows — command: ${last.command ?? "?"}`);
  }
}
