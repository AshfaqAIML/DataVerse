/**
 * compute-part-results.ts — the solo author's accelerator.
 *
 * Authors write sql blocks with the placeholder
 *     result: { columns: [], rows: [] }
 * (and exercises with the same placeholder under `expected:`, and
 * expectError: "COMPUTE") — then this tool executes everything on real
 * PostgreSQL (PGlite) with the same semantics as the verifier
 * (lesson-scoped accumulating state, fresh dataset per lesson) and
 * rewrites the placeholders in DOCUMENT ORDER with the REAL results.
 *
 * Usage: bun scripts/compute-part-results.ts <letter> [--dry]
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, writeFileSync } from "node:fs";
import type {
  Part, Lesson, Block, SqlExercise,
} from "../src/lib/sqlcourse/types";

const letter = process.argv[2]?.toLowerCase();
const dry = process.argv.includes("--dry");
if (!letter) {
  console.error("usage: bun scripts/compute-part-results.ts <letter> [--dry]");
  process.exit(1);
}

const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";
const RESULT_PLACEHOLDER = "result: { columns: [], rows: [] }";
const EXPECTED_PLACEHOLDER = "expected: { columns: [], rows: [] }";
const ERR_PLACEHOLDER = 'expectError: "COMPUTE"';

const instances = new Map<string, PGlite>();
async function engine(dataset: string | null): Promise<PGlite> {
  const key = dataset ?? "__scratch__";
  if (!instances.has(key)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    if (dataset) await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
    instances.set(key, db);
  }
  return instances.get(key)!;
}
async function reset(dataset: string | null): Promise<PGlite> {
  const db = await engine(dataset);
  await db.exec(RESET);
  if (dataset) await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  return db;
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

/* same splitter as the worker */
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

async function execLast(db: PGlite, sql: string): Promise<{ norm: any; error: string | null }> {
  const stmts = splitStatements(sql);
  if (stmts.length === 0) return { norm: null, error: null };
  let last: any = null;
  try {
    for (const stmt of stmts) {
      const results = await db.exec(stmt);
      for (const r of results) last = r;
    }
  } catch (err: any) {
    return { norm: null, error: String(err?.message ?? err) };
  }
  if (!last) return { norm: null, error: null };
  const columns = last.fields.map((f: any) => f.name);
  return {
    norm: {
      columns,
      rows: last.rows.map((r: any) => columns.map((c: string) => cell(r[c]))),
      command: last.command ?? null,
    },
    error: null,
  };
}

function snippet(norm: any, withCommand: boolean): string {
  const tsn = (s: string) => JSON.stringify(s);
  let out = `result: { columns: [${norm.columns.map(tsn).join(", ")}], rows: [`;
  if (norm.rows.length > 0) {
    out += "\n";
    for (const row of norm.rows) {
      out += `        [${row.map((c: string | null) => (c === null ? "null" : tsn(c))).join(", ")}],\n`;
    }
    out += "      ]";
  } else {
    out += "]";
  }
  if (withCommand && norm.command) out += `, command: ${JSON.stringify(norm.command)}`;
  out += " }";
  return out;
}

function expectedSnippet(norm: any): string {
  const tsn = (s: string) => JSON.stringify(s);
  let out = `expected: { columns: [${norm.columns.map(tsn).join(", ")}], rows: [`;
  if (norm.rows.length > 0) {
    out += "\n";
    for (const row of norm.rows) {
      out += `        [${row.map((c: string | null) => (c === null ? "null" : tsn(c))).join(", ")}],\n`;
    }
    out += "      ]";
  } else {
    out += "]";
  }
  out += " }";
  return out;
}

/* ------------------------- main ------------------------- */

const mod = await import(`../src/content/sql/chapters/part-${letter}`);
const part: Part = mod[`SQL_PART_${letter.toUpperCase()}`];
const path = `src/content/sql/chapters/part-${letter}.ts`;
let text = readFileSync(path, "utf8");

let resultIdx = 0; // which RESULT_PLACEHOLDER occurrence we're at
let expectedIdx = 0;
let errIdx = 0;
const problems: string[] = [];

