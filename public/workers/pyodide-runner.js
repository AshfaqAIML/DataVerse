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

/**
 * Interactive session channel (Part N). When learner code leaves a global
 * dict `__dv_interact__ = {"sliders": [<matplotlib.widgets.Slider>],
 * "buttons": [<matplotlib.widgets.Button>]}`, the run becomes an
 * INTERACTIVE SESSION:
 *
 *   - the session's figures are rendered WITHOUT bbox_inches="tight" and
 *     at fig.dpi, so the returned PNG's pixel grid maps 1:1 onto
 *     Matplotlib display coordinates (exact click mapping), and the
 *     figures are NOT closed after collection — they stay alive so the
 *     learner's mpl_connect callbacks keep working;
 *   - the widget objects move into a `__dv_session__` global registry
 *     (id -> object) and `__dv_interact__` itself is DELETED, so a rerun
 *     can never reuse a stale contract;
 *   - the worker remembers the session token (the run's request id);
 *     every later "interact" message routes genuine browser input into
 *     the real Matplotlib machinery:
 *       click  -> MouseEvent("button_press_event", canvas, x, y, 1)._process()
 *                 + release — the same delivery path a desktop GUI backend
 *                 uses, which fires the learner's mpl_connect callbacks
 *                 AND the default figure.pick() hookup (pick events);
 *       slider -> the actual Slider.set_val(v), which fires on_changed;
 *       button -> press+release synthesized inside the Button's own axes,
 *                 which fires its on_clicked observers.
 *
 * Security: interact messages carry only bounded structured data (a
 * type from a fixed allowlist, clamped numbers, registered ids). No
 * message ever carries executable source; the bridge snippets below are
 * fixed strings with numeric interpolation only. One session at a time,
 * one pending action at a time — no event queues. Starting any new code
 * run tears the session down (close figures, delete registry) so an
 * interaction can never leak into another lesson's run.
 */
const INTERACT_MAX = { sliders: 4, buttons: 4, figures: 3 };
let interactSession = null; // { token, sliders: [...desc], buttons: [...desc], figs: [fignums] }

function clamp01(v) {
  return Math.min(1, Math.max(0, Number(v) || 0));
}

/** Build (and register) the interactive session from __dv_interact__.
 * Returns the descriptor for the UI, or null when no valid contract was
 * left (in which case any leftover global is deleted). */
function collectInteractiveSession(py, token) {
  try {
    const hasMpl = py.runPython('import sys\n"matplotlib" in sys.modules');
    if (hasMpl !== true) return null;
    const json = py.runPython(
      [
        "import json",
        "out = None",
        "if '__dv_interact__' in globals():",
        "    d = __dv_interact__",
        "    from matplotlib.widgets import Slider as _Sl, Button as _Bt",
        "    sl = d.get('sliders', []) if isinstance(d, dict) else []",
        "    bt = d.get('buttons', []) if isinstance(d, dict) else []",
        "    ok = (isinstance(d, dict) and isinstance(sl, list) and isinstance(bt, list)",
        "          and 0 <= len(sl) <= 4 and 0 <= len(bt) <= 4",
        "          and all(isinstance(w, _Sl) for w in sl)",
        "          and all(isinstance(w, _Bt) for w in bt))",
        "    import matplotlib.pyplot as _plt",
        "    figs = list(_plt.get_fignums())",
        "    ok = ok and 1 <= len(figs) <= 3",
        "    if ok:",
        "        reg = {'widgets': {}, 'figs': figs}",
        "        descr = {'sliders': [], 'buttons': [], 'figs': figs}",
        "        for i, w in enumerate(sl):",
        "            sid = 's%d' % i",
        "            reg['widgets'][sid] = w",
        "            dd = {'id': sid, 'label': str(w.label.get_text())[:60],",
        "                  'min': float(w.valmin), 'max': float(w.valmax),",
        "                  'init': float(w.val)}",
        "            if w.valstep is not None and isinstance(w.valstep, (int, float)):",
        "                dd['step'] = float(w.valstep)",
        "            descr['sliders'].append(dd)",
        "        for i, w in enumerate(bt):",
        "            bid = 'b%d' % i",
        "            reg['widgets'][bid] = w",
        "            descr['buttons'].append({'id': bid,",
        "                                     'label': str(w.label.get_text())[:60]})",
        "        globals()['__dv_session__'] = reg",
        "        out = descr",
        "    if '__dv_interact__' in globals():",
        "        del __dv_interact__",
        "json.dumps(out)",
      ].join("\n")
    );
    if (typeof json !== "string" || json.trim() === "" || json === "null") return null;
    const descr = JSON.parse(json);
    if (!descr || !Array.isArray(descr.figs) || descr.figs.length < 1) return null;
    return descr;
  } catch {
    // a crash while validating the session must not take the run down;
    // clean up whatever half-state exists and behave as non-interactive
    try {
      py.runPython(
        "for _g in ('__dv_interact__', '__dv_session__'):\n" +
        "    if _g in globals():\n" +
        "        del globals()[_g]\n"
      );
    } catch { /* ignore */ }
    return null;
  }
}

