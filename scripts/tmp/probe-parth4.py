"""Probe 4: return types + deprecation status of contour/collections APIs,
pcolormesh shading rules, quiver/quiverkey/streamplot readbacks, spy."""
import warnings
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

def f(xs, ys):
    return np.sin(1.3 * xs) * np.cos(1.1 * ys) + 0.2 * xs + 0.05

gx = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(gx, gx)
Z = f(X, Y)

print("=== contour: QuadContourSet inspection paths in 3.8.4 ===")
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    fig, ax = plt.subplots()
    cs = ax.contour(X, Y, Z, levels=[-0.5, 0.0, 0.5])
    _ = cs.levels
    _ = len(cs.allsegs)
    _ = cs.collections
    _ = cs.get_paths() if hasattr(cs, "get_paths") else "no get_paths"
    for warning in w:
        print("WARNING:", str(warning.message)[:110])
    print("levels:", cs.levels.tolist())
    print("n collections:", len(cs.collections))
    print("allsegs lens:", [len(s) for s in cs.allsegs])
    print("paths via collections:", sum(len(c.get_paths()) for c in cs.collections))
    # clabel readback
    labels = ax.clabel(cs, fontsize=8)
    print("clabel returns:", type(labels).__name__, "n =", len(labels))
    txt = labels[0].get_text()
    print("first label text:", repr(txt))
    print("label positions sample:", [tuple(round(v, 3) for v in t.get_position()) for t in labels[:2]])
    plt.close(fig)

print("\n=== contourf: filled levels + colorbar spacing ===")
fig, ax = plt.subplots()
cf = ax.contourf(X, Y, Z, levels=6)
print("levels used:", np.round(cf.levels, 4).tolist())
n_seg = sum(len(c.get_paths()) for c in cf.collections)
print("n filled bands (collections):", len(cf.collections))
plt.close(fig)

print("\n=== pcolormesh: shading rules in 3.8.4 ===")
C = Z[:5, :5]
x5, y5 = gx[:5], gx[:5]
# shading='auto' with equal shapes -> 'nearest'
fig, ax = plt.subplots()
pc = ax.pcolormesh(x5, y5, C, shading="auto")
print("shading=auto, X(Y) same as C:", pc._shading_choice
      if hasattr(pc, "_shading_choice") else "attr hidden")
plt.close(fig)
# shading='flat' with corner grids (N+1)
fig, ax = plt.subplots()
pc = ax.pcolormesh(x5, y5, C, shading="flat")
plt.close(fig)
print("flat with 5x5 corners + 4x4 C: ok")
# the classic error: flat with same-size
try:
    fig, ax = plt.subplots()
    ax.pcolormesh(gx[:4], gx[:4], np.zeros((4, 4)), shading="flat")
    plt.close(fig)
except Exception as e:
    print("flat+same-size raises:", type(e).__name__, str(e)[:90])
# quadmesh readback
fig, ax = plt.subplots()
pc = ax.pcolormesh(x5, y5, C, shading="nearest")
print("QuadMesh type:", type(pc).__name__)
print("C shape stored:", pc.get_array().shape)
fig.colorbar(pc)
plt.close(fig)

print("\n=== spy ===")
fig, ax = plt.subplots()
M = np.zeros((8, 8)); M[2:5, 1] = 1; M[4, 3:6] = 1; M[6, 6] = 1
sp = ax.spy(M)
print("spy returns:", type(sp).__name__)
offs = sp.get_offsets()
print("plotted points:", offs.shape[0], "first:", offs[0].tolist(), "(col, row) note origin")
plt.close(fig)

print("\n=== quiver / quiverkey / streamplot readbacks ===")
fig, ax = plt.subplots()
xq = np.arange(0, 2.2, 0.6)
yq = np.arange(0, 2.2, 0.6)
Xq, Yq = np.meshgrid(xq, yq)
U = np.cos(Xq) * np.sin(Yq)
V = -np.sin(Xq) * np.cos(Yq)
q = ax.quiver(Xq, Yq, U, V, angles="xy", scale=5)
print("quiver returns:", type(q).__name__)
print("n arrows:", len(q.X), "| U shape:", np.asarray(q.U).shape)
qk = ax.quiverkey(q, 0.9, 1.05, 0.5, "0.5 m/s", labelpos="E")
print("quiverkey returns:", type(qk).__name__)
st = ax.streamplot(xq, yq, U, V, density=1.2)
print("streamplot returns:", type(st).__name__)
print("  lines:", type(st.lines).__name__, "arrows:", len(st.arrows.get_paths()))
plt.close(fig)

print("\n=== hexbin return + marginals note ===")
rng = np.random.default_rng(7)
hx = rng.normal(0, 1, 300); hy = rng.normal(0, 1, 300)
fig, ax = plt.subplots()
hb = ax.hexbin(hx, hy, gridsize=12)
print("hexbin returns:", type(hb).__name__)
print("counts visible (nonempty):", np.isfinite(np.asarray(hb.get_array(), float)).sum())
plt.close(fig)