function replaceFirst(hay: string, needle: string, replacement: string): string {
  const idx = hay.indexOf(needle);
  if (idx === -1) return hay;
  return hay.slice(0, idx) + replacement + hay.slice(idx + needle.length);
}

// count existing occurrences to sanity check ordering assumptions
const totalResultPlaceholders = text.split(RESULT_PLACEHOLDER).length - 1;
const totalExpectedPlaceholders = text.split(EXPECTED_PLACEHOLDER).length - 1;
const totalErrPlaceholders = text.split(ERR_PLACEHOLDER).length - 1;
console.log(`placeholders in file: result=${totalResultPlaceholders} expected=${totalExpectedPlaceholders} expectError=${totalErrPlaceholders}`);

for (const lesson of part.lessons) {
  const dataset = lesson.dataset ?? null;
  const db = await reset(dataset);
  for (const block of lesson.blocks) {
    if (block.kind !== "sql" || block.lang === "psql" || block.lang === "text") continue;
    if ((block as any).expectError !== undefined && (block as any).expectError !== "COMPUTE") {
      // already-filled expectError block: execute nothing, nothing to compute
      continue;
    }
    const blockDataset = (block as any).dataset ?? dataset;
    const useDb = blockDataset === dataset ? db : await reset(blockDataset);
    const { norm, error } = await execLast(useDb, (block as any).code);

    if ((block as any).expectError === "COMPUTE") {
      if (!error) {
        problems.push(`${lesson.slug}: expectError block RAN CLEANLY — expected a failure`);
      } else {
        const msg = error.trim();
        text = replaceFirst(text, ERR_PLACEHOLDER, `expectError: ${JSON.stringify(msg)}`);
        errIdx++;
        console.log(`  ${lesson.slug} expectError := ${msg.slice(0, 70)}`);
      }
      continue;
    }
    const hasPlaceholder = (block as any).result &&
      (block as any).result.columns.length === 0 &&
      (block as any).result.rows.length === 0;
    if (error) {
      problems.push(`${lesson.slug} block failed: ${error}`);
      continue;
    }
    if (hasPlaceholder && norm) {
      const withCommand = (!norm.rows.length) && !!norm.command;
      text = replaceFirst(text, RESULT_PLACEHOLDER, snippet(norm, withCommand));
      resultIdx++;
      console.log(`  ${lesson.slug} result := ${norm.rows.length} rows [${norm.columns.join(", ")}]${withCommand ? ` cmd=${norm.command}` : ""}`);
    }
  }
}

for (const ex of part.exercises) {
  if (ex.mode !== "sql") continue;
  const db = await reset(ex.dataset);
  const { norm, error } = await execLast(db, ex.solution ?? "");
  const hasPlaceholder = ex.expected &&
    ex.expected.columns.length === 0 && ex.expected.rows.length === 0;
  if (error) {
    problems.push(`exercise ${ex.id}: solution failed: ${error}`);
    continue;
  }
  if (hasPlaceholder && norm) {
    text = replaceFirst(text, EXPECTED_PLACEHOLDER, expectedSnippet(norm));
    expectedIdx++;
    console.log(`  exercise ${ex.id} expected := ${norm.rows.length} rows [${norm.columns.join(", ")}]`);
  }
}

console.log("");
if (problems.length > 0) {
  console.log("PROBLEMS (fix these, placeholders for them were NOT written):");
  for (const p of problems) console.log("  - " + p);
}
const leftResult = text.split(RESULT_PLACEHOLDER).length - 1;
const leftExpected = text.split(EXPECTED_PLACEHOLDER).length - 1;
const leftErr = text.split(ERR_PLACEHOLDER).length - 1;
console.log(`placeholders remaining: result=${leftResult} expected=${leftExpected} expectError=${leftErr}`);
if (leftResult + leftExpected + leftErr > 0) {
  console.log("(some placeholders were not consumed — check ordering/structure)");
}
if (!dry && problems.length === 0) {
  writeFileSync(path, text);
  console.log(`\nwrote ${path}`);
} else if (!dry) {
  console.log("\nNOT written: fix the problems first (or inspect with --dry).");
} else {
  console.log("\n(dry run — nothing written)");
}
