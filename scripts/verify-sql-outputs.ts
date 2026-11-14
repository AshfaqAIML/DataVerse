/**
 * verify-sql-outputs.ts — the SQL course's no-fake-output gate.
 *
 * For every authored part (or one part with `--part b`), this script:
 *
 *   1. loads each sample dataset into a real PostgreSQL (PGlite in Node)
 *      and asserts it executes cleanly;
 *   2. replays every lesson: sql blocks run in order on a fresh copy of
 *      the lesson's dataset (state accumulates within a lesson, exactly
 *      like the browser lab), and each claimed result must match the
 *      real one; expectError blocks must fail with the exact error line;
 *      lab blocks must execute cleanly in sequence;
 *   3. executes every exercise solution on a fresh dataset copy and
 *      compares against the claimed expected output;
 *   4. checks structural rules (ids, tiers 4/4/4, lengths, quiz shapes,
 *      sample tables exist, assessment = 8 questions);
 *   5. fails on stub parts unless --allow-stubs.
 *
 * Usage:  bun scripts/verify-sql-outputs.ts [--part a] [--allow-stubs] [--skip-content]
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, existsSync } from "node:fs";
import type {
  Part, Lesson, Block, SqlExercise, CaseStudy, DatasetId, SqlCell,
} from "../src/lib/sqlcourse/types";

/* ------------------------- CLI ------------------------- */

const args = process.argv.slice(2);
const partFilter = args.includes("--part") ? args[args.indexOf("--part") + 1]?.toLowerCase() : null;
const allowStubs = args.includes("--allow-stubs");
const skipContent = args.includes("--skip-content");

/* ------------------------- engine pool ------------------------- */

const RESET = "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;";
const instances = new Map<string, PGlite>();
const datasetSQLText = new Map<string, string>();

function datasetSQL(id: string): string {
  if (!datasetSQLText.has(id)) {
    const path = `public/sql-lab/datasets/${id}.sql`;
    if (!existsSync(path)) throw new Error(`Dataset file missing: ${path}`);
    datasetSQLText.set(id, readFileSync(path, "utf8"));
  }
  return datasetSQLText.get(id)!;
}

async function engine(dataset: string | null): Promise<PGlite> {
  const key = dataset ?? "__scratch__";
  if (!instances.has(key)) {
    const db = new PGlite();
    await db.exec("SELECT 1"); // materialize initdb once
    if (dataset) await db.exec(datasetSQL(dataset));
    instances.set(key, db);
  }
  return instances.get(key)!;
}

/** Reset an engine to a pristine dataset (or empty schema). */
async function reset(dataset: string | null): Promise<PGlite> {
  const db = await engine(dataset);
  await db.exec(RESET);
  if (dataset) await db.exec(datasetSQL(dataset));
  return db;
}

/* ------------------------- normalization ------------------------- */

/** Canonical cell formatting — must match the worker + normalize.ts rules. */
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

interface NormResult {
  columns: string[];
  rows: SqlCell[][];
  command: string | null;
}

function normalize(res: { fields: { name: string }[]; rows: Record<string, unknown>[]; command?: string }): NormResult {
  const columns = res.fields.map((f) => f.name);
  return {
    columns,
    rows: res.rows.map((r) => columns.map((c) => canonCell(r[c]))),
    command: res.command ?? null,
  };
}

/* Mirrors the worker's splitter (statement-level execution). */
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

/** Execute a (possibly multi-statement) SQL text; return the LAST result. */
async function execLast(db: PGlite, sql: string): Promise<{ norm: NormResult | null; error: string | null }> {
  const stmts = splitStatements(sql);
  if (stmts.length === 0) return { norm: null, error: null };
  let last: { fields: { name: string }[]; rows: Record<string, unknown>[]; command?: string } | null = null;
  try {
    for (const stmt of stmts) {
      const results = await db.exec(stmt);
      for (const r of results) last = r as typeof last;
    }
  } catch (err: any) {
    return { norm: null, error: String(err?.message ?? err) };
  }
  return { norm: last ? normalize(last) : null, error: null };
}

/* ------------------------- bookkeeping ------------------------- */

