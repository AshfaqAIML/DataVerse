"""Probe P4: backends and headless rendering on the pinned build."""
import io
import matplotlib
import matplotlib.pyplot as plt

print("=== get_backend / isinteractive ===")
print("backend:", matplotlib.get_backend())
print("isinteractive:", plt.isinteractive())

print("\n=== ion / ioff flip isinteractive (agg-safe) ===")
plt.ioff()
print("after ioff:", plt.isinteractive())
plt.ion()
print("after ion:", plt.isinteractive())
plt.ioff()
print("restored ioff:", plt.isinteractive())

print("\n=== FigureCanvasAgg direct (no pyplot) ===")
from matplotlib.figure import Figure
from matplotlib.backends.backend_agg import FigureCanvasAgg
fig = Figure(figsize=(4.0, 3.0), dpi=100)
canvas = FigureCanvasAgg(fig)
ax = fig.subplots()
ax.plot([0, 1, 2], [3, 1, 4])
ax.set_title("headless, no pyplot")
canvas.draw()
buf = io.BytesIO()
fig.savefig(buf, format="png")
data = buf.getvalue()
print("png bytes:", len(data), "| signature:", data[:4] == b"\x89PNG",
      "| IHDR w:", int.from_bytes(data[16:20], "big"),
      "| h:", int.from_bytes(data[20:24], "big"))
print("fig in pyplot registry (should be False):", fig in list(map(plt.figure, plt.get_fignums())) if plt.get_fignums() else False)

print("\n=== use() / switch_backend semantics ===")
try:
    matplotlib.use("agg")
    print("use('agg') after import: OK ->", matplotlib.get_backend())
except Exception as e:
    print("use raised:", type(e).__name__, e)
try:
    plt.switch_backend("agg")
    print("switch_backend('agg'): OK ->", matplotlib.get_backend())
except Exception as e:
    print("switch_backend raised:", type(e).__name__, e)

print("\n=== unsupported GUI backend behaves how? ===")
try:
    matplotlib.use("tkagg")
    print("tkagg loaded?!", matplotlib.get_backend())
except Exception as e:
    print("use('tkagg') ->", type(e).__name__, ":", str(e)[:90])
print("backend now:", matplotlib.get_backend())

print("\n=== canvas print_to_buffer / tostring_rgba ===")
fig2, ax2 = plt.subplots(figsize=(3.2, 2.4), dpi=100)
ax2.bar([0, 1, 2], [5, 3, 8])
fig2.canvas.draw()
w, h = canvas2 = fig2.canvas.get_width_height()
print("get_width_height:", (w, h))
buf2 = io.BytesIO()
fig2.canvas.print_png(buf2)
print("print_png bytes:", len(buf2.getvalue()))
plt.close("all")
print("fignums after close('all'):", plt.get_fignums())

print("\n=== draw_idle exists on agg canvas ===")
fig3, ax3 = plt.subplots()
ax3.plot([1, 2], [1, 2])
print("draw_idle callable:", callable(fig3.canvas.draw_idle))
fig3.canvas.draw_idle()
fig3.canvas.draw()
print("drew fine after draw_idle")
plt.close("all")
