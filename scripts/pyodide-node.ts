/**
 * pyodide-node — run Python through the EXACT vendored Pyodide the browser
 * labs use (public/vendor/pyodide/, sha-verified wheels), from Node.
 *
 * This is the authoring & verification gate for every lab exercise: expected
 * outputs are captured from the real engine, never typed by hand.
 *
 *   bun scripts/pyodide-node.ts scripts/lab-solutions.py
 *     — runs the given file with the requested packages and prints a JSON
 *       map of { marker -> stdout } so authoring scripts can embed outputs.
 *
 * Special globals the script may use:
 *   __marker__("name")  — everything printed after this marker is captured
 *                         under the name until the next marker.
 */
import { loadPyodide, type PyodideInterface } from "pyodide";
import { readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";

const INDEX_URL = path.resolve("public/vendor/pyodide") + path.sep;
const requested = process.argv.filter((a) => a.startsWith("--pkg=")).map((a) => a.slice(6));
const file = process.argv[2];

if (!file || !file.endsWith(".py")) {
  console.error("usage: bun scripts/pyodide-node.ts <file.py> [--pkg=numpy,pandas]");
  process.exit(1);
}

const packages = requested.length > 0 ? requested.join(",").split(",").filter(Boolean) : [];

async function main() {
  console.error(`[pyodide-node] booting engine from ${INDEX_URL}`);
  const py: PyodideInterface = await loadPyodide({ indexURL: INDEX_URL });
  for (const pkg of packages) {
    console.error(`[pyodide-node] loading package: ${pkg}`);
    await py.loadPackage(pkg);
  }

  const code = readFileSync(file, "utf8");
  let stdout = "";
  py.setStdout({ batched: (s: string) => (stdout += s + "\n") });
  py.setStderr({ batched: (s: string) => process.stderr.write(`[stderr] ${s}\n`) });

  // matplotlib must run headless in the browser worker too
  if (packages.includes("matplotlib")) {
    await py.runPythonAsync("import matplotlib\nmatplotlib.use('agg')");
  }

  // marker capture harness
  await py.runPythonAsync(`
import sys, io, base64, json

class _Marker:
    def __init__(self):
        self.reset()
    def reset(self):
        self.captures = {}
        self.current = None
    def __call__(self, name):
        self.current = name
_marker_instance = _Marker()
__marker__ = _marker_instance

class _CapturePrint:
    def write(self, s):
        if __marker__.current is not None:
            __marker__.captures.setdefault(__marker__.current, "")
            __marker__.captures[__marker__.current] += s
        sys.__stdout__.write(s)
    def flush(self):
        sys.__stdout__.flush()

sys.stdout = _CapturePrint()
`);

  try {
    await py.runPythonAsync(code);
  } catch (err) {
    console.error("[pyodide-node] RUN FAILED:\n" + (err as Error).message);
    process.exit(1);
  }

  const captures = JSON.parse(py.runPython("json.dumps(__marker__.captures)") as string) as Record<string, string>;
  const versions = JSON.parse(
    py.runPython(
      `import sys\nv = {"python": sys.version.split()[0]}\nimport importlib\nfor m in ["numpy","pandas","scipy","sklearn","matplotlib","statistics"]:\n    try:\n        v[m] = importlib.import_module(m).__version__\n    except Exception:\n        pass\njson.dumps(v)`
    ) as string
  );

  const result = { versions, stdout: stdout, captures };
  const outPath = file.replace(/\.py$/, ".out.json");
  writeFileSync(outPath, JSON.stringify(result, null, 2));
  console.error(`[pyodide-node] wrote ${outPath}`);
  process.exit(0);
}

main().catch((err) => {
  console.error("[pyodide-node] BOOT FAILED: " + (err as Error).message);
  process.exit(1);
});
