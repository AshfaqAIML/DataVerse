"""Generate the Part H story-spine datasets — deterministic, seeded, and
small enough to hardcode in lesson code."""
import numpy as np

print("=== terrain survey: 21x21 elevation (m), 100 m spacing, hill country ===")
rng = np.random.default_rng(7)
gx = np.linspace(-1, 1, 21)
X, Y = np.meshgrid(gx, gx)
Z = (620
     + 480 * np.exp(-((X + 0.35) ** 2 + (Y + 0.30) ** 2) / 0.16)
     + 260 * np.exp(-((X - 0.45) ** 2 + (Y - 0.40) ** 2) / 0.10)
     + 90 * np.sin(2.1 * X) * np.cos(1.7 * Y)
     + rng.normal(0, 8, X.shape))
Zint = np.round(Z).astype(int)
print("const TERRAIN = np.array([")
for row in Zint:
    print("    [" + ", ".join(f"{v:4d}" for v in row) + "],")
print("])")
print("range:", int(Zint.min()), "..", int(Zint.max()))

print("\n=== demand matrix: 7 days x 12 hours (orders) ===")
rng = np.random.default_rng(11)
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
hours = np.arange(7, 19)  # 07:00 .. 18:00
base = 14 + 26 * np.exp(-((hours - 12.5) ** 2) / 9) + 8 * np.exp(-((hours - 8.0) ** 2) / 4)
wk = np.array([1.0, 0.97, 1.0, 1.05, 1.35, 1.5, 1.15])
D = np.outer(wk, base) + rng.normal(0, 2.5, (7, 12))
Di = np.round(D).astype(int)
print("const DEMAND = np.array([")
for row in Di:
    print("    [" + ", ".join(f"{v:3d}" for v in row) + "],")
print("])")
print("range:", int(Di.min()), "..", int(Di.max()), "total:", int(Di.sum()))

print("\n=== wind rose: 500 samples, 16 compass bins ===")
rng = np.random.default_rng(23)
theta_s = np.concatenate([rng.normal(np.deg2rad(225), np.deg2rad(50), 260),
                          rng.normal(np.deg2rad(45), np.deg2rad(35), 240)])
speed_s = np.abs(rng.normal(12, 4, 500))
# bin by meteorological direction (where wind comes FROM) into 16 sectors
bins = np.arange(16)
sector = np.floor(((np.rad2deg(theta_s) % 360) + 11.25) / 22.5).astype(int) % 16
counts = np.bincount(sector, minlength=16)
means = [round(float(speed_s[sector == i].mean()), 1) if counts[i] else 0.0 for i in range(16)]
print("counts:", counts.tolist())
print("mean speeds:", means)
print("calm sector (min count):", int(counts.min()), "at", int(np.argmin(counts)))
print("prevailing (max count):", int(counts.max()), "at", int(np.argmax(counts)))

print("\n=== lesson hexbin dataset (shared spine) ===")
rng = np.random.default_rng(19680801)
hx = np.concatenate([rng.normal(-0.8, 0.45, 700), rng.normal(0.9, 0.5, 500)])
hy = np.concatenate([rng.normal(-0.6, 0.5, 700), rng.normal(0.5, 0.45, 500)])
print("n:", len(hx))
fig_check = None
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
for gs in [8, 15, 25]:
    fig, ax = plt.subplots()
    hb = ax.hexbin(hx, hy, gridsize=gs)
    a = np.asarray(hb.get_array(), float)
    print(f"  gridsize={gs}: nonempty={int(np.isfinite(a).sum())}")
    plt.close(fig)
# price overlay for the C= demo
price = np.abs(rng.normal(640, 90, 1200))
print("price range:", round(float(price.min()), 1), "..", round(float(price.max()), 1),
      "mean:", round(float(price.mean()), 1))