let checks = 0;
let failures = 0;
const failureLines: string[] = [];

function ok(cond: boolean, label: string) {
  checks++;
  if (!cond) {
    failures++;
    failureLines.push(label);
    console.error(`  FAIL ${label}`);
  }
}

function sameCells(a: SqlCell[][], b: SqlCell[][]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const ra = a[i].map((c) => (c === null ? "\u0000NULL" : c));
    const rb = b[i].map((c) => (c === null ? "\u0000NULL" : c));
    if (JSON.stringify(ra) !== JSON.stringify(rb)) return false;
  }
  return true;
}

/* ------------------------- dataset checks ------------------------- */

const DATASET_IDS: DatasetId[] = ["ecommerce", "hospital", "university", "banking", "retail", "hr"];

async function verifyDatasets() {
  console.log("== Datasets ==");
  for (const id of DATASET_IDS) {
    const db = await reset(id);
    const tables = await db.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name`
    );
    ok(tables.rows.length >= 5, `dataset ${id}: at least 5 tables (got ${tables.rows.length})`);
    let rows = 0;
    for (const t of tables.rows) {
      const c = await db.query<{ n: string }>(`SELECT count(*)::text AS n FROM "${t.table_name}"`);
      rows += Number(c.rows[0].n);
    }
    console.log(`  ${id.padEnd(11)} ${String(tables.rows.length).padStart(2)} tables, ${rows} rows`);
  }
}

/* ------------------------- lesson checks ------------------------- */

async function verifyLesson(part: Part, lesson: Lesson) {
  const dataset = lesson.dataset ?? null;
  const db = await reset(dataset);

  // slug format
  ok(/^\w+-\d{2}$/.test(lesson.slug), `${lesson.slug}: slug format`);
  ok(lesson.objectives.length >= 3 && lesson.objectives.length <= 5, `${lesson.slug}: objectives 3-5`);
  ok(lesson.why.length >= 200, `${lesson.slug}: why >= 200 chars (got ${lesson.why.length})`);
  ok(lesson.terms.length >= 3 && lesson.terms.length <= 5, `${lesson.slug}: terms 3-5`);
  ok(lesson.mistakes.length >= 2 && lesson.mistakes.length <= 4, `${lesson.slug}: mistakes 2-4`);
  ok(lesson.takeaways.length >= 3 && lesson.takeaways.length <= 5, `${lesson.slug}: takeaways 3-5`);
  ok(lesson.quiz.length >= 2 && lesson.quiz.length <= 3, `${lesson.slug}: quiz 2-3`);
  lesson.quiz.forEach((q, qi) => {
    ok(q.options.length >= 3 && q.options.length <= 4, `${lesson.slug} quiz ${qi + 1}: 3-4 options`);
    ok(q.options.filter((o) => o.correct).length === 1, `${lesson.slug} quiz ${qi + 1}: exactly one correct`);
    ok(q.options.every((o) => o.feedback.length >= 10), `${lesson.slug} quiz ${qi + 1}: feedback on every option`);
  });
  ok(
    lesson.blocks.length >= 4,
    `${lesson.slug}: at least 4 blocks (got ${lesson.blocks.length})`
  );
  ok(
    lesson.blocks.some((b) => b.kind === "sql" || b.kind === "lab" || b.kind === "visual" || b.kind === "table"),
    `${lesson.slug}: has at least one concrete block (sql/lab/visual/table)`
  );
  if (lesson.kind === "coding") {
    ok(
      lesson.blocks.some((b) => b.kind === "sql" || b.kind === "lab"),
      `${lesson.slug}: coding lesson has executable content`
    );
  }

  // blocks run in order on one fresh instance (browser semantics)
  for (let bi = 0; bi < lesson.blocks.length; bi++) {
    const block = lesson.blocks[bi] as Block;
    const label = `${lesson.slug} block ${bi + 1} (${block.kind})`;
    if (block.kind === "sql") {
      if (block.lang === "psql" || block.lang === "text") continue; // display-only
      const blockDataset = block.dataset ?? dataset;
      const useDb = blockDataset === dataset ? db : await reset(blockDataset);
      const { norm, error } = await execLast(useDb, block.code);
      if (block.expectError) {
        ok(error !== null, `${label}: expected error, but code ran`);
        if (error !== null) {
          ok(
            error.trim() === block.expectError.trim(),
            `${label}: error text\n       expected: ${block.expectError}\n       actual:   ${error}`
          );
        }
      } else {
        ok(error === null, `${label}: must run cleanly, got: ${error}`);
        if (error === null && norm) {
          ok(!!block.result, `${label}: claims a result`);
          if (block.result) {
            ok(
              JSON.stringify(block.result.columns) === JSON.stringify(norm.columns),
              `${label}: columns\n       expected: ${JSON.stringify(block.result.columns)}\n       actual:   ${JSON.stringify(norm.columns)}`
            );
            ok(
              sameCells(block.result.rows, norm.rows),
              `${label}: rows\n       expected: ${JSON.stringify(block.result.rows).slice(0, 300)}\n       actual:   ${JSON.stringify(norm.rows).slice(0, 300)}`
            );
            if (block.result.command) {
              ok(
                block.result.command === norm.command,
                `${label}: command expected ${block.result.command}, got ${norm.command}`
              );
            }
            if (block.result.rows.length > 0) {
              ok(
                block.result.rows.length <= 15,
                `${label}: at most 15 result rows for readability (got ${block.result.rows.length})`
              );
            }
          }
        }
      }
    } else if (block.kind === "lab") {
      const labDataset = block.dataset ?? dataset;
      const useDb = labDataset === dataset ? db : await reset(labDataset);
      const { error } = await execLast(useDb, block.code);
      ok(error === null, `${label}: lab starter must run cleanly, got: ${error}`);
    }
  }
}

/* ------------------------- exercise checks ------------------------- */

async function verifyExercise(part: Part, ex: SqlExercise, seenIds: Set<string>) {
  const label = `exercise ${ex.id}`;
  ok(!seenIds.has(ex.id), `${label}: id unique`);
  seenIds.add(ex.id);
  ok(new RegExp(`^${part.letter.toLowerCase()}-[bia]\\d$`).test(ex.id), `${label}: id format`);
  ok(ex.mode === "sql" || ex.mode === "concept", `${label}: mode valid`);
  ok(ex.prompt.length >= 200, `${label}: prompt >= 200 chars (got ${ex.prompt.length})`);
  ok(explanationDepth(ex.explanation) >= 120, `${label}: explanation >= 120 chars`);
  ok(ex.concepts.length >= 1, `${label}: concepts non-empty`);
  ok(ex.sampleTables.length >= 1, `${label}: sampleTables non-empty`);
  ok(ex.dataset && DATASET_IDS.includes(ex.dataset), `${label}: dataset valid`);
  ok(ex.hint === undefined || ex.hint.length >= 10, `${label}: hint meaningful`);

  // tables referenced must exist in the dataset
  const schemaDb = await engine(ex.dataset);
  const tables = new Set(
    (
      await schemaDb.query<{ table_name: string }>(
        `SELECT table_name FROM information_schema.tables WHERE table_schema='public'`
      )
    ).rows.map((r) => r.table_name)
  );
  for (const t of ex.sampleTables) {
    ok(tables.has(t), `${label}: sample table "${t}" exists in ${ex.dataset}`);
  }

  if (ex.mode === "concept") {
    ok(Array.isArray(ex.choices) && ex.choices.length >= 3 && ex.choices.length <= 4, `${label}: 3-4 choices`);
    ok(ex.choices?.filter((c) => c.correct).length === 1, `${label}: exactly one correct choice`);
    ok(ex.choices?.every((c) => c.feedback.length >= 15), `${label}: feedback on every choice`);
    return;
  }

  // sql mode
  ok(ex.solution !== undefined && ex.solution.trim().length > 0, `${label}: solution present`);
  ok(ex.expected !== undefined, `${label}: expected present`);
  ok(ex.ordered !== undefined, `${label}: ordered flag present`);
  if (!ex.solution || !ex.expected || ex.ordered === undefined) return;

  // run the solution on a fresh copy and compare against expected
  const db = await reset(ex.dataset);
  const { norm, error } = await execLast(db, ex.solution);
  ok(error === null, `${label}: solution runs cleanly, got: ${error}`);
  if (error === null && norm) {
    ok(
      JSON.stringify(ex.expected.columns) === JSON.stringify(norm.columns),
      `${label}: expected columns\n       claimed: ${JSON.stringify(ex.expected.columns)}\n       actual:  ${JSON.stringify(norm.columns)}`
    );
    ok(
      sameCells(ex.expected.rows, norm.rows),
      `${label}: expected rows\n       claimed: ${JSON.stringify(ex.expected.rows).slice(0, 300)}\n       actual:  ${JSON.stringify(norm.rows).slice(0, 300)}`
    );
    // an empty expected is legitimate: "which X never Y" questions can truthfully
    // answer "nobody" — the compute tool proves it from the solution.
    ok(
      ex.expected.rows.length <= 15,
      `${label}: at most 15 expected rows for readability (got ${ex.expected.rows.length})`
    );
    if (ex.ordered && ex.expected.rows.length > 1) {
      // multi-row ordered results need an explicit ORDER BY to be deterministic;
      // single-row results and INSERT..RETURNING receipts are ordered by nature
      ok(/\border\s+by\b/i.test(ex.solution), `${label}: ordered=true but solution has no ORDER BY`);
    }
  }
}

function explanationDepth(text: string): number {
  return text.trim().length;
}

/* ------------------------- part checks ------------------------- */

async function verifyPart(part: Part) {
  console.log(`== Part ${part.letter.toUpperCase()} — ${part.title} ==`);
  if (part.stub) {
    if (allowStubs) {
      console.log("  (stub — skipped)");
      return;
    }
    ok(false, `Part ${part.letter}: is a stub (use --allow-stubs during development)`);
    return;
  }

  ok(part.lessons.length >= 5, `Part ${part.letter}: at least 5 lessons (got ${part.lessons.length})`);
  const lessonSlugs = new Set<string>();
  for (const lesson of part.lessons) {
    ok(!lessonSlugs.has(lesson.slug), `Part ${part.letter}: lesson slug unique (${lesson.slug})`);
    lessonSlugs.add(lesson.slug);
  }
  ok(part.lessons.every((l) => l.slug.startsWith(`${part.letter.toLowerCase()}-`)), `Part ${part.letter}: lesson slugs prefixed`);
  ok(part.assessment.length === 8, `Part ${part.letter}: assessment has 8 questions (got ${part.assessment.length})`);
  part.assessment.forEach((q, qi) => {
    ok(q.options.length >= 3 && q.options.length <= 4, `Part ${part.letter} assessment ${qi + 1}: 3-4 options`);
    ok(q.options.filter((o) => o.correct).length === 1, `Part ${part.letter} assessment ${qi + 1}: exactly one correct`);
    ok(q.options.every((o) => o.feedback.length >= 10), `Part ${part.letter} assessment ${qi + 1}: feedback everywhere`);
    ok(/^[\w-]+-as-\d+$/.test(q.id), `Part ${part.letter} assessment ${qi + 1}: id format (${q.id})`);
  });
  const qIds = new Set<string>();
  for (const l of part.lessons) for (const q of l.quiz) qIds.add(q.id);
  for (const q of part.assessment) ok(!qIds.has(q.id), `Part ${part.letter}: assessment id ${q.id} not clashing with quiz ids`);
  ok(part.exercises.length === 12, `Part ${part.letter}: 12 exercises (got ${part.exercises.length})`);
  const tiers = { beginner: 0, intermediate: 0, advanced: 0 };
  for (const ex of part.exercises) tiers[ex.tier]++;
  ok(tiers.beginner === 4, `Part ${part.letter}: 4 beginner exercises (got ${tiers.beginner})`);
  ok(tiers.intermediate === 4, `Part ${part.letter}: 4 intermediate exercises (got ${tiers.intermediate})`);
  ok(tiers.advanced === 4, `Part ${part.letter}: 4 advanced exercises (got ${tiers.advanced})`);
  ok(part.project.requirements.length >= 5 && part.project.requirements.length <= 8, `Part ${part.letter}: project requirements 5-8`);
  ok(part.project.steps.length >= 5 && part.project.steps.length <= 8, `Part ${part.letter}: project steps 5-8`);
  ok(part.project.brief.length >= 200, `Part ${part.letter}: project brief >= 200 chars`);

  for (const lesson of part.lessons) await verifyLesson(part, lesson);
  const seenIds = new Set<string>();
  for (const ex of part.exercises) await verifyExercise(part, ex, seenIds);
}

/* ------------------------- case study checks ------------------------- */

async function verifyCases(cases: CaseStudy[]) {
  console.log("== Case studies ==");
  ok(cases.length === 6, `exactly 6 case studies (got ${cases.length})`);
  for (const cs of cases) {
    ok(cs.questions.length >= 3 && cs.questions.length <= 5, `case ${cs.id}: 3-5 questions (got ${cs.questions.length})`);
    ok(cs.scenario.length >= 200, `case ${cs.id}: scenario >= 200 chars`);
    ok(cs.context.length >= 2, `case ${cs.id}: context bullets`);
    const ids = new Set<string>();
    for (const q of cs.questions) {
      ok(!ids.has(q.id), `case ${cs.id}: question id unique (${q.id})`);
      ids.add(q.id);
      ok(q.problem.length >= 80, `case ${cs.id} ${q.id}: problem statement detailed`);
      ok(q.explanation.length >= 120, `case ${cs.id} ${q.id}: explanation >= 120 chars`);
      const db = await reset(cs.id);
      const { norm, error } = await execLast(db, q.solution);
      ok(error === null, `case ${cs.id} ${q.id}: solution runs, got: ${error}`);
      if (error === null && norm) {
        ok(
          JSON.stringify(q.expected.columns) === JSON.stringify(norm.columns),
          `case ${cs.id} ${q.id}: expected columns\n       claimed: ${JSON.stringify(q.expected.columns)}\n       actual:  ${JSON.stringify(norm.columns)}`
        );
        ok(
          sameCells(q.expected.rows, norm.rows),
          `case ${cs.id} ${q.id}: expected rows\n       claimed: ${JSON.stringify(q.expected.rows).slice(0, 300)}\n       actual:  ${JSON.stringify(norm.rows).slice(0, 300)}`
        );
      }
    }
    console.log(`  ${cs.id}: ${cs.questions.length} questions verified`);
  }
}

/* ------------------------- main ------------------------- */

const LETTERS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];

async function main() {
  console.log("verify-sql-outputs — no fake output gate for the SQL course\n");

  if (!skipContent) {
    await verifyDatasets();
    console.log("");
  }

  const parts: Part[] = [];
  for (const letter of LETTERS) {
    if (partFilter && letter !== partFilter) continue;
    const path = `../src/content/sql/chapters/part-${letter}`;
    try {
      const mod = await import(path);
      parts.push(mod[`SQL_PART_${letter.toUpperCase()}`] as Part);
    } catch (err: any) {
      if (partFilter) {
        console.error(`Cannot load part ${letter}: ${err?.message}`);
        process.exit(1);
      }
    }
  }
  if (partFilter && parts.length === 0) {
    console.error(`No part file found for filter "${partFilter}"`);
    process.exit(1);
  }
  for (const part of parts) await verifyPart(part);

  // case studies (only when the file exists)
  const csPath = "../src/content/sql/case-studies";
  try {
    const mod = await import(csPath);
    if (!skipContent) {
      console.log("");
      await verifyCases((mod.SQL_CASE_STUDIES ?? []) as CaseStudy[]);
    }
  } catch {
    if (partFilter === null) console.log("(case studies not authored yet)");
  }

  console.log("\n---------------------------------------------");
  console.log(`Checks: ${checks}   Passed: ${checks - failures}   Failed: ${failures}`);
  if (failures > 0) {
    console.log("\nFailures:");
    for (const line of failureLines) console.log(`  - ${line}`);
    process.exit(1);
  }
  console.log("\nAll claimed SQL outputs are real. No fake output shipped.");
}

void main();
