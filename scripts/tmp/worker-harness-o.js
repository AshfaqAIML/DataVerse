/**
 * Round 27 worker harness — drives the ACTUAL public/workers/pyodide-runner.js
 * in Node with a worker-environment shim, probing the browser engine's
 * publication/export capabilities for Part O:
 *   P1 savefig formats to BytesIO (png/svg/pdf/eps/jpg/webp/tiff)
 *   P2 PIL availability + struct PNG header parsing
 *   P3 rcParams defaults + rc_context restoration + styles
 *   P4 virtual filesystem write (savefig to a path, read it back)
 *   P5 tight bbox export dimensions
 *   P6 font resolution in the browser engine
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
  // ---- P1: formats in the browser engine ----
  let r = await run("p1", `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
fig, ax = plt.subplots(figsize=(4, 3), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Pyodide export probe")
for fmt in ("png", "svg", "pdf", "eps", "jpg", "webp", "tiff", "svgz"):
    buf = io.BytesIO()
    try:
        fig.savefig(buf, format=fmt)
        print(fmt, "OK", buf.getbuffer().nbytes, "bytes")
    except Exception as e:
        print(fmt, "FAIL", type(e).__name__, str(e)[:80])
`);
  console.log("== P1 formats =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P2: PIL + struct ----
  r = await run("p2", `import io, struct
try:
    from PIL import Image
    HAS_PIL = True
except ImportError as e:
    HAS_PIL = False
    print("PIL import error:", e)
print("has PIL:", HAS_PIL)
buf = io.BytesIO()
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(4, 3), dpi=120)
ax.bar(["A", "B"], [3, 7])
fig.savefig(buf, format="png")
data = buf.getvalue()
w, h = struct.unpack(">II", data[16:24])
print("struct PNG dims:", w, h, "| colortype:", data[25], "| len:", len(data))
if HAS_PIL:
    img = Image.open(io.BytesIO(data))
    print("PIL size:", img.size, "mode:", img.mode, "format:", img.format)
`);
  console.log("== P2 PIL/struct =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P3: rcParams + rc_context + styles ----
  r = await run("p3", `import matplotlib
rc = matplotlib.rcParams
for k in ("figure.figsize", "figure.dpi", "savefig.dpi", "savefig.format",
          "savefig.bbox", "savefig.pad_inches", "font.family", "font.size",
          "svg.fonttype", "pdf.fonttype", "lines.linewidth", "axes.grid"):
    print(k, "=", repr(rc[k]))
before = rc["lines.linewidth"]
with matplotlib.rc_context({"lines.linewidth": 9}):
    inside = rc["lines.linewidth"]
print("ctx:", before, "->", inside, "->", rc["lines.linewidth"])
print("n styles:", len(matplotlib.style.available))
matplotlib.style.use("bmh")
print("bmh axes.facecolor:", rc["axes.facecolor"], "grid:", rc["axes.grid"])
matplotlib.style.use("default")
print("restored facecolor:", rc["axes.facecolor"], "grid:", rc["axes.grid"])
print("matplotlib version:", matplotlib.__version__)
`);
  console.log("== P3 rcParams/styles =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P4: virtual filesystem ----
  r = await run("p4", `import os
print("cwd:", os.getcwd())
print("tmp exists:", os.path.exists("/tmp"))
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(4, 3), dpi=100)
ax.plot([0, 1], [0, 1])
fig.savefig("/tmp/probe-o.png", format="png")
sz = os.path.getsize("/tmp/probe-o.png")
with open("/tmp/probe-o.png", "rb") as f:
    head = f.read(8)
print("wrote /tmp/probe-o.png:", sz, "bytes; signature:", head[:4])
buf_size = None
import io
b = io.BytesIO()
fig.savefig(b, format="png")
print("same fig in-memory:", b.getbuffer().nbytes, "bytes")
os.remove("/tmp/probe-o.png")
print("removed; exists now:", os.path.exists("/tmp/probe-o.png"))
`);
  console.log("== P4 virtual FS =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P5: tight bbox export ----
  r = await run("p5", `import io, struct
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.set_title("Tight probe")
ax.annotate("way left", xy=(0.05, 0.5), xytext=(-0.4, 0.9),
            xycoords="axes fraction", textcoords="axes fraction")
b_full = io.BytesIO(); fig.savefig(b_full, format="png")
b_tight = io.BytesIO(); fig.savefig(b_tight, format="png", bbox_inches="tight", pad_inches=0.0)
for name, b in (("full", b_full), ("tight", b_tight)):
    w, h = struct.unpack(">II", b.getvalue()[16:24])
    print(name, w, "x", h)
fig.canvas.draw()
bb = fig.get_tightbbox(fig.canvas.get_renderer())
print("tightbbox inches: %.3f x %.3f" % (bb.width, bb.height))
`);
  console.log("== P5 tight bbox =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-400));

  // ---- P6: fonts ----
  r = await run("p6", `from matplotlib import font_manager
p = font_manager.findfont("DejaVu Sans")
print("DejaVu:", p.split("/")[-1])
try:
    font_manager.findfont("Totally-Missing-Family", fallback_to_default=False)
except Exception as e:
    print("missing font (fallback_to_default=False):", type(e).__name__, str(e)[:60])
import matplotlib
print("font.family default:", matplotlib.rcParams["font.family"])
print("sans-serif list head:", matplotlib.rcParams["font.sans-serif"][:3])
`);
  console.log("== P6 fonts =="); console.log(r.stdout.trim()); if (r.error) console.log("ERR:", r.error.slice(-600)); if (r.stderr) console.log("STDERR:", r.stderr.slice(0, 400));

  console.log("HARNESS DONE");
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
