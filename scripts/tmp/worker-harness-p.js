/**
 * Round 28 worker harness — drives the ACTUAL public/workers/pyodide-runner.js
 * in Node with a worker-environment shim, probing the browser engine for
 * Part P (performance and advanced techniques):
 *   P1 backend identity + use()/switch_backend behavior in Pyodide
 *   P2 collections (LineCollection/PolyCollection/PatchCollection/PathCollection)
 *   P3 FigureCanvasAgg-direct headless workflow + pyplot registry
 *   P4 figure lifecycle (get_fignums/close/remove/clear) + set_data/set_offsets
 *   P5 selective rasterization on collections in SVG output
 */
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");

const posted = [];
globalThis.self = globalThis;
globalThis.importScripts = (src) => {
  const pyodidePath = path.join(ROOT, "public", src.replace(/^\//, ""));
  const mod = require(pyodidePath);
  const real = mod.loadPyodide;
  globalThis.loadPyodide = (opts) =>
    real({ ...opts, indexURL: path.join(ROOT, "public", "vendor", "pyodide") + path.sep });
};
globalThis.postMessage = (msg) => posted.push(msg);
require(path.join(ROOT, "public", "workers", "pyodide-runner.js"));

const waitFor = (id) =>
  new Promise((resolve) => {
    const t = setInterval(() => {
      const m = posted.find((p) => p.id === id);
      if (m) { clearInterval(t); resolve(m); }
    }, 50);
  });

async function run(id, code) {
  self.onmessage({ data: { id, code, packages: ["matplotlib"] } });
  return waitFor(id);
}

async function main() {
  // ---- P1: backend identity in the browser engine ----
  let r = await run("p1", `import matplotlib
import matplotlib.pyplot as plt
print("get_backend:", matplotlib.get_backend())
print("isinteractive:", plt.isinteractive())
try:
    matplotlib.use("agg")
    print("use('agg') ->", matplotlib.get_backend())
except Exception as e:
    print("use raised:", type(e).__name__, str(e)[:80])
try:
    plt.switch_backend("agg")
    print("switch_backend('agg') ->", matplotlib.get_backend())
except Exception as e:
    print("switch raised:", type(e).__name__, str(e)[:80])
fig, ax = plt.subplots()
ax.plot([1, 2], [1, 2])
fig.canvas.draw()
print("canvas type:", type(fig.canvas).__name__)
print("figure manager exists:", fig.canvas.manager is not None)
plt.close("all")
print("fignums:", plt.get_fignums())
`);
  console.log("== P1 backend =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P2: collections in the browser ----
  r = await run("p2", `import numpy as np
from matplotlib.collections import (LineCollection, PolyCollection,
                                    PatchCollection)
from matplotlib.patches import Circle
import matplotlib.pyplot as plt
segs = [[[0, 0], [1, 1]], [[1, 0], [2, 1]], [[2, 0], [3, 1]]]
fig, ax = plt.subplots()
lc = LineCollection(segs, colors="#0ea5e9", lw=2)
ax.add_collection(lc)
ax.set_xlim(-0.2, 3.2); ax.set_ylim(-0.2, 1.2)
print("LineCollection ok, paths:", len(lc.get_paths()),
      "| ax.collections:", len(ax.collections))
polys = [[(0, 0), (1, 0.2), (0.7, 1)], [(1.5, 0), (2.5, 0.2), (2.2, 1)]]
pc = PolyCollection(polys, array=[1.0, 2.0], cmap="plasma")
fig2, ax2 = plt.subplots()
ax2.add_collection(pc)
ax2.set_xlim(-0.5, 3); ax2.set_ylim(-0.5, 1.5)
print("PolyCollection ok, paths:", len(pc.get_paths()))
patches = [Circle((i * 0.8, 0.5), 0.3) for i in range(4)]
pac = PatchCollection(patches, array=[0.0, 1.0, 2.0, 3.0], cmap="viridis")
fig3, ax3 = plt.subplots()
ax3.add_collection(pac)
ax3.set_xlim(-0.5, 3.3); ax3.set_ylim(-0.5, 1.3)
print("PatchCollection ok, paths:", len(pac.get_paths()))
sc = ax3.scatter([0.5, 1.5], [0.1, 0.9], c=[1, 2], cmap="viridis", s=30)
print("scatter type:", type(sc).__name__)
plt.close("all")
`);
  console.log("== P2 collections =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P3: FigureCanvasAgg direct ----
  r = await run("p3", `import io
from matplotlib.figure import Figure
fig = Figure(figsize=(4.0, 3.0), dpi=100)
try:
    from matplotlib.backends.backend_agg import FigureCanvasAgg
    canvas = FigureCanvasAgg(fig)
    how = "explicit FigureCanvasAgg"
except Exception as e:
    canvas = fig.canvas
    how = "fallback fig.canvas: " + type(fig.canvas).__name__
print("canvas route:", how)
ax = fig.subplots()
ax.plot([0, 1, 2], [3, 1, 4])
ax.set_title("canvas-direct, no pyplot")
import matplotlib.pyplot as plt
print("pyplot fignums untouched:", plt.get_fignums())
buf = io.BytesIO()
fig.savefig(buf, format="png")
d = buf.getvalue()
print("png bytes:", len(d), "| IHDR w:", int.from_bytes(d[16:20], "big"),
      "h:", int.from_bytes(d[20:24], "big"))
print("canvas manager is None:", fig.canvas.manager is None)
`);
  console.log("== P3 canvas-direct =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P4: lifecycle in the browser ----
  r = await run("p4", `import numpy as np
import matplotlib.pyplot as plt
print("fignums start:", plt.get_fignums())
fig, ax = plt.subplots()
ln, = ax.plot([1, 2, 3], [1, 4, 9])
ln2, = ax.plot([1, 2, 3], [1, 8, 27])
print("lines:", len(ax.lines), "| children:", len(ax.get_children()))
ln2.remove()
print("after remove:", len(ax.lines))
x = np.linspace(0, 6, 6)
ln.set_data(x, np.sin(x))
ax.relim()
ax.autoscale_view()
print("after set_data+relim+autoscale xlim:", [round(v, 2) for v in ax.get_xlim()])
sc = ax.scatter([1, 2], [2, 3], s=40)
sc.set_offsets([[1, 5], [2, 6]])
print("offsets:", sc.get_offsets().tolist())
plt.close(fig)
print("after close: fignums:", plt.get_fignums(),
      "| fig object alive:", fig is not None, "| axes:", len(fig.axes))
`);
  console.log("== P4 lifecycle =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P5: collection rasterization in SVG ----
  r = await run("p5", `import io
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
rng = np.random.default_rng(5)
segs = []
for i in range(500):
    y0 = rng.uniform(0, 10)
    xs = np.linspace(0, 10, 20)
    segs.append(np.column_stack([xs, y0 + 0.5 * np.sin(xs + i)]))
fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=100)
lc = LineCollection(segs, lw=0.7, color="#334155", alpha=0.6)
lc.set_rasterized(True)
ax.add_collection(lc)
ax.set_xlim(0, 10); ax.set_ylim(-1, 12)
ax.set_title("rasterized LineCollection in vector output")
b1 = io.BytesIO(); fig.savefig(b1, format="svg")
svg = b1.getvalue().decode()
print("svg images:", svg.count("<image"), "| bytes:", len(svg))
b2 = io.BytesIO(); fig.savefig(b2, format="pdf")
pdf = b2.getvalue()
print("pdf bytes:", len(pdf), "| signature:", pdf[:4] == b"%PDF")
print("png fallback ok:", end=" ")
b3 = io.BytesIO(); fig.savefig(b3, format="png")
print(len(b3.getvalue()), "bytes")
`);
  console.log("== P5 rasterized collections =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  console.log("HARNESS DONE");
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
