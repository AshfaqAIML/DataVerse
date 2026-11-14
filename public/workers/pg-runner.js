/**
 * PostgreSQL runner worker — executes real SQL in the browser.
 *
 * Loads the locally-vendored PGlite runtime (public/vendor/pglite/ —
 * PostgreSQL 18 compiled to WebAssembly) once, then serves ONE in-memory
 * database that gets re-seeded from the selected sample dataset
 * (public/sql-lab/datasets/<id>.sql).
 *
 * ISOLATION BY DESIGN: this is a private, in-memory PostgreSQL instance
 * inside the learner's own browser tab. No server, no production system,
 * no shared state — arbitrary student SQL can only ever touch this
 * disposable copy. Resetting is a DROP SCHEMA + re-seed away.
 *
 * Protocol (all messages carry the request id; status messages are
 * informational and carry none):
 *   boot     { dataset }        → ensure engine + dataset ready
 *   switch   { dataset }        → re-seed with another dataset
 *   run      { sql }            → execute on the interactive instance
 *   schema   { }                → introspected tables/columns/PK/FK
 *   preview  { table, limit }   → first N rows of a table
 *   reset    { }                → re-seed current dataset
 *   validate { sql, reference, ordered }
 *                                → grade student SQL against the reference
 *                                  solution on two pristine re-seeds
 *
 * Status messages: { stage: "boot"|"seed"|"ready"|"validating", detail? }
 */

const RESET_SQL = "DROP SCHEMA public CASCADE; CREATE SCHEMA public;";

let engine = null; // the single interactive PGlite instance
let enginePromise = null;
let currentDataset = null; // DatasetId currently loaded
const queue = []; // simple FIFO; PGlite serializes internally too
let draining = false;

/* ---------------- statement splitting ------------------------------- */
/* Splits a SQL buffer on top-level semicolons, respecting 'strings',
   "quoted identifiers", $$dollar quotes$$, line and block comments. */
