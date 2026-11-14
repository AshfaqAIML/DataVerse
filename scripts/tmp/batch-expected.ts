/**
 * batch-expected.ts — run many query files against the right dataset,
 * printing the same snippet format as sql-expected.ts. One engine per
 * dataset (freshly seeded) — fast.
 *
 * Usage: bun scripts/tmp/batch-expected.ts <map-file>
 * where map-file has lines: <dataset> <relative path under scripts/tmp/q/>
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const mapFile = process.argv[2];
const lines = readFileSync(mapFile, "utf8").split("\n").filter((l) => l.trim());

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

const engines = new Map<string, PGlite>();
async function engine(dataset: string): Promise<PGlite> {
  if (!engines.has(dataset)) {
    const db = new PGlite();
    await db.exec("SELECT 1");
    await db.exec(readFileSync(`public/sql-lab/datasets/${dataset}.sql`, "utf8"));
    engines.set(dataset, db);
  }
  return engines.get(dataset)!;
}

const tsnip = (s: string) => JSON.stringify(s);
for (const line of lines) {
  const [dataset, ...rest] = line.trim().split(/\s+/);
  const file = rest.join(" ");
  const sql = readFileSync(`scripts/tmp/q/${file}`, "utf8");
  const db = await engine(dataset);
  console.log(`\n########## ${file} [${dataset}]`);
  try {
    const res = await db.query(sql);
    const columns = res.fields.map((f: { name: string }) => f.name);
    const rows = res.rows.map((r: Record<string, unknown>) => columns.map((c: string) => cell(r[c])));
    console.log(`columns: [${columns.map(tsnip).join(", ")}]`);
    if (rows.length === 0) console.log("rows: []");
    else for (const row of rows) console.log(`  [${row.map((c) => (c === null ? "null" : tsnip(c))).join(", ")}],`);
    console.log(`// ${rows.length} rows — command: ${res.command ?? "?"}`);
  } catch (e: any) {
    console.log(`ERROR: ${e.message}`);
  }
}
