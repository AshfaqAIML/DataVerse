/**
 * Node-side Pyodide parity runner (committed, parameterized).
 *
 * Loads the SAME vendored Pyodide the browser worker uses
 * (public/vendor/pyodide — Pyodide 0.27.7, numpy 2.0.2, pandas 2.2.3,
 * matplotlib 3.8.4, all wasm32) and executes code tasks one at a time,
 * capturing stdout/stderr per task. Progress is logged so a hard abort
 * reveals its culprit. Each task executes in a fresh globals dict.
 *
 * Usage: node scripts/pyodide-parity-runner.mjs <tasks.json> <results.json>
 *   task:    { id: string, code: string }
 *   result:  { id: string, ok: boolean, stdout: string, stderr: string }
 */
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";

const INDEX_URL = "/home/z/my-project/public/vendor/pyodide/";
const TASKS = process.argv[2] ?? "/tmp/parity-tasks.json";
const RESULTS = process.argv[3] ?? "/tmp/parity-results.json";
const PROGRESS = "/tmp/parity-progress.log";

const { loadPyodide } = await import(INDEX_URL + "pyodide.js").then((m) => m.default ?? m);

const pyodide = await loadPyodide({ indexURL: INDEX_URL });
// The packages the browser worker may install for course code (its
// SUPPORTED_PACKAGES list), loaded up-front here for speed.
await pyodide.loadPackage(["numpy", "pandas", "matplotlib"]);
// Headless rendering for matplotlib demos, mirroring the worker contract.
pyodide.runPython("import matplotlib\nmatplotlib.use('agg')\nimport os\nos.makedirs('/tmp', exist_ok=True)\nTrue\n");

const runOne = pyodide.runPython(`
import json, io, traceback, contextlib

def run_one(code_json):
    code = json.loads(code_json)
    buf = io.StringIO()
    ok = True
    err = ""
    g = {}
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(code, "<task>", "exec"), g)
    except BaseException:
        ok = False
        err = traceback.format_exc().strip().split("\\n")[-1]
    finally:
        # leave a clean interpreter for the next task, like the worker's
        # post-run cleanup
        try:
            import matplotlib.pyplot as plt
            plt.close("all")
        except Exception:
            pass
    return json.dumps({"ok": ok, "stdout": buf.getvalue(), "stderr": err})

run_one
`);

const tasks = JSON.parse(readFileSync(TASKS, "utf8"));
const results = [];
for (const t of tasks) {
  appendFileSync(PROGRESS, `start ${t.id}\n`);
  try {
    const out = runOne(JSON.stringify(t.code));
    const parsed = JSON.parse(out);
    results.push({ id: t.id, ...parsed });
  } catch (e) {
    // A JS-level failure (e.g. wasm abort) for this task.
    results.push({ id: t.id, ok: false, stdout: "", stderr: "JS-LEVEL FAILURE: " + String(e).slice(0, 400) });
    writeFileSync(RESULTS, JSON.stringify(results));
    appendFileSync(PROGRESS, `HARD FAIL at ${t.id}\n`);
    console.error(`HARD FAIL at ${t.id}: ${String(e).slice(0, 600)}`);
    process.exit(2);
  }
}
writeFileSync(RESULTS, JSON.stringify(results));
console.log(`ran ${results.length} tasks; failures: ${results.filter((r) => !r.ok).length}`);
