"""Probe 3: polar projection transform + clean contour crossings."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

print("=== POLAR transProjection (the pure (theta, r) -> (x, y) stage) ===")
fig = plt.figure()
axp = fig.add_subplot(projection="polar")
cases = [
    ("E, ccw (default)", "E", 0.0, 1, np.deg2rad(30), 1.0),
    ("N, ccw", "N", 0.0, 1, np.deg2rad(30), 1.0),
    ("W, ccw", "W", 0.0, 1, np.deg2rad(30), 1.0),
    ("S, ccw", "S", 0.0, 1, np.deg2rad(30), 1.0),
    ("N, cw", "N", 0.0, -1, np.deg2rad(30), 1.0),
    ("E, cw", "E", 0.0, -1, np.deg2rad(30), 1.0),
    ("N+45off, ccw", "N", 45.0, 1, np.deg2rad(30), 1.0),
    ("E, ccw, r=2", "E", 0.0, 1, np.deg2rad(30), 2.0),
]
for label, zero, off, direction, th, r in cases:
    axp.set_theta_zero_location(zero, off)
    axp.set_theta_direction(direction)
    fig.canvas.draw()
    xy = axp.transProjection.transform((th, r))
    ang = np.degrees(np.arctan2(xy[1], xy[0])) % 360
    rad = float(np.hypot(xy[0], xy[1]))
    print(f"{label:14s} theta=30deg r={r:.0f} -> xy=({xy[0]:+.6f}, {xy[1]:+.6f}) angle={ang:8.3f} radius={rad:.6f}")
plt.close(fig)

print("\n=== marker readback (independent confirmation via transData inverse) ===")
fig = plt.figure(figsize=(4, 4))
axp = fig.add_subplot(projection="polar")
axp.set_theta_zero_location("N")
axp.set_theta_direction(-1)
fig.canvas.draw()
# where does data (30deg, 1.0) land on screen?
disp = axp.transData.transform((np.deg2rad(30), 1.0))
# map a screen point back: which (theta, r) sits at screen-angle 60 (i.e. up-right)?
back = axp.transData.inverted().transform(disp)
print("display of (30deg, r=1):", disp.round(4).tolist(), "-> inverts back to",
      (round(float(np.degrees(back[0])), 6), round(float(back[1]), 6)))
plt.close(fig)

print("\n=== CLEAN CONTOUR CROSSINGS (no degenerate lines) ===")
def f(xs, ys):
    return np.sin(1.3 * xs) * np.cos(1.1 * ys) + 0.2 * xs + 0.05
gx = np.linspace(-2, 2, 41)
gy = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(gx, gy)
Z = f(X, Y)
fig, ax = plt.subplots()
cs = ax.contour(X, Y, Z, levels=[0.0])
segs = cs.allsegs[0]
print("n segments:", len(segs), "n points:", sum(len(s) for s in segs))
allpts = np.concatenate(segs)
print("max |f| on contour points:", float(np.abs(f(allpts[:, 0], allpts[:, 1])).max()))
for target in [-1.2, -0.4, 0.6, 1.4]:
    hits = []
    for s in segs:
        for k in range(len(s) - 1):
            x0, x1 = s[k, 0], s[k + 1, 0]
            if (x0 - target) * (x1 - target) < 0:
                t = (target - x0) / (x1 - x0)
                hits.append(s[k, 1] + t * (s[k + 1, 1] - s[k, 1]))
    print(f"curve crosses x={target:+.1f} at y =", [round(h, 6) for h in sorted(hits)])
plt.close(fig)
