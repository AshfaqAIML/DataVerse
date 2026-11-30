"""Probe Part E APIs, part 2 — label_outer details, mosaic, engines."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import numpy as np

print("=== label_outer with real labels, after draw ===")
fig, axs = plt.subplots(2, 2, sharex=True, sharey=True)
for i, ax in enumerate(axs.flat):
    ax.set_xlabel(f"x{i}")
    ax.set_ylabel(f"y{i}")
    ax.plot([0, 1], [0, 1])
for ax in axs.flat:
    ax.label_outer()
fig.canvas.draw()
print("[0,0] xlabel:", axs[0, 0].get_xlabel(), "visible:", axs[0, 0].xaxis.label.get_visible())
print("[1,0] xlabel:", axs[1, 0].get_xlabel(), "visible:", axs[1, 0].xaxis.label.get_visible())
print("[0,0] ylabel:", axs[0, 0].get_ylabel(), "visible:", axs[0, 0].yaxis.label.get_visible())
print("[0,1] ylabel:", axs[0, 1].get_ylabel(), "visible:", axs[0, 1].yaxis.label.get_visible())
tl00 = [t.get_text() or "(blank)" for t in axs[0, 0].get_xticklabels()]
print("[0,0] xticklabel texts:", tl00)
plt.close(fig)

print("\n=== label_outer(remove_inner_ticks=True) ===")
fig, axs = plt.subplots(2, 2, sharex=True, sharey=True)
for i, ax in enumerate(axs.flat):
    ax.set_xlabel(f"x{i}"); ax.set_ylabel(f"y{i}"); ax.plot([0, 1], [0, 1])
for ax in axs.flat:
    ax.label_outer(remove_inner_ticks=True)
fig.canvas.draw()
print("[0,0] xticklabels:", [t.get_text() for t in axs[0, 0].get_xticklabels()])
print("[1,0] xticklabels:", [t.get_text() for t in axs[1, 0].get_xticklabels()])
plt.close(fig)

print("\n=== sharex=True axis identity ===")
fig, axs = plt.subplots(2, 1, sharex=True)
print("same xaxis object:", axs[0].xaxis is axs[1].xaxis)
print("_sharex set on [1]:", axs[1]._sharex is axs[0])
print("sharex group:", axs[0].get_shared_x_axes())
plt.close(fig)

print("\n=== sharex allowed values ===")
for v in [True, False, "all", "col", "row", "none"]:
    fig, axs = plt.subplots(2, 2, sharex=v)
    plt.close(fig)
    print("sharex=%r ok" % v)
try:
    plt.subplots(2, 2, sharex="banana")
except Exception as e:
    print("sharex='banana' ->", type(e).__name__ + ":", str(e).splitlines()[-1])

print("\n=== mosaic spanning via repeated labels ===")
fig, d = plt.subplot_mosaic("AA\n.B")
print("keys:", list(d.keys()), "axes:", len(fig.axes))
pos_a = d["A"].get_position()
print("A spans x0=%.3f x1=%.3f y0=%.3f y1=%.3f" % (pos_a.x0, pos_a.x1, pos_a.y0, pos_a.y1))
pos_b = d["B"].get_position()
print("B spans x0=%.3f x1=%.3f y0=%.3f y1=%.3f" % (pos_b.x0, pos_b.x1, pos_b.y0, pos_b.y1))
plt.close(fig)

print("\n=== mosaic per_subplot_kw ===")
fig, d = plt.subplot_mosaic("AB", per_subplot_kw={"A": {"facecolor": "0.9"}})
print("A facecolor:", d["A"].get_facecolor())
plt.close(fig)

print("\n=== mosaic empty_sentinel ===")
fig, d = plt.subplot_mosaic("A#\n#B", empty_sentinel="#")
print("keys:", list(d.keys()), "axes:", len(fig.axes))
plt.close(fig)

print("\n=== mosaic + sharex ===")
fig, d = plt.subplot_mosaic("AB\nCD", sharex=True, sharey=True)
print("mosaic shared ok")
plt.close(fig)

print("\n=== subplot 3-digit boundaries ===")
fig = plt.figure()
try:
    fig.add_subplot(345)
    print("345 ok")
except Exception as e:
    print("345 ->", type(e).__name__ + ":", str(e).splitlines()[-1])
plt.close(fig)
fig = plt.figure()
try:
    fig.add_subplot(1000)
except Exception as e:
    print("1000 ->", type(e).__name__ + ":", str(e).splitlines()[-1])
plt.close(fig)

print("\n=== tight_layout rect param ===")
fig, axs = plt.subplots(2, 2)
fig.suptitle("big title")
fig.tight_layout(rect=[0, 0, 1, 0.94])
print("tight rect ok")
plt.close(fig)

print("\n=== constrained engine methods ===")
fig, axs = plt.subplots(1, 2, layout="constrained")
eng = fig.get_layout_engine()
print("engine:", type(eng).__name__)
print("has set:", hasattr(eng, "set"), "w_pad:", eng.get("w_pad"), "h_pad:", eng.get("h_pad"), "hspace:", eng.get("hspace"))
fig.get_layout_engine().set(w_pad=0.1, h_pad=0.1, wspace=0.02)
print("after set:", eng.get("w_pad"), eng.get("wspace"))
plt.close(fig)

print("\n=== set_layout_engine('constrained') on existing fig ===")
fig, axs = plt.subplots(1, 2)
fig.set_layout_engine("constrained")
print("engine:", type(fig.get_layout_engine()).__name__)
fig.set_layout_engine("tight")
print("switched to:", type(fig.get_layout_engine()).__name__)
fig.set_layout_engine("none")
print("none engine:", fig.get_layout_engine())
plt.close(fig)

print("\n=== warning: set_layout_engine after use ===")
import warnings
fig, axs = plt.subplots(1, 2)
fig.canvas.draw()
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    fig.set_layout_engine("constrained")
    print("warnings:", [str(x.message) for x in w])
plt.close(fig)

print("\n=== subplots indexing error messages ===")
fig, axs = plt.subplots(1, 2)
try:
    axs[0, 0]
except Exception as e:
    print("axs[0,0] on 1x2 ->", type(e).__name__ + ":", str(e).splitlines()[-1])
try:
    axs.plot([1], [1])
except Exception as e:
    print("axs.plot ->", type(e).__name__ + ":", str(e).splitlines()[-1][:90])
plt.close(fig)
fig, ax = plt.subplots()
try:
    ax[0].plot([1], [1])
except Exception as e:
    print("ax[0] on single ->", type(e).__name__ + ":", str(e).splitlines()[-1])
plt.close(fig)

print("\n=== flat / ravel iteration ===")
fig, axs = plt.subplots(2, 3)
print("len flat:", len(axs.flat))
print("enumerate order (titles):")
for i, ax in enumerate(axs.flat):
    ax.set_title(f"t{i}")
print([ax.get_title() for ax in axs.flat])
plt.close(fig)

print("\n=== unpacking patterns ===")
fig, (ax_left, ax_right) = plt.subplots(1, 2); plt.close(fig)
fig, ((ax_a, ax_b), (ax_c, ax_d)) = plt.subplots(2, 2); plt.close(fig)
print("unpack 1x2 and 2x2 ok")
try:
    fig, (a, b, c) = plt.subplots(1, 2)
except Exception as e:
    print("unpack 3 of 1x2 ->", type(e).__name__ + ":", str(e).splitlines()[-1][:80])
    plt.close("all")

print("\n=== gridspec ratios via subplots ===")
fig, axs = plt.subplots(2, 2, width_ratios=[2, 1], height_ratios=[1, 2])
pos = axs[1, 0].get_position()
print("ax[1,0] x0=%.4f w=%.4f y0=%.4f h=%.4f" % (pos.x0, pos.width, pos.y0, pos.height))
plt.close(fig)

print("\n=== spanning with subplots is NOT possible directly (needs gridspec) ===")
print("(teaching point: subplots() grids are uniform; spans need add_gridspec)")

print("\n=== gridspec via subplots(gridspec_kw=...) ===")
fig, axs = plt.subplots(2, 2, gridspec_kw={"width_ratios": [2, 1], "wspace": 0.5})
pos = axs[0, 0].get_position()
print("with gridspec_kw: x0=%.4f w=%.4f" % (pos.x0, pos.width))
plt.close(fig)