/** Render every session figure WITHOUT closing it and WITHOUT tight
 * cropping, at the figure's own dpi, so PNG pixels == display coords. */
function collectSessionFigures(py, figNums) {
  const images = [];
  for (const n of figNums) {
    try {
      const b64 = py.runPython(
        [
          "import base64, io",
          "import matplotlib.pyplot as _plt",
          `_fig = _plt.figure(${n})`,
          "_buf = io.BytesIO()",
          "_fig.savefig(_buf, format='png', dpi=_fig.dpi)",
          "base64.b64encode(_buf.getvalue()).decode()",
        ].join("\n")
      );
      if (typeof b64 === "string" && b64.length > 0) images.push(b64);
    } catch { /* a broken figure is skipped, not fatal */ }
  }
  return images;
}

/** Tear down the interactive session: forget the token, close figures,
 * delete the registry. Safe to call when no session exists. */
function teardownInteract(py) {
  interactSession = null;
  try {
    const hasMpl = py.runPython('import sys\n"matplotlib" in sys.modules');
    if (hasMpl === true) {
      py.runPython(
        [
          "import matplotlib.pyplot as _plt",
          "_plt.close('all')",
        ].join("\n")
      );
    }
    py.runPython(
      "for _g in ('__dv_interact__', '__dv_session__'):\n" +
      "    if _g in globals():\n" +
      "        del globals()[_g]\n"
    );
  } catch { /* ignore */ }
}

/** Execute one validated interaction action against the live session.
 * Returns { stdout, stderr, error } — stdout is whatever the learner's
 * callbacks printed. Never runs message-supplied source. */
