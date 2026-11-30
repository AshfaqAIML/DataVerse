"""Probe Part E APIs, part 3 — engine params, error messages, positions."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import numpy as np
import warnings

print("=== ConstrainedLayoutEngine.get() ===")
fig, axs = plt.subplots(1, 2, layout="constrained")
eng = fig.get_layout_engine()
params = eng.get()
print("params:", {k: v for k, v in params.items()})
eng.set(w_pad=0.1, h_pad=0.2, wspace=0.03, hspace=0.05)
params2 = eng.get()
print("after set:", {k: params2[k] for k in ("w_pad", "h_pad", "wspace", "hspace")})
plt.close(fig)

print("\n=== tight_layout engine params ===")
fig, axs = plt.subplots(2, 2, layout="tight")
eng = fig.get_layout_engine()
print("type:", type(eng).__name__)
try:
    print("get:", eng.get())
except Exception as e:
    print("get() ->", type(e).__name__ + ":", str(e).splitlines()[-1])
plt.close(fig)

print("\n=== set_layout_engine on drawn fig (warning) ===")
fig, axs = plt.subplots(1, 2)
fig.canvas.draw()
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    fig.set_layout_engine("constrained")
    print("warnings:", [str(x.message)[:100] for x in w])
plt.close(fig)

print("\n=== error messages for mistakes ===")
fig, axs = plt.subplots(1, 2)
try:
    axs[0, 0]
except Exception as e:
    print("axs[0,0] on 1x2 ->", type(e).__name__ + ":", str(e).splitlines()[-1])
try:
    axs.plot([1], [1])
except Exception as e:
    print("axs.plot ->", type(e).__name__ + ":", str(e).splitlines()[-1][:100])
plt.close(fig)

fig, ax = plt.subplots()
try:
    ax[0]
except Exception as e:
    print("ax[0] on single Axes ->", type(e).__name__ + ":", str(e).splitlines()[-1])
plt.close(fig)

try:
    fig, (a, b, c) = plt.subplots(1, 2)
except Exception as e:
    print("unpack 3 of 1x2 ->", type(e).__name__ + ":", str(e).splitlines()[-1][:110])
    plt.close("all")

print("\n=== gridspec ratios positions ===")
fig, axs = plt.subplots(2, 2, width_ratios=[2, 1], height_ratios=[1, 2])
for (r, c), ax in np.ndenumerate(axs):
    p = ax.get_position()
    print("ax[%d,%d] x0=%.4f x1=%.4f y0=%.4f y1=%.4f" % (r, c, p.x0, p.x1, p.y0, p.y1))
plt.close(fig)

print("\n=== subplots(gridspec_kw) positions ===")
fig, axs = plt.subplots(2, 2, gridspec_kw={"width_ratios": [2, 1], "wspace": 0.5})
p = axs[0, 0].get_position()
print("x0=%.4f w=%.4f" % (p.x0, p.width))
plt.close(fig)

print("\n=== GridSpec direct construction ===")
fig = plt.figure(figsize=(6, 4))
gs = gridspec.GridSpec(2, 2, figure=fig)
ax_a = fig.add_subplot(gs[0, 0])
print("axes:", len(fig.axes))
plt.close(fig)

print("\n=== GridSpec.update / tight_layout on gridspec fig ===")
fig = plt.figure(figsize=(6, 4))
gs = fig.add_gridspec(2, 2)
for r in range(2):
    for c in range(2):
        fig.add_subplot(gs[r, c])
print("before update left:", gs.get_subplot_params(fig).left)
plt.close(fig)

print("\n=== mosaic with width_ratios ===")
fig, d = plt.subplot_mosaic("AB", width_ratios=[3, 1])
pa, pb = d["A"].get_position(), d["B"].get_position()
print("A width=%.4f B width=%.4f" % (pa.width, pb.width))
plt.close(fig)

print("\n=== subplot_mosaic default figsize ===")
fig, d = plt.subplot_mosaic("AB")
print("default size:", fig.get_size_inches())
plt.close(fig)

print("\n=== suptitle + supxlabel on 2x2 with label_outer ===")
fig, axs = plt.subplots(2, 2, sharex="col", sharey="row", figsize=(7, 5))
for i, ax in enumerate(axs.flat):
    ax.set_xlabel(f"xlabel {i}")
    ax.set_ylabel(f"ylabel {i}")
    ax.set_title(f"panel {i}")
for ax in axs.flat:
    ax.label_outer()
fig.suptitle("Four cities, one question")
fig.supxlabel("Week of the season")
fig.supylabel("Orders per week")
print("suptitle:", fig._suptitle.get_text())
print("supxlabel:", fig.get_supxlabel() if hasattr(fig, "get_supxlabel") else "n/a")
print("supylabel:", fig.get_supylabel() if hasattr(fig, "get_supylabel") else "n/a")
print("inner xlabel [0,0]:", repr(axs[0, 0].get_xlabel()))
print("outer xlabel [1,0]:", repr(axs[1, 0].get_xlabel()))
plt.close(fig)

print("\n=== shared limits propagate ===")
fig, axs = plt.subplots(2, 1, sharex=True)
axs[0].set_xlim(2, 9)
print("axs[1] xlim:", axs[1].get_xlim())
axs[1].set_xlim(0, 5)
print("axs[0] xlim after other sets:", axs[0].get_xlim())
plt.close(fig)

print("\n=== unshared same-limits comparison ===")
fig, (a, b) = plt.subplots(1, 2)
a.set_xlim(0, 10); b.set_xlim(0, 5)
print("independent:", a.get_xlim(), b.get_xlim())
plt.close(fig)

print("\n=== twinx quick check (related concept) ===")
fig, ax1 = plt.subplots()
ax2 = ax1.twinx()
ax1.plot([1, 2, 3], [10, 20, 30], color="teal")
ax2.plot([1, 2, 3], [0.1, 0.2, 0.3], color="#b45309")
print("twin zorder:", ax2.get_zorder())
print("twin shares x:", ax2._sharex is ax1)
plt.close(fig)

print("\n=== inset_axes quick check (related concept) ===")
fig, ax = plt.subplots()
axins = ax.inset_axes([0.6, 0.6, 0.35, 0.35])
print("inset created:", axins.get_position())
plt.close(fig)

print("\n=== constrained vs tight with colorbar + suptitle (rendered OK) ===")
for engine in ["constrained", "tight"]:
    fig, axs = plt.subplots(1, 2, layout=engine, figsize=(7, 3))
    im = axs[0].scatter([1, 2, 3], [1, 2, 3], c=[1, 2, 3])
    fig.colorbar(im, ax=axs[0], label="value")
    fig.suptitle(f"engine: {engine}")
    fig.canvas.draw()  # forces the layout to run
    print(engine, "rendered ok")
    plt.close(fig)

print("\n=== the collision demo (no engine, long titles) ===")
fig, axs = plt.subplots(2, 2, figsize=(5, 3.2))
axs[0, 0].set_title("A very long top-left panel title that will collide")
axs[0, 1].set_title("Right neighbor title")
fig.suptitle("The suptitle sits on top of panel titles without a layout engine", fontsize=11)
print("collision figure built (no engine):", fig.get_layout_engine())
plt.close(fig)
