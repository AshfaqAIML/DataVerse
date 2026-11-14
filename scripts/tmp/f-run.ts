/**
 * scratch: run every query in scratch/queries-f.json (plus extras) and print
 * label / dataset / columns / canonical rows, so part-f.ts explain bullets can
 * cite real values. Mirrors the verifier's normalization.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

interface Q {
  label: string;
  dataset: string | null;
  sql: string;
}

const queries: Q[] = JSON.parse(readFileSync("scratch/queries-f.json", "utf8"));

function canonDate(d: any): string {
  if (typeof d?.toISOString === "function") d = new Date(d.toISOString());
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

function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let buf = "";
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const ch = sql[i];
    if (ch === "'") {
      buf += ch;
      i++;
      while (i < n) {
        buf += sql[i];
        if (sql[i] === "'" && sql[i + 1] === "'") {
          buf += sql[i + 1];
          i += 2;
          continue;
        }
        if (sql[i] === "'") {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === "-" && sql[i + 1] === "-") {
      while (i < n && sql[i] !== "\n") buf += sql[i++];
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

const pool = new Map<string, PGlite>();
async function fresh(dataset: string | null): Promise<PGlite> {
  const key = dataset ?? "__scratch__";
  if (!pool.has(key)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    if (dataset)
      await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
    pool.set(key, db);
  }
  const db = pool.get(key)!;
  await db.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  if (dataset)
    await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  return db;
}

async function execLast(db: PGlite, sql: string) {
  const stmts = splitStatements(sql);
  let last: any = null;
  for (const stmt of stmts) {
    const results = await db.exec(stmt);
    for (const r of results) last = r;
  }
  if (!last) return null;
  const columns = last.fields.map((f: any) => f.name);
  return {
    columns,
    rows: last.rows.map((r: any) => columns.map((c: string) => cell(r[c]))),
    command: last.command ?? null,
  };
}

for (const q of queries) {
  const db = await fresh(q.dataset);
  let out;
  let err: string | null = null;
  try {
    out = await execLast(db, q.sql);
  } catch (e: any) {
    err = String(e?.message ?? e);
  }
  console.log(`\n### ${q.label} [${q.dataset ?? "scratch"}]`);
  if (err) {
    console.log(`ERROR: ${err}`);
    continue;
  }
  if (!out) {
    console.log("(no result)");
    continue;
  }
  console.log(`columns: ${JSON.stringify(out.columns)}  command: ${out.command}  rows: ${out.rows.length}`);
  for (const row of out.rows) {
    console.log(`  [${row.map((c: string | null) => (c === null ? "null" : JSON.stringify(c))).join(", ")}]`);
  }
}
