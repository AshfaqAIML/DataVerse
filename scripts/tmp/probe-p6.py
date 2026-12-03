"""Probe P6: autoscale interplay with set_xlim, legend replacement, text accumulation."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

print("=== set_xlim disables autoscale (the honest trap) ===")
fig, ax = plt.subplots()
ln, = ax.plot([0, 1], [0, 1])
ax.set_xlim(0, 1)            # freezes x autoscaling
print("autoscalex_on after set_xlim:", ax.get_autoscalex_on())
x = np.linspace(0, 20, 5)
ln.set_data(x, np.cos(x))
ax.relim()
ax.autoscale_view()
print("xlim (still frozen):", ax.get_xlim())
ax.set_autoscalex_on(True)
ax.autoscale_view()
print("xlim after re-enable + autoscale_view:", ax.get_xlim())

print("\n=== without ever calling set_xlim: relim+autoscale works ===")
fig2, ax2 = plt.subplots()
ln2, = ax2.plot([0, 1], [0, 1])
ln2.set_data(x, np.cos(x))
ax2.relim()
ax2.autoscale_view()
print("xlim:", ax2.get_xlim())
plt.close("all")

print("\n=== ax.legend() twice replaces (not stacks) ===")
fig, ax = plt.subplots()
ax.plot([1, 2], [1, 2], label="a")
leg1 = ax.legend(loc="upper right")
leg2 = ax.legend(loc="lower left")
legs = [c for c in ax.get_children() if type(c).__name__ == "Legend"]
print("legends on axes:", len(legs), "| leg1 is leg2:", leg1 is leg2)
print("leg1 still on axes:", leg1 in ax.get_children(),
      "| leg2 on axes:", leg2 in ax.get_children())
plt.close(fig)

print("\n=== ax.text accumulates (the real stacking trap) ===")
fig, ax = plt.subplots()
for _ in range(4):
    ax.text(0.5, 0.5, "note")
print("texts on axes:", len(ax.texts))
plt.close(fig)

print("\n=== autoscale(enable=True) alternative ===")
fig, ax = plt.subplots()
ln, = ax.plot([0, 1], [0, 1])
ax.set_xlim(0, 1)
ln.set_data(x, np.cos(x))
ax.autoscale(enable=True, axis="x")
ax.autoscale_view()
print("xlim via autoscale(enable=True):", ax.get_xlim())
plt.close("all")
