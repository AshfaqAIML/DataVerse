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
 */

let pyodide = null;
let loadingPromise = null;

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

self.onmessage = async (event) => {
  const { id, code } = event.data || {};

  let stdout = "";
  let stderr = "";

  try {
    const py = await ensurePyodide();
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
