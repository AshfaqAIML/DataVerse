/**
 * Pyodide runner worker — executes Python in the browser.
 *
 * Loads the locally-vendored Pyodide runtime (public/vendor/pyodide/) once,
 * then runs each incoming program in that interpreter. stdout/stderr are
 * captured via Pyodide's setStdout/setStderr; Python errors are returned
 * with their full traceback (which this course teaches learners to read).
 *
 * input() is not available in a browser sandbox — the runner replaces it
 * with a stub that explains this and returns an empty string, so lessons
 * about input() still run without hanging.
 *
 * A run may request extra packages (currently: "numpy", used by the NumPy
 * course playground). Packages resolve against the vendored pyodide-lock
 * and are fetched from the same local /vendor/pyodide/ directory — the
 * first run of NumPy code downloads the wheel from this site (no CDN),
 * installs it once, and every later run reuses it.
 */

let pyodide = null;
let loadingPromise = null;
const loadedPackages = new Set();

/** Package names the runner is allowed to install (vendored locally). */
const SUPPORTED_PACKAGES = new Set(["numpy"]);

function ensurePyodide() {
  if (pyodide) return Promise.resolve(pyodide);
  if (!loadingPromise) {
    importScripts("/vendor/pyodide/pyodide.js");
    loadingPromise = loadPyodide({ indexURL: "/vendor/pyodide/" }).then((py) => {
      pyodide = py;
      // Friendly input() stub (browser sandbox has no stdin).
      py.runPython(
        [
          "import builtins, sys",
          "def _playground_input(prompt=''):",
          "    print(prompt, end='')",
          "    print('[input() is not available in the browser playground —'",
          "          'it returns an empty string here. Run on your computer for real input.]')",
          "    return ''",
          "builtins.input = _playground_input",
        ].join("\n")
      );
      return py;
    });
  }
  return loadingPromise;
}

/** Install a vendored package (no-op if already loaded in this worker). */
async function ensurePackages(py, packages) {
  for (const name of packages || []) {
    if (!SUPPORTED_PACKAGES.has(name)) {
      throw new Error(`This playground cannot load the package "${name}".`);
    }
    if (loadedPackages.has(name)) continue;
    // Resolved against the vendored pyodide-lock.json — the wheel is fetched
    // from /vendor/pyodide/ (same origin, offline-friendly, sha-verified).
    await py.loadPackage(name);
    loadedPackages.add(name);
  }
}

self.onmessage = async (event) => {
  const { id, code, packages } = event.data || {};

  let stdout = "";
  let stderr = "";

  try {
    const py = await ensurePyodide();
    await ensurePackages(py, packages);
    py.setStdout({ batched: (s) => (stdout += s + "\n") });
    py.setStderr({ batched: (s) => (stderr += s + "\n") });

    let error = null;
    try {
      await py.runPythonAsync(code);
    } catch (err) {
      // PythonError: message carries the full traceback.
      error = String(err && err.message ? err.message : err);
    }

    self.postMessage({ id, stdout, stderr, error, ok: !error });
  } catch (fatal) {
    self.postMessage({
      id,
      stdout,
      stderr,
      error: String(fatal && fatal.message ? fatal.message : fatal),
      ok: false,
    });
  }
};
