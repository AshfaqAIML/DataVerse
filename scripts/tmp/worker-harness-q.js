/**
 * Round 29 browser-engine probe — Part Q API surface in the REAL Pyodide
 * engine (public/workers/pyodide-runner.js under a Node shim), same pattern
 * as Round 28's worker-harness-p2.js. Probes the exact APIs Part Q's
 * browser-run code (cards, exercises, demos, project) will use.
 */
const path = require("path");
const fs = require("node:fs");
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

let seq = 0;
async function run(code) {
  const id = "q" + ++seq;
  self.onmessage({ data: { id, code, packages: ["matplotlib"] } });
  return waitFor(id);
}

const AGG = "import matplotlib\nmatplotlib.use('agg', force=True)\n";

const items = [
  {
    id: "q-br-1-unittest",
    code: `${AGG}import io, unittest
def growth(o):
    return [b - a for a, b in zip(o[:-1], o[1:])]
class T(unittest.TestCase):
    def test_known(self):
        self.assertEqual(growth([120, 145, 139]), [25, -6])
    def test_len(self):
        self.assertEqual(len(growth([1, 2, 3, 4])), 3)
suite = unittest.defaultTestLoader.loadTestsFromTestCase(T)
res = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("testsRun:", res.testsRun, "| failures:", len(res.failures), "| ok:", res.wasSuccessful())`,
  },
  {
    id: "q-br-2-assert-allclose",
    code: `import numpy as np
np.testing.assert_allclose([1.0, 2.0], [1.0, 2.0], rtol=1e-7)
print("pass: True")
try:
    np.testing.assert_allclose([1.0, 2.0], [1.0, 3.0], rtol=1e-7)
except AssertionError as e:
    print("fail first line:", str(e).splitlines()[0])`,
  },
  {
    id: "q-br-3-dirs",
    code: `${AGG}import matplotlib
print("cachedir:", matplotlib.get_cachedir())
print("configdir:", matplotlib.get_configdir())`,
  },
  {
    id: "q-br-4-style-library",
    code: `${AGG}import matplotlib.style as st
print("library count:", len(st.library))
st.reload_library()
print("reload ok, count:", len(st.library))
print("classic in library:", "classic" in st.library)`,
  },
  {
    id: "q-br-5-rng",
    code: `import numpy as np
a = np.random.default_rng(42).normal(0, 1, 3)
b = np.random.default_rng(42).normal(0, 1, 3)
print("rng reproducible:", np.array_equal(a, b))
print("values:", [round(float(v), 6) for v in a])`,
  },
  {
    id: "q-br-6-png-determinism",
    code: `${AGG}import io, hashlib
import matplotlib.pyplot as plt
import numpy as np
fig, ax = plt.subplots(figsize=(4, 3), dpi=100)
ax.plot(np.arange(8), [120, 145, 139, 180, 205, 232, 210, 260])
bufA, bufB = io.BytesIO(), io.BytesIO()
fig.savefig(bufA, format="png", dpi=100)
fig.savefig(bufB, format="png", dpi=100)
print("in-engine PNG identical:", hashlib.md5(bufA.getvalue()).hexdigest() == hashlib.md5(bufB.getvalue()).hexdigest())
print("png md5:", hashlib.md5(bufA.getvalue()).hexdigest())
print("png starts:", bufA.getvalue()[:8])`,
  },
  {
    id: "q-br-7-svg-recipe",
    code: `${AGG}import io, hashlib
import matplotlib.pyplot as plt
import numpy as np
matplotlib.rcParams["svg.hashsalt"] = "durian-delight"
fig, ax = plt.subplots(figsize=(4, 3), dpi=100)
ax.plot(np.arange(8), [120, 145, 139, 180, 205, 232, 210, 260])
bufA, bufB = io.BytesIO(), io.BytesIO()
fig.savefig(bufA, format="svg", metadata={"Date": None})
fig.savefig(bufB, format="svg", metadata={"Date": None})
print("in-engine SVG identical:", hashlib.md5(bufA.getvalue()).hexdigest() == hashlib.md5(bufB.getvalue()).hexdigest())
print("dc:date absent:", b"<dc:date>" not in bufA.getvalue())`,
  },
  {
    id: "q-br-8-ticklabels",
    code: `${AGG}import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([-1, 0, 1, 2], [0, 1, 0, 1])
fig.canvas.draw()
lbls = [t.get_text() for t in ax.get_xticklabels()]
print("tick texts:", lbls)
print("first minus is U+2212:", lbls[0] == "\\u22121")`,
  },
  {
    id: "q-br-9-legend-handles",
    code: `${AGG}import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([1, 2], [3, 4], label="durian")
ax.bar([0, 1], [2, 3], label="orders")
h, labels = ax.get_legend_handles_labels()
print("handles:", [x.__class__.__name__ for x in h], "| labels:", labels)`,
  },
  {
    id: "q-br-10-getylim-repr",
    code: `${AGG}import matplotlib.pyplot as plt
fig, ax = plt.subplots()
ax.plot([0, 10], [0, 100])
print("get_ylim:", ax.get_ylim())
print("as floats:", [float(v) for v in ax.get_ylim()])`,
  },
];

function normalize(s) {
  return s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trim();
}

async function main() {
  for (const item of items) {
    const r = await run(item.code);
    if (r.error) {
      console.log(`ERROR ${item.id}`);
      console.log("   ", String(r.error).slice(-240));
      continue;
    }
    console.log(`RAN   ${item.id}`);
    const out = normalize(r.stdout ?? "");
    for (const line of out.split("\n")) console.log("    ", line);
  }
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
