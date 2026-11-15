/**
 * Node-side runner: loads the SAME vendored Pyodide the browser uses
 * (public/vendor/pyodide, Pyodide 0.27.7 + numpy 2.0.2 wasm32) and executes
 * code tasks one at a time, capturing stdout/stderr per task and logging
 * progress so a hard abort reveals its culprit.
 *
 * Input : /tmp/numpy-diff-tasks.json  [{ id, code }, ...]
 * Output: /tmp/numpy-diff-results.json [{ id, ok, stdout, stderr }, ...]
 */
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";

const INDEX_URL = "/home/z/my-project/public/vendor/pyodide/";
const TASKS = "/tmp/numpy-diff-tasks.json";
const RESULTS = "/tmp/numpy-diff-results.json";
const PROGRESS = "/tmp/numpy-diff-progress.log";

const { loadPyodide } = await import(INDEX_URL + "pyodide.js").then((m) => m.default ?? m);

const pyodide = await loadPyodide({ indexURL: INDEX_URL });
await pyodide.loadPackage("numpy");

// The browser worker gives course code a virtual /tmp; mirror that here so
// file exercises behave the same in this harness as in the learner's tab.
pyodide.runPython(
  `
import os
os.makedirs("/tmp", exist_ok=True)
` +
    "\nimport sys; sys._numpy_parity_runner = True\n" +
    "True\n",
);

const runOne = pyodide.runPython(`
import json, io, traceback, contextlib

def run_one(code_json):
    code = json.loads(code_json)
    buf = io.StringIO()
    ok = True
    err = ""
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(code, "<task>", "exec"), {})
    except BaseException:
        ok = False
        err = traceback.format_exc().strip().split("\\n")[-1]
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
