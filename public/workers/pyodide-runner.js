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
const SUPPORTED_PACKAGES = new Set([
  "numpy",
  "pandas",
  "scipy",
  "scikit-learn",
  "matplotlib",
]);

/** True once the agg backend has been forced for this interpreter. */
let matplotlibAgg = false;

/** After user code runs: every open matplotlib figure exported as a base64
 * PNG (data after the prefix), so the lab can render real charts. */
function collectFigures(py) {
  try {
    const hasMpl = py.runPython('import sys\n"matplotlib" in sys.modules');
    if (hasMpl !== true) return [];
    const json = py.runPython(
      [
        "import base64, io, json",
        "import matplotlib.pyplot as plt",
        "nums = plt.get_fignums()",
        "images = []",
        "for n in nums:",
        "    fig = plt.figure(n)",
        "    buf = io.BytesIO()",
        "    try:",
        "        fig.savefig(buf, format=\"png\", dpi=110, bbox_inches=\"tight\")",
        "        images.append(base64.b64encode(buf.getvalue()).decode())",
        "    except Exception:",
        "        pass",
        "    plt.close(fig)",
        "json.dumps(images)",
      ].join("\n")
    );
    if (typeof json !== "string" || json.trim() === "") return [];
    return JSON.parse(json);
  } catch {
    return [];
  }
}

/** Animation frame channel (Part M): when learner code leaves a global dict
 * named __anim_frames__ (built by stepping a real FuncAnimation through the
 * same drawing loop Animation.save uses), return it as
 * { images, labels?, title? } for the frame-viewer UI. The dict is deleted
 * after collection so a rerun can never show stale frames. Purely additive:
 * lessons that never set the variable see no change at all. */
function collectAnimationFrames(py) {
  try {
    const hasMpl = py.runPython('import sys\n"matplotlib" in sys.modules');
    if (hasMpl !== true) return null;
    const json = py.runPython(
      [
        "import json",
        "out = None",
        "if '__anim_frames__' in globals():",
        "    d = __anim_frames__",
        "    if isinstance(d, dict) and isinstance(d.get('images'), list):",
        "        imgs = [s for s in d['images'] if isinstance(s, str) and s]",
        "        labels = d.get('labels')",
        "        if labels is None or (isinstance(labels, list) and len(labels) == len(imgs)):",
        "            out = {'images': imgs, 'labels': labels, 'title': d.get('title')}",
        "        else:",
        "            labels = [f'frame {i+1} of {len(imgs)}' for i in range(len(imgs))]",
        "            out = {'images': imgs, 'labels': labels, 'title': d.get('title')}",
        "    del __anim_frames__",
        "json.dumps(out)",
      ].join("\n")
    );
    if (typeof json !== "string" || json.trim() === "" || json === "null") return null;
    const parsed = JSON.parse(json);
    if (!parsed || !Array.isArray(parsed.images) || parsed.images.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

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

/**
 * Packages the submitted code itself imports. The Matplotlib course's Part J
 * (and any learner experimenting past it) submits pandas code whose runner
 * may only have listed "matplotlib" — scanning the code closes that gap, and
 * a pandas .plot() call implies matplotlib for the figure capture too.
 */
function detectPackages(code) {
  const pkgs = [];
  if (/^\s*(?:from|import)\s+matplotlib\b/m.test(code) || /\bplt\./.test(code)) pkgs.push("matplotlib");
  if (/^\s*(?:from|import)\s+pandas\b/m.test(code) || /\bpd\./.test(code)) pkgs.push("pandas");
  if (/^\s*(?:from|import)\s+numpy\b/m.test(code) || /\bnp\./.test(code)) pkgs.push("numpy");
  if (pkgs.includes("pandas") && /\.plot\s*\(/.test(code) && !pkgs.includes("matplotlib")) {
    pkgs.push("matplotlib");
  }
  return pkgs;
}

self.onmessage = async (event) => {
  const { id, code, packages } = event.data || {};

  let stdout = "";
  let stderr = "";
  let images = [];
  let frames = null;

  try {
    const py = await ensurePyodide();
    // explicit requests PLUS anything the code itself imports
    const all = [...new Set([...(packages || []), ...detectPackages(code)])]
      .filter((n) => SUPPORTED_PACKAGES.has(n));
    await ensurePackages(py, all);

    // matplotlib must render headless in the worker (no canvas here)
    if (all.includes("matplotlib") && !matplotlibAgg) {
      await py.runPythonAsync(
        'import matplotlib\nmatplotlib.use("agg")'
      );
      matplotlibAgg = true;
    }

    py.setStdout({ batched: (s) => (stdout += s + "\n") });
    py.setStderr({ batched: (s) => (stderr += s + "\n") });

    let error = null;
    try {
      await py.runPythonAsync(code);
    } catch (err) {
      // PythonError: message carries the full traceback.
      error = String(err && err.message ? err.message : err);
    }

    // capture any figures the program created (matplotlib labs)
    if (!error) images = collectFigures(py);
    // capture animation frames when the program left __anim_frames__
    // (Part M: real FuncAnimation frame sequences, base64 PNG per frame)
    if (!error) frames = collectAnimationFrames(py);

    self.postMessage({ id, stdout, stderr, error, images, frames, ok: !error });
  } catch (fatal) {
    self.postMessage({
      id,
      stdout,
      stderr,
      images,
      frames,
      error: String(fatal && fatal.message ? fatal.message : fatal),
      ok: false,
    });
  }
};
