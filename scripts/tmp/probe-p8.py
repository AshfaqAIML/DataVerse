"""Probe P8: definitive add_collection / datalim sequence."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection

segs = [[(1, 1), (2, 5)], [(3, 2), (4, 9)]]

for autolim in (False, True):
    fig, ax = plt.subplots()
    lc = LineCollection(segs)
    ax.add_collection(lc, autolim=autolim)
    print(f"autolim={autolim}: after add -> datalim {tuple(round(v,1) for v in ax.dataLim.bounds)}, xlim {tuple(round(v,2) for v in ax.get_xlim())}")
    fig.canvas.draw()
    print(f"           after draw -> datalim {tuple(round(v,1) for v in ax.dataLim.bounds)}, xlim {tuple(round(v,2) for v in ax.get_xlim())}")
    plt.close(fig)

# the plain rule everyone teaches:
fig, ax = plt.subplots()
lc = LineCollection(segs)
ax.add_collection(lc)
print("plain add: xlim", tuple(round(v, 2) for v in ax.get_xlim()))
fig.canvas.draw()
print("plain add, after draw: xlim", tuple(round(v, 2) for v in ax.get_xlim()))
plt.close(fig)

# with autolim=True and NO draw:
fig, ax = plt.subplots()
lc = LineCollection(segs)
ax.add_collection(lc, autolim=True)
print("autolim=True, no draw: xlim", tuple(round(v, 2) for v in ax.get_xlim()))
ax.autoscale_view()
print("autolim=True + autoscale_view: xlim", tuple(round(v, 2) for v in ax.get_xlim()))
plt.close(fig)
