/**
 * Round 25 probe 4 — the vendored Pyodide engine (the EXACT build the browser
 * runs), booted in Node, to answer the browser-compatibility questions:
 *
 *  1. does `matplotlib.animation` import (Pillow dependency resolves)?
 *  2. does FuncAnimation construct + the save-path stepping machinery work?
 *  3. do frames render to PNG via savefig in Pyodide?
 *  4. does the globals bridge work — a variable defined by runPythonAsync
 *     stays visible to a later runPython call (the worker's frame collector
 *     depends on this)?
 *  5. determinism across repeated runs in the same interpreter?
 *
 * This approximates the worker closely; the real browser QA runs later
 * against the production build.
 */
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const { loadPyodide } = require(path.join(ROOT, "public", "vendor", "pyodide", "pyodide.js"));

async function main() {
  const indexURL = path.join(ROOT, "public", "vendor", "pyodide") + path.sep;
  console.log("booting pyodide from", indexURL);
  const py = await loadPyodide({ indexURL });
  console.log("pyodide booted, version:", py.version);

  console.log("loading matplotlib package...");
  await py.loadPackage("matplotlib");
  console.log("matplotlib + deps (incl. pillow) loaded");

  // The worker forces agg before any matplotlib code runs.
  await py.runPythonAsync('import matplotlib\nmatplotlib.use("agg")');
  console.log("agg forced");

  // 1. animation import
  const importOk = py.runPython(
    [
      "import sys",
      "try:",
      "    from matplotlib.animation import FuncAnimation",
      "    ok = ('animation' in sys.modules, 'PIL' in sys.modules)",
      "except Exception as e:",
      "    ok = ('FAILED: ' + repr(e),)",
      "ok",
    ].join("\n")
  );
  console.log("1. matplotlib.animation import + PIL:", importOk);

  // 2+3. the real animation + save-path stepping + PNG frames
  const code = `
import matplotlib
matplotlib.use("agg")
import base64, io
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.animation import FuncAnimation

fig, ax = plt.subplots(figsize=(6.0, 4.0))
line, = ax.plot([], [], "o-", color="teal")
ax.set_xlim(0, 1)
ax.set_ylim(-1.2, 1.2)
ax.set_title("wave reveal")

def init():
    line.set_data([], [])
    return (line,)

update_calls = []
def update(frame):
    update_calls.append(frame)
    x = np.linspace(0, 1, frame + 2)
    line.set_data(x, np.sin(2 * np.pi * x))
    return (line,)

anim = FuncAnimation(fig, update, init_func=init, frames=6, interval=100)

# The save-path stepping loop (what Animation.save does internally,
# matplotlib 3.8.4): init, then one draw per frame, then export.
anim._init_draw()
captured = []
for framedata in anim.new_saved_frame_seq():
    anim._draw_next_frame(framedata, blit=False)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=80)
    captured.append(base64.b64encode(buf.getvalue()).decode())

__anim_frames__ = {
    "images": captured,
    "labels": ["frame %d (t=%.2f s)" % (i, i * 0.1) for i in range(len(captured))],
    "title": "wave reveal",
}
print("frames captured:", len(captured))
print("update calls:", update_calls)
print("sizes KB:", [len(b) // 1024 for b in captured])
`;
  await py.runPythonAsync(code);
  console.log("2. animation code ran");

  // 4. globals bridge: read back the variable from a LATER runPython call
  const bridge = py.runPython(
    [
      "import json",
      "res = None",
      "if '__anim_frames__' in globals():",
      "    d = __anim_frames__",
      "    res = json.dumps({'n': len(d['images']), 'labels': len(d['labels']),",
      "                      'first_len': len(d['images'][0]), 'title': d['title']})",
      "res",
    ].join("\n")
  );
  console.log("4. globals bridge (later runPython sees the dict):", bridge);

  // 3b. verify the PNGs decode (PIL) and are non-blank
  const blank = py.runPython(
    [
      "from PIL import Image",
      "import io, base64",
      "results = []",
      "for b64 in __anim_frames__['images'][:3]:",
      "    img = Image.open(io.BytesIO(base64.b64decode(b64)))",
      "    px = img.convert('L')",
      "    ex = px.getextrema()",
      "    results.append((img.size, ex[0] < 250))",
      "results",
    ].join("\n")
  );
  console.log("3. first three frames (size, non-blank):", blank);

  // 5. repeat run in the same interpreter
  await py.runPythonAsync(code.replace("frames=6", "frames=6"));
  const second = py.runPython(
    [
      "len(__anim_frames__['images'])",
    ].join("\n")
  );
  console.log("5. rerun frames captured:", second);

  // cleanup: close figures like the worker does
  const openFigs = py.runPython("import matplotlib.pyplot as plt\nplt.get_fignums()");
  console.log("open figures after runs:", openFigs);
  py.runPython("import matplotlib.pyplot as plt\nplt.close('all')");
  console.log("after close('all'):", py.runPython("import matplotlib.pyplot as plt\nlen(plt.get_fignums())"));
}

main().catch((e) => {
  console.error("PROBE FAILED:", e);
  process.exit(1);
});
