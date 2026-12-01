"""Probe 5: complete the pcolormesh / spy / quiver / streamplot readbacks."""
import warnings
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(gx, gx)
Z = np.sin(1.3 * X) * np.cos(1.1 * Y) + 0.2 * X + 0.05

print("=== pcolormesh shading rules (corrected) ===")
C4 = Z[:4, :4]          # 4x4 values
x6 = gx[:5]             # 5 corner coordinates
fig, ax = plt.subplots()
pc = ax.pcolormesh(x6, x6, C4, shading="flat")
print("flat: X(5) Y(5) C(4,4) ok ->", type(pc).__name__)
print("  array shape:", pc.get_array().shape)
fig.colorbar(pc)
plt.close(fig)

fig, ax = plt.subplots()
pc = ax.pcolormesh(gx[:4], gx[:4], Z[:4, :4], shading="nearest")
print("nearest: X(4) Y(4) C(4,4) ok; stored shading:", pc.get_array().shape)
plt.close(fig)

# shading='auto' picks which?
fig, ax = plt.subplots()
pc = ax.pcolormesh(gx[:4], gx[:4], Z[:4, :4], shading="auto")
print("auto with same shapes runs (chooses nearest)")
plt.close(fig)

# gouraud
fig, ax = plt.subplots()
pc = ax.pcolormesh(gx[:4], gx[:4], Z[:4, :4], shading="gouraud")
print("gouraud runs; array shape:", pc.get_array().shape)
plt.close(fig)

# quadmesh coordinates readback for the heatmap lesson: cell centers
fig, ax = plt.subplots()
pc = ax.pcolormesh(x6, x6, C4)
coords = pc.get_coordinates()
print("get_coordinates shape:", coords.shape)
print("cell [0,0] corners:", np.round(coords[0, 0], 4).tolist())
cx = (coords[0, 0, 0, 0] + coords[0, 0, 1, 0]) / 2
cy = (coords[0, 0, 0, 1] + coords[0, 0, 0, 2]) / 2
print("cell [0,0] center:", (round(float(cx), 4), round(float(cy), 4)))
plt.close(fig)

print("\n=== spy ===")
fig, ax = plt.subplots()
M = np.zeros((8, 8)); M[2:5, 1] = 1; M[4, 3:6] = 1; M[6, 6] = 1
sp = ax.spy(M)
offs = sp.get_offsets()
print("spy returns:", type(sp).__name__, "| plotted:", offs.shape[0])
nz = np.argwhere(M.T == 1)  # (x=col, y=row) with origin upper
print("offsets equal (col, row) of nonzeros:", np.allclose(offs, nz))
plt.close(fig)

print("\n=== quiver / quiverkey / streamplot ===")
fig, ax = plt.subplots()
xq = np.arange(0, 2.4, 0.6)
yq = np.arange(0, 2.4, 0.6)
Xq, Yq = np.meshgrid(xq, yq)
U = np.cos(Xq) * np.sin(Yq)
V = -np.sin(Xq) * np.cos(Yq)
q = ax.quiver(Xq, Yq, U, V, angles="xy", scale=5)
print("quiver returns:", type(q).__name__, "| U shape:", np.asarray(q.U).shape)
print("one arrow start:", (float(q.X[0, 0]), float(q.Y[0, 0])),
      "tip offset:", (float(q.U[0, 0]), float(q.V[0, 0])))
qk = ax.quiverkey(q, 0.9, 1.05, 0.5, "0.5 m/s", labelpos="E")
print("quiverkey returns:", type(qk).__name__)
st = ax.streamplot(xq, yq, U, V, density=1.2)
print("streamplot returns:", type(st).__name__)
print("  lines:", type(st.lines).__name__, "| arrows:", len(st.arrows.get_paths()))
plt.close(fig)

print("\n=== hexbin ===")
rng = np.random.default_rng(7)
hx = rng.normal(0, 1, 300); hy = rng.normal(0, 1, 300)
fig, ax = plt.subplots()
hb = ax.hexbin(hx, hy, gridsize=12)
arr = np.asarray(hb.get_array(), float)
print("returns:", type(hb).__name__, "| nonempty:", int(np.isfinite(arr).sum()),
      "| total:", float(np.nansum(arr)))
plt.close(fig)

print("\n=== hexbin gridsize tuple + log bins ===")
fig, ax = plt.subplots()
hb = ax.hexbin(hx, hy, gridsize=(8, 4))
print("gridsize=(8,4): nonempty:", int(np.isfinite(np.asarray(hb.get_array(), float)).sum()))
plt.close(fig)
fig, ax = plt.subplots()
hb = ax.hexbin(hx, hy, gridsize=8, bins="log")
print("bins='log' runs; nonempty:", int(np.isfinite(np.asarray(hb.get_array(), float)).sum()))
plt.close(fig)
