/**
 * Round 26 worker harness — drives the ACTUAL public/workers/pyodide-runner.js
 * in Node with a worker-environment shim (self, importScripts, postMessage),
 * through a full interactive session lifecycle:
 *
 *   run code -> session built -> click (pick fires) -> slider set_val
 *   -> button click -> rerun (teardown + rebuild) -> no-session error path
 *   -> Part M frames regression (a plain animDemo run still works)
 */
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");

// ---- worker-environment shim -------------------------------------------
const posted = [];
globalThis.self = globalThis;
globalThis.importScripts = (src) => {
  // the worker loads the vendored pyodide relative to its own origin
  const pyodidePath = path.join(ROOT, "public", src.replace(/^\//, ""));
  const mod = require(pyodidePath);
  // translate the worker's URL indexURL into a real filesystem path
  const real = mod.loadPyodide;
  globalThis.loadPyodide = (opts) =>
    real({ ...opts, indexURL: path.join(ROOT, "public", "vendor", "pyodide") + path.sep });
};
globalThis.postMessage = (msg) => {
  posted.push(msg);
};

// load the worker script (defines self.onmessage)
require(path.join(ROOT, "public", "workers", "pyodide-runner.js"));

const waitFor = (id) =>
  new Promise((resolve) => {
    const t = setInterval(() => {
      const m = posted.find((p) => p.id === id);
      if (m) { clearInterval(t); resolve(m); }
    }, 50);
  });

async function runCode(id, code, packages) {
  self.onmessage({ data: { id, code, packages } });
  return waitFor(id);
}
async function interact(id, session, action) {
  self.onmessage({ data: { id, kind: "interact", session, action } });
  return waitFor(id);
}

async function main() {
  // ---- 1. an interactive program (mp-60 style: slider + button + picks) --
  const learner = `
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button

t = np.linspace(0, 1, 400)
fig, ax = plt.subplots(figsize=(6.4, 4.2), dpi=100)
plt.subplots_adjust(bottom=0.30)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, color="teal")
ax.set_ylim(-1.4, 1.4)
sc = ax.scatter([0.2, 0.4, 0.6, 0.8], [0.3, -0.4, 0.6, -0.2], s=100,
                picker=6, color="crimson", zorder=3)

picks = []
def on_pick(event):
    ind = int(event.ind[0])
    picks.append(ind)
    print("picked point %d at (%.2f, %.2f)" % (ind, *sc.get_offsets()[ind]))
fig.canvas.mpl_connect("pick_event", on_pick)

def on_click(event):
    if event.inaxes is None:
        print("click outside the axes at display (%d, %d)" % (event.x, event.y))
    else:
        print("click at data (%.3f, %.3f)" % (event.xdata, event.ydata))
fig.canvas.mpl_connect("button_press_event", on_click)

axf = fig.add_axes([0.15, 0.14, 0.70, 0.045])
axb = fig.add_axes([0.62, 0.03, 0.25, 0.055])
freq = Slider(axf, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.25)
reset = Button(axb, "Reset")
def update(val):
    line.set_ydata(np.sin(2 * np.pi * val * t))
    ax.set_title("sine at %.2f Hz" % val)
freq.on_changed(update)
def do_reset(event):
    freq.set_val(2.0)
    print("reset pressed")
reset.on_clicked(do_reset)

fig.canvas.draw()
__dv_interact__ = {"sliders": [freq], "buttons": [reset]}
print("program done")
`;
  const r1 = await runCode(1, learner, ["matplotlib"]);
  console.log("1. run ok:", r1.ok, "| stdout tail:", r1.stdout.trim().split("\n").pop());
  console.log("   interact session:", !!r1.interact,
    "| sliders:", JSON.stringify(r1.interact?.sliders),
    "| buttons:", JSON.stringify(r1.interact?.buttons));
  console.log("   images:", r1.images.length, "| frames:", r1.frames);

  const session = r1.interact.session;

  // ---- 2. click near the scatter point (0.4, -0.4) ---------------------
  // compute normalized image coords from data coords the way the UI will:
  const click = await interact(2, session, { type: "click", image: 0, x: 0.47, y: 0.38 });
  console.log("2. click ok:", click.ok, "| stdout:", JSON.stringify(click.stdout.trim()));
  console.log("   images:", click.images.length);

  // ---- 3. slider set_val -----------------------------------------------
  const slide = await interact(3, session, { type: "slider", id: "s0", value: 4.5 });
  console.log("3. slider ok:", slide.ok, "| stdout:", JSON.stringify(slide.stdout.trim()));

  // ---- 4. button ---------------------------------------------------------
  const btn = await interact(4, session, { type: "button", id: "b0" });
  console.log("4. button ok:", btn.ok, "| stdout:", JSON.stringify(btn.stdout.trim()));

  // ---- 5. invalid action honesty ----------------------------------------
  const bad = await interact(5, session, { type: "slider", id: "s9", value: 1 });
  console.log("5. unknown slider id rejected:", !bad.ok, "|", JSON.stringify(bad.error));
  const badType = await interact(6, session, { type: "explode", payload: "print('hack')" });
  console.log("   unknown type rejected:", !badType.ok, "|", JSON.stringify(badType.error));

  // ---- 6. rerun tears down and rebuilds ---------------------------------
  const r2 = await runCode(7, learner, ["matplotlib"]);
  console.log("6. rerun ok:", r2.ok, "| new session token:", r2.interact.session, "(differs:", r2.interact.session !== session, ")");
  const stale = await interact(8, session, { type: "click", image: 0, x: 0.5, y: 0.5 });
  console.log("   stale token rejected:", !stale.ok, "|", JSON.stringify(stale.error?.slice(0, 60)));

  // ---- 7. plain non-interactive run still gets closed figure collection -
  const r3 = await runCode(9, `import matplotlib\nimport matplotlib.pyplot as plt\nfig, ax = plt.subplots()\nax.plot([1, 2], [3, 4])\nprint("plain run")`, ["matplotlib"]);
  console.log("7. plain run ok:", r3.ok, "| images:", r3.images.length, "| interact:", r3.interact);

  // ---- 8. Part M frames regression ---------------------------------------
  const anim = `import matplotlib
import base64, io
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.animation import FuncAnimation
fig, ax = plt.subplots()
line, = ax.plot([], [])
ax.set_xlim(0, 1); ax.set_ylim(-1, 1)
def init():
    line.set_data([], [])
    return (line,)
def update(frame):
    x = np.linspace(0, 1, frame + 2)
    line.set_data(x, np.sin(2 * np.pi * x))
    return (line,)
anim = FuncAnimation(fig, update, init_func=init, frames=3, interval=100)
fig.canvas.draw()
anim._init_draw()
imgs = []
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    imgs.append(base64.b64encode(buf.getvalue()).decode())
__anim_frames__ = {"images": imgs, "labels": ["f1", "f2", "f3"], "title": "regression"}
print("frames built:", len(imgs))
`;
  const r4 = await runCode(10, anim, ["matplotlib"]);
  console.log("8. anim run ok:", r4.ok, "| frames:", r4.frames ? r4.frames.images.length : null, "| interact:", r4.interact);

  console.log("HARNESS DONE");
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
