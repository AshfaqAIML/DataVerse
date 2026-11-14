/**
 * Scratch harness: run every planned F/G query against real PGlite to
 * (a) confirm it works, (b) capture canonical output for prose, and
 * (c) capture exact error messages for expectError blocks.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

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
  return `${date} ${h}:${mi}:${s}`;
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
    if (ch === "'" || ch === '"') {
      const quote = ch;
      buf += ch;
      i++;
      while (i < n) {
        buf += sql[i];
        if (sql[i] === quote) {
          if (quote === "'" && sql[i + 1] === "'") { buf += sql[i + 1]; i += 2; continue; }
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (sql[i] === "-" && sql[i + 1] === "-") {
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
  await db.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  if (dataset) await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
  return db;
}

async function execLast(db: PGlite, sql: string) {
  const stmts = splitStatements(sql);
  let last: any = null;
  try {
    for (const stmt of stmts) {
      const results = await db.exec(stmt);
      for (const r of results) last = r;
    }
  } catch (err: any) {
    return { error: String(err?.message ?? err) };
  }
  if (!last) return { error: null };
  const columns: string[] = last.fields.map((f: any) => f.name);
  return {
    columns,
    rows: last.rows.map((r: any) => columns.map((c: string) => cell(r[c]))),
    command: last.command ?? null,
  };
}

interface Q { label: string; dataset: string | null; sql: string }

const QS: Q[] = JSON.parse(readFileSync(process.argv[2]!, "utf8"));

for (const q of QS) {
  const db = await reset(q.dataset);
  const r = await execLast(db, q.sql);
  console.log(`\n### ${q.label}  [${q.dataset ?? "scratch"}]`);
  if ((r as any).error) {
    console.log(`  ERROR: ${(r as any).error}`);
  } else {
    const res = r as any;
    console.log(`  columns: ${JSON.stringify(res.columns)}  command: ${res.command}  rows: ${res.rows.length}`);
    for (const row of res.rows) console.log(`    ${JSON.stringify(row)}`);
  }
}