function splitStatements(sql) {
  const out = [];
  let buf = "";
  let i = 0;
  const n = sql.length;
  let dollarTag = null;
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
      const trimmed = buf.trim();
      if (trimmed.length > 0) out.push(trimmed);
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

/* ---------------- result normalization (mirrors normalize.ts) ------- */

function formatDate(d) {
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

function formatCell(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return String(v);
  if (typeof v === "bigint") return v.toString();
  if (typeof v === "boolean") return v ? "true" : "false";
  if (v instanceof Date) return formatDate(v);
  if (typeof v === "string") return v;
  return JSON.stringify(v, (_k, val) => {
    if (typeof val === "bigint") return val.toString();
    if (val instanceof Date) return formatDate(val);
    return val;
  });
}

function normalizeResult(res) {
  // res: PGlite Result — fields[].name, rows[], affectedRows?, command?
  const columns = res.fields.map((f) => f.name);
  const rows = res.rows.map((r) => columns.map((c) => formatCell(r[c])));
  return {
    columns,
    rows,
    command: res.command ?? null,
    rowCount: typeof res.affectedRows === "number" ? res.affectedRows : (res.rows ? res.rows.length : null),
  };
}

function errorPayload(err) {
  if (!err) return { message: "Unknown error" };
  return {
    message: String(err.message || err),
    code: err.code ?? null,
    severity: err.severity ?? null,
    detail: err.detail ?? null,
    hint: err.hint ?? null,
    position: err.position ?? null,
    where: err.where ?? null,
  };
}

/* ---------------- engine + dataset management ------------------------ */

const datasetCache = new Map(); // id -> sql text

async function datasetSQL(id) {
  if (!datasetCache.has(id)) {
    const res = await fetch(`/sql-lab/datasets/${id}.sql`);
    if (!res.ok) throw new Error(`Dataset "${id}" failed to load (${res.status})`);
    datasetCache.set(id, await res.text());
  }
  return datasetCache.get(id);
}

function ensureEngine() {
  if (engine) return Promise.resolve(engine);
  if (!enginePromise) {
    self.postMessage({ stage: "boot", detail: "Starting PostgreSQL (WebAssembly)..." });
    enginePromise = import("/vendor/pglite/index.js")
      .then(async (mod) => {
        // Pre-compiled WASM modules from our local vendor copy — avoids
        // any ambiguity in relative asset resolution inside the worker.
        const [pgliteWasm, initdbWasm] = await Promise.all([
          WebAssembly.compileStreaming(fetch("/vendor/pglite/pglite.wasm")),
          WebAssembly.compileStreaming(fetch("/vendor/pglite/initdb.wasm")),
        ]);
        const db = new mod.PGlite({ pgliteWasmModule: pgliteWasm, initdbWasmModule: initdbWasm });
        // The first query materialises the database (initdb) — get it
        // out of the way here so later operations are fast.
        await db.exec("SELECT 1");
        engine = db;
        return db;
      })
      .catch((err) => {
        enginePromise = null;
        throw err;
      });
  }
  return enginePromise;
}

async function loadDataset(id) {
  const db = await ensureEngine();
  if (currentDataset === id) return;
  self.postMessage({ stage: "seed", detail: `Loading the ${id} sample database...` });
  await db.exec(RESET_SQL);
  await db.exec(await datasetSQL(id));
  currentDataset = id;
  self.postMessage({ stage: "ready", detail: id });
}

async function reseed() {
  const db = await ensureEngine();
  await db.exec(RESET_SQL);
  await db.exec(await datasetSQL(currentDataset));
}

/* ---------------- schema introspection ------------------------------- */

async function introspect() {
  const db = await ensureEngine();
  const tables = await db.query(`
    SELECT c.relname AS table_name,
           obj_description(c.oid, 'pg_class') AS comment
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relkind = 'r' AND n.nspname = 'public'
    ORDER BY c.relname
  `);
  const columns = await db.query(`
    SELECT cols.table_name,
           cols.column_name,
           cols.data_type,
           cols.is_nullable,
           cols.column_default,
           pk.column_name IS NOT NULL AS is_primary
    FROM information_schema.columns cols
    LEFT JOIN (
      SELECT kcu.table_name, kcu.column_name
      FROM information_schema.table_constraints tc
      JOIN information_schema.key_column_usage kcu
        ON kcu.constraint_name = tc.constraint_name
       AND kcu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'PRIMARY KEY' AND tc.table_schema = 'public'
    ) pk ON pk.table_name = cols.table_name AND pk.column_name = cols.column_name
    WHERE cols.table_schema = 'public'
    ORDER BY cols.table_name, cols.ordinal_position
  `);
  const fks = await db.query(`
    SELECT
      src.relname AS from_table,
      sa.attname AS from_column,
      dst.relname AS to_table,
      da.attname AS to_column
    FROM pg_constraint con
    JOIN pg_class src ON src.oid = con.conrelid
    JOIN pg_class dst ON dst.oid = con.confrelid
    JOIN pg_attribute sa ON sa.attrelid = src.oid AND sa.attnum = ANY(con.conkey)
    JOIN pg_attribute da ON da.attrelid = dst.oid AND da.attnum = ANY(con.confkey)
    WHERE con.contype = 'f' AND con.connamespace = 'public'::regnamespace
    ORDER BY src.relname, sa.attname
  `);
  const countMap = new Map();
  for (const t of tables.rows) {
    try {
      const c = await db.query(`SELECT count(*)::int AS n FROM "${t.table_name}"`);
      countMap.set(t.table_name, c.rows[0].n);
    } catch {
      countMap.set(t.table_name, null);
    }
  }

  const byTable = new Map();
  for (const c of columns.rows) {
    if (!byTable.has(c.table_name)) byTable.set(c.table_name, []);
    byTable.get(c.table_name).push({
      name: c.column_name,
      type: c.data_type,
      nullable: c.is_nullable === "YES",
      default: c.column_default,
      primaryKey: c.is_primary === true,
    });
  }
  const fkMap = new Map();
  for (const f of fks.rows) {
    const k = `${f.from_table}.${f.from_column}`;
    if (!fkMap.has(k)) fkMap.set(k, []);
    fkMap.get(k).push(`${f.to_table}(${f.to_column})`);
  }

  return tables.rows.map((t) => ({
    name: t.table_name,
    rowCount: countMap.get(t.table_name) ?? null,
    columns: (byTable.get(t.table_name) ?? []).map((col) => ({
      ...col,
      references: fkMap.get(`${t.table_name}.${col.name}`) ?? [],
    })),
  }));
}

/* ---------------- grading ------------------------------------------- */

function diffResults(expected, actual, ordered) {
  if (expected.columns.length !== actual.columns.length) {
    return `Expected ${expected.columns.length} column(s) but your query returned ${actual.columns.length}.`;
  }
  for (let i = 0; i < expected.columns.length; i++) {
    const e = String(expected.columns[i]).toLowerCase();
    const a = String(actual.columns[i] ?? "").toLowerCase();
    if (e !== a) {
      return `Column ${i + 1} should be named "${expected.columns[i]}", but yours returned "${actual.columns[i] ?? ""}". (Use a column alias if needed.)`;
    }
  }
  if (expected.rows.length !== actual.rows.length) {
    return `Expected ${expected.rows.length} row(s) but your query returned ${actual.rows.length}.`;
  }
  const key = (r) => JSON.stringify(r.map((c) => (c === null ? null : String(c))));
  const byKey = (a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
  let expRows = expected.rows;
  let actRows = actual.rows;
  if (!ordered) {
    expRows = [...expRows].sort(byKey);
    actRows = [...actRows].sort(byKey);
  }
  for (let i = 0; i < expRows.length; i++) {
    if (key(expRows[i]) !== key(actRows[i])) {
      const rowNo = ordered ? i + 1 : "a row";
      return `Row ${rowNo} does not match the expected result. Expected ${describeRow(expected.columns, expRows[i])} but got ${describeRow(actual.columns, actRows[i])}.`;
    }
  }
  return null;
}

function describeRow(columns, row) {
  const pairs = columns.map((c, i) => {
    const v = row[i] === null ? "NULL" : row[i] === "" ? "''" : row[i];
    return `${c}=${v}`;
  });
  return `(${pairs.join(", ")})`;
}

/* ---------------- message handling ----------------------------------- */

async function handle(msg) {
  const { id, kind } = msg;
  try {
    if (kind === "boot" || kind === "switch") {
      await loadDataset(msg.dataset);
      self.postMessage({ id, ok: true, dataset: msg.dataset });
      return;
    }
    if (kind === "run") {
      if (msg.dataset) await loadDataset(msg.dataset);
      const db = await ensureEngine();
      const statements = splitStatements(msg.sql);
      if (statements.length === 0) {
        self.postMessage({ id, ok: false, error: { message: "Nothing to run — the editor is empty or contains only comments." } });
        return;
      }
      const t0 = performance.now();
      let last = null;
      const commands = [];
      try {
        for (const stmt of statements) {
          const results = await db.exec(stmt);
          for (const r of results) {
            last = r;
            commands.push(r.command);
          }
        }
      } catch (err) {
        self.postMessage({ id, ok: false, error: errorPayload(err) });
        return;
      }
      const elapsed = performance.now() - t0;
      const normalized = normalizeResult(last);
      normalized.affectedRows = typeof last.affectedRows === "number" ? last.affectedRows : null;
      self.postMessage({
        id,
        ok: true,
        result: normalized,
        statementCount: statements.length,
        commands,
        elapsedMs: Math.round(elapsed * 10) / 10,
      });
      return;
    }
    if (kind === "schema") {
      const schema = await introspect();
      self.postMessage({ id, ok: true, schema });
      return;
    }
    if (kind === "preview") {
      const db = await ensureEngine();
      const ident = `"${String(msg.table).replace(/"/g, "")}"`;
      const res = await db.query(`SELECT * FROM ${ident} LIMIT ${Math.min(Number(msg.limit) || 50, 500)}`);
      self.postMessage({ id, ok: true, result: normalizeResult(res) });
      return;
    }
    if (kind === "reset") {
      await reseed();
      self.postMessage({ id, ok: true });
      return;
    }
    if (kind === "validate") {
      if (msg.dataset) await loadDataset(msg.dataset);
      const db = await ensureEngine();
      self.postMessage({ stage: "validating", detail: "Running your query on a fresh copy..." });
      // 1) student SQL on a pristine re-seed
      await reseed();
      let actual = null;
      let actualError = null;
      try {
        actual = normalizeResult(await db.query(msg.sql));
      } catch (err) {
        actualError = errorPayload(err);
      }
      // 2) reference SQL on a pristine re-seed
      await reseed();
      let expected = null;
      let referenceError = null;
      try {
        expected = normalizeResult(await db.query(msg.reference));
      } catch (err) {
        referenceError = errorPayload(err);
      }
      // 3) leave the database pristine for continued exploration
      await reseed();

      if (referenceError) {
        // Should never happen (solutions are machine-verified) — report loudly.
        self.postMessage({ id, ok: true, verdict: { pass: false, reason: `Internal error: reference solution failed: ${referenceError.message}`, expected: null, actual: actual, actualError } });
        return;
      }
      if (actualError) {
        self.postMessage({ id, ok: true, verdict: { pass: false, reason: `Your SQL raised an error: ${actualError.message}`, expected, actual: null, actualError } });
        return;
      }
      const reason = diffResults(expected, actual, !!msg.ordered);
      self.postMessage({ id, ok: true, verdict: { pass: reason === null, reason, expected, actual } });
      return;
    }
    self.postMessage({ id, ok: false, error: { message: `Unknown request kind: ${kind}` } });
  } catch (fatal) {
    self.postMessage({ id, ok: false, error: errorPayload(fatal) });
  }
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  if (msg.id === undefined) return; // ignore stray messages
  queue.push(msg);
  if (draining) return;
  draining = true;
  while (queue.length) {
    const next = queue.shift();
    await handle(next);
  }
  draining = false;
};