function runInteraction(py, session, action) {
  if (!interactSession || interactSession.token !== session) {
    return {
      error:
        "No interactive session is live in this engine. Run the program again, " +
        "then interact with the figure it leaves behind.",
    };
  }
  const type = action && action.type;
  if (type === "click") {
    const image = Math.min(Math.max(0, Math.floor(Number(action.image) || 0)), interactSession.figs.length - 1);
    const fignum = interactSession.figs[image];
    const x = clamp01(action.x).toFixed(5);
    // image y grows downward; Matplotlib display y grows upward
    const y = (1 - clamp01(action.y)).toFixed(5);
    try {
      py.runPython(
        [
          "from matplotlib.backend_bases import MouseEvent as _ME",
          "import matplotlib.pyplot as _plt",
          `_fig = _plt.figure(${fignum})`,
          `_ME('button_press_event', _fig.canvas, ${x} * _fig.bbox.width, ${y} * _fig.bbox.height, 1)._process()`,
          `_ME('button_release_event', _fig.canvas, ${x} * _fig.bbox.width, ${y} * _fig.bbox.height, 1)._process()`,
        ].join("\n")
      );
      return {};
    } catch (err) {
      return { error: String(err && err.message ? err.message : err) };
    }
  }
  if (type === "slider") {
    const wid = String(action.id || "");
    if (!interactSession.sliders.some((s) => s.id === wid)) {
      return { error: `Unknown slider id "${wid}".` };
    }
    const raw = Number(action.value);
    if (!Number.isFinite(raw)) return { error: "The slider value must be a number." };
    const desc = interactSession.sliders.find((s) => s.id === wid);
    const value = Math.min(Math.max(raw, desc.min), desc.max).toFixed(5);
    try {
      py.runPython(
        [
          `_w = __dv_session__['widgets']['${wid}']`,
          `_v = min(max(${value}, _w.valmin), _w.valmax)`,
          "_w.set_val(_v)",
          "print('slider %s -> %s' % (_w.label.get_text(), round(float(_w.val), 4)))",
        ].join("\n")
      );
      return {};
    } catch (err) {
      return { error: String(err && err.message ? err.message : err) };
    }
  }
  if (type === "button") {
    const wid = String(action.id || "");
    if (!interactSession.buttons.some((b) => b.id === wid)) {
      return { error: `Unknown button id "${wid}".` };
    }
    try {
      py.runPython(
        [
          "from matplotlib.backend_bases import MouseEvent as _ME",
          `_b = __dv_session__['widgets']['${wid}']`,
          "_ax = _b.ax",
          "_bx = _ax.bbox.x0 + _ax.bbox.width / 2.0",
          "_by = _ax.bbox.y0 + _ax.bbox.height / 2.0",
          "_c = _ax.figure.canvas",
          "_ME('button_press_event', _c, _bx, _by, 1)._process()",
          "_ME('button_release_event', _c, _bx, _by, 1)._process()",
        ].join("\n")
      );
      return {};
    } catch (err) {
      return { error: String(err && err.message ? err.message : err) };
    }
  }
  return { error: `Unknown interaction type "${String(type)}".` };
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
  const data = event.data || {};

  // ---- Part N: the interaction channel (structured payloads only) ----
  if (data.kind === "interact") {
    const { id, session, action } = data;
    let stdout = "";
    let stderr = "";
    let images = [];
    try {
      const py = await ensurePyodide();
      py.setStdout({ batched: (s) => (stdout += s + "\n") });
      py.setStderr({ batched: (s) => (stderr += s + "\n") });
      const r = runInteraction(py, session, action);
      if (!r.error && interactSession) {
        images = collectSessionFigures(py, interactSession.figs);
      }
      self.postMessage({ id, stdout, stderr, error: r.error || null, images, ok: !r.error });
    } catch (fatal) {
      self.postMessage({
        id,
        stdout,
        stderr,
        images,
        error: String(fatal && fatal.message ? fatal.message : fatal),
        ok: false,
      });
    }
    return;
  }

  // ---- warm-up: boot the engine (and optional packages) without
  // executing any code. Sent when a lab workspace mounts so the
  // multi-megabyte download starts while the learner reads the
  // exercise, instead of only after the first Run click. ----
  if (data.kind === "preload") {
    const { id, packages } = data;
    try {
      const py = await ensurePyodide();
      const wanted = [...new Set(packages || [])].filter((n) => SUPPORTED_PACKAGES.has(n));
      await ensurePackages(py, wanted);
      self.postMessage({ id, stdout: "", stderr: "", error: null, ok: true, preloaded: true });
    } catch (fatal) {
      self.postMessage({
        id,
        stdout: "",
        stderr: "",
        error: String(fatal && fatal.message ? fatal.message : fatal),
        ok: false,
      });
    }
    return;
  }

  const { id, code, packages } = data;

  let stdout = "";
  let stderr = "";
  let images = [];
  let frames = null;
  let interact = null;

  try {
    const py = await ensurePyodide();
    // A new code run replaces any interactive session wholesale: the old
    // figures close, the old widget registry disappears. An interaction
    // can never leak into this run.
    teardownInteract(py);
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

    // capture the interactive session when the program left
    // __dv_interact__ (Part N: real widgets + live callbacks). This MUST
    // run before collectFigures: the session's figures must stay open,
    // and collectFigures closes every figure it renders. An interactive
    // run uses the session collection (no tight crop, fig.dpi, no close)
    // as its figure output; frames and interact are mutually exclusive
    // by design (Part M programs never set __dv_interact__).
    if (!error) {
      const descr = collectInteractiveSession(py, id);
      if (descr) {
        interactSession = {
          token: id,
          sliders: descr.sliders,
          buttons: descr.buttons,
          figs: descr.figs,
        };
        interact = {
          session: id,
          sliders: descr.sliders,
          buttons: descr.buttons,
          images: collectSessionFigures(py, descr.figs),
        };
        images = interact.images;
      }
    }
    if (!error && !interact) {
      // capture any figures the program created (matplotlib labs)
      images = collectFigures(py);
      // capture animation frames when the program left __anim_frames__
      // (Part M: real FuncAnimation frame sequences, base64 PNG per frame)
      frames = collectAnimationFrames(py);
    }

    self.postMessage({ id, stdout, stderr, error, images, frames, interact, ok: !error });
  } catch (fatal) {
    self.postMessage({
      id,
      stdout,
      stderr,
      images,
      frames,
      interact,
      error: String(fatal && fatal.message ? fatal.message : fatal),
      ok: false,
    });
  }
};
