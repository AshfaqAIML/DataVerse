# Part Q probe 1 — API surface for testing/workflow lessons (venv, pinned build).
# Prints everything; run with .venv-mpl/bin/python -I probe-q1.py
import io
import hashlib
import inspect

import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

print("version:", matplotlib.__version__)

# --- 1. style library ---------------------------------------------------
import matplotlib.style as mstyle

print("style count:", len(plt.style.library))
print("has default:", "default" in plt.style.library)
seabornish = sorted(k for k in plt.style.library if "seaborn" in k)
print("seaborn styles:", seabornish[:4])
print("classic present:", "classic" in plt.style.library)
try:
    mstyle.reload_library()
    print("reload_library: ok, count still", len(plt.style.library))
except Exception as e:
    print("reload_library FAILED:", type(e).__name__, e)

# --- 2. cachedir / configdir --------------------------------------------
print("cachedir:", matplotlib.get_cachedir())
print("configdir:", matplotlib.get_configdir())
import os
print("cache exists:", os.path.isdir(matplotlib.get_cachedir()))
print("matplotlibrc present in configdir:", os.path.isfile(
    os.path.join(matplotlib.get_configdir(), "matplotlibrc")))

# --- 3. axes/artist getters for tests ------------------------------------
fig, ax = plt.subplots(figsize=(6, 4))
x = np.arange(1, 9)
y = np.array([120, 145, 139, 180, 205, 232, 210, 260])
ln, = ax.plot(x, y, marker="o", label="durian")
ax.bar(x - 0.4, y // 2, label="half-orders")
ax.legend()

print("get_xlim:", ax.get_xlim())
print("get_ylim:", ax.get_ylim())
ticks = ax.get_xticks()
print("get_xticks[:5]:", [round(float(t), 1) for t in ticks[:5]])
lbls = [t.get_text() for t in ax.get_xticklabels()]
print("get_xticklabels texts[:5]:", lbls[:5])
print("xticklabel type:", type(ax.get_xticklabels()[0]).__name__)
handles, labels = ax.get_legend_handles_labels()
print("legend handles:", [h.__class__.__name__ for h in handles], "| labels:", labels)
print("line get_ydata[:3]:", ln.get_ydata()[:3].tolist())
print("line get_label:", ln.get_label())
print("lines on axes:", len(ax.lines), "| patches:", len(ax.patches))
print("ax.get_children count:", len(ax.get_children()))

# --- 4. np.testing.assert_allclose ---------------------------------------
print("assert_allclose sig:", str(inspect.signature(np.testing.assert_allclose))[:60])
np.testing.assert_allclose(y, y, rtol=1e-7)
print("assert_allclose pass: True")
try:
    np.testing.assert_allclose(y, y + 1.0, rtol=1e-7)
except AssertionError as e:
    msg = str(e)
    print("fail first line:", msg.splitlines()[0])
    print("fail last line:", msg.splitlines()[-1])

# --- 5. unittest deterministic summary -----------------------------------
import unittest

def weekly_growth(orders):
    return [round(b - a, 1) for a, b in zip(orders[:-1], orders[1:])]

class TestGrowth(unittest.TestCase):
    def test_known_value(self):
        self.assertEqual(weekly_growth([120, 145, 139]), [25, -6])
    def test_length(self):
        self.assertEqual(len(weekly_growth([1, 2, 3, 4])), 3)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestGrowth)
buf = io.StringIO()
res = unittest.TextTestRunner(stream=buf, verbosity=0).run(suite)
print("unittest testsRun:", res.testsRun, "| failures:", len(res.failures),
      "| errors:", len(res.errors), "| ok:", res.wasSuccessful())

class TestFailing(unittest.TestCase):
    def test_wrong(self):
        self.assertEqual(1, 2)

suite2 = unittest.defaultTestLoader.loadTestsFromTestCase(TestFailing)
buf2 = io.StringIO()
res2 = unittest.TextTestRunner(stream=buf2, verbosity=0).run(suite2)
print("failing run: testsRun", res2.testsRun, "| failures", len(res2.failures),
      "| ok:", res2.wasSuccessful())
first = res2.failures[0][1].strip().splitlines()[-1]
print("failure final line:", first)
plt.close(fig)

# --- 6. canvas draw -------------------------------------------------------
fig2, ax2 = plt.subplots()
ax2.plot([0, 1], [0, 1])
print("canvas type:", type(fig2.canvas).__name__)
fig2.canvas.draw()
print("canvas.draw: ok")
renderer = fig2.canvas.get_renderer()
print("renderer type:", type(renderer).__name__)

# --- 7. savefig determinism within one process ----------------------------
bufA = io.BytesIO(); bufB = io.BytesIO()
fig2.savefig(bufA, format="png", dpi=80)
fig2.savefig(bufB, format="png", dpi=80)
print("same-process PNG identical:",
      hashlib.md5(bufA.getvalue()).hexdigest() == hashlib.md5(bufB.getvalue()).hexdigest())
bufS1 = io.BytesIO(); bufS2 = io.BytesIO()
fig2.savefig(bufS1, format="svg")
fig2.savefig(bufS2, format="svg")
print("same-process SVG identical:",
      hashlib.md5(bufS1.getvalue()).hexdigest() == hashlib.md5(bufS2.getvalue()).hexdigest())
plt.close(fig2)

# --- 8. matplotlib.testing.compare availability ---------------------------
from matplotlib.testing.compare import compare_images
print("compare_images sig:", str(inspect.signature(compare_images)))
print("compare_images doc first line:",
      (compare_images.__doc__ or "").strip().splitlines()[0])

# --- 9. rng reproducibility ------------------------------------------------
a = np.random.default_rng(42).normal(0, 1, 3)
b = np.random.default_rng(42).normal(0, 1, 3)
print("rng(42) reproducible:", np.array_equal(a, b))
print("rng values:", [round(float(v), 6) for v in a])
