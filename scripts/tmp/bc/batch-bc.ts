/**
 * batch-bc.ts — run a list of labeled single-statement solutions against the
 * right dataset, printing ExpectShape snippets (same normalization as
 * sql-expected.ts / the verifier / the browser grader). One engine per
 * dataset, freshly seeded once.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

interface Job {
  id: string;
  dataset: string;
  sql: string;
}

const jobs: Job[] = JSON.parse(readFileSync(process.argv[2], "utf8"));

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

const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";
const engines = new Map<string, PGlite>();
const datasetText = new Map<string, string>();
async function freshEngine(dataset: string): Promise<PGlite> {
  // FRESH re-seed per job — mirrors the verifier/grader semantics exactly:
  // every exercise solution runs on a pristine copy of its dataset.
  let db = engines.get(dataset);
  if (!db) {
    db = new PGlite();
    await db.exec("SELECT 1");
    engines.set(dataset, db);
  }
  if (!datasetText.has(dataset)) {
    datasetText.set(dataset, readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  }
  await db.exec(RESET);
  await db.exec(datasetText.get(dataset)!);
  return db;
}

const tsnip = (s: string) => JSON.stringify(s);
for (const job of jobs) {
  const db = await freshEngine(job.dataset);
  console.log(`\n########## ${job.id} [${job.dataset}]`);
  try {
    const res = await db.query(job.sql);
    const columns = res.fields.map((f: { name: string }) => f.name);
    const rows = res.rows.map((r: Record<string, unknown>) => columns.map((c: string) => cell(r[c])));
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
    if (res.command) console.log(`  command: ${JSON.stringify(res.command)},`);
    console.log(`},`);
    console.log(`// ${rows.length} rows — command: ${res.command ?? "?"}`);
  } catch (e: any) {
    console.log(`ERROR: ${e.message}`);
  }
}
