"""Probe Part E APIs on the pinned build (matplotlib 3.8.4)."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
import inspect

print("=== plt.subplot ===")
print(inspect.signature(plt.subplot))

print("\n=== fig.add_gridspec ===")
print(inspect.signature(plt.figure().add_gridspec))
plt.close("all")

print("\n=== plt.subplot_mosaic ===")
print(inspect.signature(plt.subplot_mosaic))

print("\n=== fig.tight_layout ===")
print(inspect.signature(plt.figure().tight_layout))
plt.close("all")

print("\n=== fig.set_layout_engine ===")
print(inspect.signature(plt.figure().set_layout_engine))
plt.close("all")

print("\n=== fig.subplots_adjust ===")
print(inspect.signature(plt.figure().subplots_adjust))
plt.close("all")

print("\n=== ax.label_outer ===")
fig, ax = plt.subplots()
print(inspect.signature(ax.label_outer))

print("\n=== fig.supxlabel / supylabel / suptitle ===")
print(inspect.signature(fig.supxlabel))
print(inspect.signature(fig.supylabel))
print(inspect.signature(fig.suptitle))
plt.close("all")

print("\n=== GridSpecFromSubplotSpec ===")
print(inspect.signature(gridspec.GridSpecFromSubplotSpec))

print("\n=== GridSpec.__getitem__ doc (slicing) ===")
gs = gridspec.GridSpec(2, 3)
print("gs[0, :]", type(gs[0, :]))
print("gs[:, 1]", type(gs[:, 1]))
print("gs[0, 0]", type(gs[0, 0]))
print("gs[0, :].get_geometry()", gs[0, :].get_geometry())

print("\n=== squeeze behaviour ===")
fig, a = plt.subplots(2, 2); print("2x2:", a.shape, type(a).__name__); plt.close(fig)
fig, a = plt.subplots(1, 2); print("1x2:", a.shape, type(a).__name__); plt.close(fig)
fig, a = plt.subplots(2, 1); print("2x1:", a.shape, type(a).__name__); plt.close(fig)
fig, a = plt.subplots(1, 1); print("1x1:", type(a).__name__); plt.close(fig)
fig, a = plt.subplots(2, 2, squeeze=False); print("2x2 sq=False:", a.shape); plt.close(fig)
fig, a = plt.subplots(1, 2, squeeze=False); print("1x2 sq=False:", a.shape); plt.close(fig)

print("\n=== default subplot params ===")
fig = plt.figure()
p = fig.subplotpars
print("left", p.left, "right", p.right, "bottom", p.bottom, "top", p.top)
print("wspace", p.wspace, "hspace", p.hspace)
plt.close(fig)

print("\n=== sharex='col' semantics ===")
fig, axs = plt.subplots(2, 2, sharex="col", sharey="row")
axs[0, 0].set_xlim(0, 5)
print("axs[1,0] xlim after axs[0,0] set:", axs[1, 0].get_xlim())
print("axs[0,1] xlim (independent):", axs[0, 1].get_xlim())
print("shared x object identity [0,0] vs [1,0]:", axs[0, 0].xaxis is axs[1, 0].xaxis)
print("_sharex ref:", axs[1, 0]._sharex is axs[0, 0])
plt.close(fig)

print("\n=== label_outer ===")
fig, axs = plt.subplots(2, 2, sharex=True, sharey=True)
for ax in axs.flat:
    ax.label_outer()
print("[0,0] xlabel:", repr(axs[0, 0].get_xlabel()), "visible:", axs[0, 0].xaxis.get_label().get_visible())
print("[1,0] xlabel visible:", axs[1, 0].xaxis.get_label().get_visible())
print("[0,1] ylabel visible:", axs[0, 1].yaxis.get_label().get_visible())
print("[0,0] ylabel visible:", axs[0, 0].yaxis.get_label().get_visible())
# tick labels hidden too?
print("[0,0] xticklabels visible:", axs[0, 0].xaxis.get_ticklabels()[0].get_visible())
plt.close(fig)

print("\n=== subplot_mosaic ===")
fig, mice = plt.subplot_mosaic("""
    AB
    AC
    """)
print("keys:", list(mice.keys()))
print("A is Axes:", type(mice["A"]).__name__)
plt.close(fig)
fig, d = plt.subplot_mosaic([["main", "side"], ["main", "side2"]])
print("nested-list keys:", list(d.keys()))
plt.close(fig)
fig, e = plt.subplot_mosaic("AB\n.C")
print("dot-skip keys:", list(e.keys()), "axes count:", len(fig.axes))
plt.close(fig)

print("\n=== layout engines in 3.8.4 ===")
fig = plt.figure(layout="constrained")
print("engine:", fig.get_layout_engine().__class__.__name__)
plt.close(fig)
fig = plt.figure(layout="tight")
print("tight engine:", fig.get_layout_engine().__class__.__name__)
plt.close(fig)
fig = plt.figure()
print("default engine:", fig.get_layout_engine())
plt.close(fig)

print("\n=== width_ratios / height_ratios via subplots ===")
fig, axs = plt.subplots(1, 3, width_ratios=[3, 1, 1], height_ratios=[1])
pos = [a.get_position() for a in axs]
for i, p in enumerate(pos):
    print(f"ax{i}: x0={p.x0:.4f} x1={p.x1:.4f} w={p.width:.4f}")
plt.close(fig)

print("\n=== subplots_adjust effect ===")
fig, axs = plt.subplots(2, 2)
fig.subplots_adjust(left=0.2, right=0.9, bottom=0.2, top=0.85, wspace=0.4, hspace=0.5)
p = axs[0, 0].get_position()
print("ax[0,0] after adjust: x0=%.4f y0=%.4f x1=%.4f y1=%.4f" % (p.x0, p.y0, p.x1, p.y1))
plt.close(fig)

print("\n=== grid positions formula check (for TS parity) ===")
fig = plt.figure()
gs = fig.add_gridspec(2, 3, left=0.125, right=0.9, bottom=0.11, top=0.88, wspace=0.2, hspace=0.2)
bottoms, tops, lefts, rights = gs.get_grid_positions(fig)
import numpy as np
print("lefts:", np.round(lefts, 6).tolist())
print("rights:", np.round(rights, 6).tolist())
print("bottoms:", np.round(bottoms, 6).tolist())
print("tops:", np.round(tops, 6).tolist())
plt.close(fig)

print("\n=== tight_layout with suptitle ===")
fig, axs = plt.subplots(2, 2, figsize=(6, 4))
for i, ax in enumerate(axs.flat):
    ax.set_title(f"panel {i}")
    ax.set_xlabel("x label")
    ax.set_ylabel("y label")
fig.suptitle("The whole story")
fig.tight_layout()
print("tight done; suptitle y:", fig._suptitle.get_position())
plt.close(fig)

print("\n=== constrained + suptitle + colorbar ===")
fig, axs = plt.subplots(1, 2, layout="constrained", figsize=(7, 3))
im = axs[0].scatter([1, 2, 3], [1, 2, 3], c=[1, 2, 3])
fig.colorbar(im, ax=axs[0], label="value")
fig.suptitle("constrained handles all of it")
print("engine after constrained:", fig.get_layout_engine().__class__.__name__)
plt.close(fig)

print("\n=== subplot() 3-digit code ===")
fig = plt.figure()
ax1 = fig.add_subplot(221)
ax2 = fig.add_subplot(222)
ax3 = fig.add_subplot(223)
ax4 = fig.add_subplot(224)
print("4 axes:", len(fig.axes))
print("pos of 221:", "%.4f,%.4f,%.4f,%.4f" % (ax1.get_position().x0, ax1.get_position().y0, ax1.get_position().x1, ax1.get_position().y1))
plt.close(fig)

print("\n=== add_subplot with SubplotSpec ===")
fig = plt.figure()
gs = fig.add_gridspec(3, 3)
ax_big = fig.add_subplot(gs[0:2, :])
ax_small1 = fig.add_subplot(gs[2, 0])
ax_small2 = fig.add_subplot(gs[2, 1:])
print("big:", "%.4f x %.4f" % (ax_big.get_position().width, ax_big.get_position().height))
print("axes:", len(fig.axes))
plt.close(fig)

print("\n=== nested GridSpecFromSubplotSpec ===")
fig = plt.figure()
outer = fig.add_gridspec(1, 2)
inner = gridspec.GridSpecFromSubplotSpec(2, 2, subplot_spec=outer[0])
ax_a = fig.add_subplot(inner[0, 0])
ax_b = fig.add_subplot(inner[1, 1])
ax_c = fig.add_subplot(outer[1])
print("axes:", len(fig.axes))
plt.close(fig)

print("\n=== sharex error message (bad value) ===")
try:
    plt.subplots(2, 2, sharex="banana")
except Exception as e:
    print(type(e).__name__ + ":", str(e).splitlines()[-1])

print("\n=== mosaic duplicate label error ===")
try:
    fig, d = plt.subplot_mosaic("AA\nAB")
except Exception as e:
    print(type(e).__name__ + ":", str(e).splitlines()[-1])
else:
    print("no error — AA over two rows is legal (spanning!)")
    print("keys:", list(d.keys()))
    plt.close(fig)

print("\n=== get_subplotpars readback ===")
fig, axs = plt.subplots(2, 2)
p = fig.subplotpars
print("left=%.3f right=%.3f bottom=%.3f top=%.3f wspace=%.3f hspace=%.3f" % (p.left, p.right, p.bottom, p.top, p.wspace, p.hspace))
plt.close(fig)
