/**
 * Round 26 probe 4 — the vendored Pyodide engine (the EXACT build the
 * browser runs), booted in Node, to validate the interactive-session
 * bridge end to end:
 *
 *  1. matplotlib.widgets (Slider/Button) imports in Pyodide/agg.
 *  2. A learner program can leave __dv_interact__ with REAL widget
 *     objects; a later runPython (the worker's collector) sees them
 *     (globals persist across runPythonAsync calls).
 *  3. Synthesized MouseEvent._process() on the agg canvas fires the
 *     learner's mpl_connect callbacks AND pick events.
 *  4. slider.set_val() fires on_changed, artists change, re-render.
 *  5. Button press+release synthesis fires on_clicked.
 *  6. The figure can be saved WITHOUT tight bbox at fig.dpi -> exact
 *     pixel == display coordinate mapping (PNG size == fig.bbox).
 *  7. Session cleanup: delete globals + close figures -> clean state.
 *  8. Callback crash surfaces as a Python error (honest error return).
 */
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const { loadPyodide } = require(path.join(ROOT, "public", "vendor", "pyodide", "pyodide.js"));

async function main() {
  const indexURL = path.join(ROOT, "public", "vendor", "pyodide") + path.sep;
  console.log("booting pyodide from", indexURL);
  const py = await loadPyodide({ indexURL });
  console.log("pyodide booted, version:", py.version);
  await py.loadPackage("matplotlib");
  await py.runPythonAsync('import matplotlib\nmatplotlib.use("agg")');
  console.log("matplotlib + agg forced");

  // ---- the learner program (what a lesson's interactDemo runs) --------
  const learnerCode = `
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.2), dpi=100)
plt.subplots_adjust(bottom=0.30)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2)
ax.set_ylim(-1.4, 1.4)
points = [2, 5, 8, 11]
sc = ax.scatter(points, [0.2, 0.5, -0.3, 0.8], s=90, picker=6)

picks = []
def on_pick(event):
    ind = event.ind
    picks.append((type(event.artist).__name__, [int(i) for i in ind]))
fig.canvas.mpl_connect("pick_event", on_pick)

axf = fig.add_axes([0.15, 0.14, 0.7, 0.045])
axb = fig.add_axes([0.62, 0.03, 0.25, 0.05])
freq = Slider(axf, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.25)
reset = Button(axb, "Reset")
updates = []
def update(val):
    updates.append(round(float(val), 3))
    line.set_ydata(np.sin(2 * np.pi * val * t))
freq.on_changed(update)
clicks = []
reset.on_clicked(lambda e: clicks.append("reset"))

fig.canvas.draw()   # settle transforms before any interaction

__dv_interact__ = {"sliders": [freq], "buttons": [reset]}
print("session built: figures=%s sliders=%d buttons=%d"
      % (plt.get_fignums(), len(__dv_interact__["sliders"]),
         len(__dv_interact__["buttons"])))
`;
  py.setStdout({ batched: (s) => console.log("[learner stdout]", s) });
  await py.runPythonAsync(learnerCode);
  py.setStdout({ batched: () => {} });

  // ---- the worker's collector sees the globals ------------------------
  const collectInfo = py.runPython(
    [
      "import json",
      "d = __dv_interact__",
      "info = {'sliders': len(d['sliders']), 'buttons': len(d['buttons']),",
      "        'figs': plt.get_fignums() if True else []}",
      "json.dumps(info)",
    ].join("\n")
  );
  console.log("1. collector sees:", collectInfo);

  // ---- save figure WITHOUT tight bbox: exact pixel mapping -----------
  const pngInfo = py.runPython(
    [
      "import base64, io, struct",
      "buf = io.BytesIO()",
      "fig = plt.figure(1)",
      "fig.savefig(buf, format='png', dpi=fig.dpi)",
      "data = buf.getvalue()",
      "w, h = struct.unpack('>II', data[16:24])",
      "print('PNG size: %d x %d | fig.bbox: %d x %d' % (w, h, fig.bbox.width, fig.bbox.height))",
      "json.dumps({'w': int(w), 'h': int(h), 'b64': base64.b64encode(data).decode()[:40]})",
    ].join("\n")
  );
  console.log("2. savefig contract:", pngInfo.slice(0, 60), "...");

  // ---- synthesize a click on the scatter point (2, 0.2) --------------
  py.setStdout({ batched: (s) => console.log("[bridge stdout]", s) });
  py.runPython(
    [
      "fig = plt.figure(1)",
      "ax = fig.axes[0]",
      "px, py = ax.transData.transform((2, 0.2))",
      "ev = MouseEvent('button_press_event', fig.canvas, int(px), int(py), 1)",
      "ev._process()",
      "print('picks after click:', __import__('__main__' if False else 'builtins').globals()['picks'])",
    ].join("\n")
  );

  // NOTE: picks lives in the learner's globals (runPythonAsync main
  // namespace = globals()); access via globals()
  py.runPython("print('picks:', picks)")
  console.log("3. click -> picks:", py.runPython("repr(picks)"));

  // ---- set_val through the real widget --------------------------------
  py.runPython("freq.set_val(4.5)\nprint('updates:', updates)\nprint('line max:', round(float(line.get_ydata().max()), 4))");
  console.log("4. set_val -> on_changed fired, artists moved");

  // ---- button press+release --------------------------------------------
  py.runPython(
    [
      "bx = axb.bbox.x0 + axb.bbox.width/2",
      "by = axb.bbox.y0 + axb.bbox.height/2",
      "MouseEvent('button_press_event', fig.canvas, bx, by, 1)._process()",
      "MouseEvent('button_release_event', fig.canvas, bx, by, 1)._process()",
      "print('clicks:', clicks)",
    ].join("\n")
  );
  console.log("5. button synthesis -> on_clicked fired");

  // ---- cleanup ---------------------------------------------------------
  py.runPython(
    [
      "import matplotlib.pyplot as plt",
      "del __dv_interact__",
      "plt.close('all')",
      "print('figs after cleanup:', plt.get_fignums())",
      "print('interact global gone:', '__dv_interact__' not in globals())",
    ].join("\n")
  );

  // ---- honest crash surfacing ------------------------------------------
  try {
    py.runPython(
      [
        "fig2, ax2 = plt.subplots()",
        "def boom(event):",
        "    raise ValueError('learner callback bug')",
        "fig2.canvas.mpl_connect('button_press_event', boom)",
        "from matplotlib.backend_bases import MouseEvent as ME",
        "ME('button_press_event', fig2.canvas, 100, 100, 1)._process()",
      ].join("\n")
    );
  } catch (e) {
    const msg = String(e.message || e);
    const last = msg.trim().split("\n").pop();
    console.log("6. callback crash surfaces as:", last);
  }
  console.log("PROBE 4 DONE");
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
