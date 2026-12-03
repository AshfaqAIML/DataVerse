"""Round 25 probe 3 — WHO calls the update function? Stack traces.

Mystery: probe 2 section E saw THREE update calls [0,0,0] from a single
manual an._init_draw() with init_func=None, blit=True. Section B saw 52
calls where 51 were expected. Instrument every update call with a short
stack traceback to find the caller chain.
"""
import traceback
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

LOG = []


def tracer(frame):
    stack = traceback.extract_stack()
    # keep the last few frames, function names only
    names = [f"{fr.filename.rsplit('/', 1)[-1]}:{fr.lineno}:{fr.name}" for fr in stack[-5:]]
    LOG.append((frame, names))
    return []


print("== E repeat: init_func=None, blit=True, manual _init_draw ==")
fig, ax = plt.subplots()
ln, = ax.plot([], [])
an = FuncAnimation(fig, lambda fr: (tracer(fr), (ln,))[1], frames=3, blit=True)
an._init_draw()
print("update calls during an._init_draw():", len(LOG))
for fr, names in LOG:
    print("  frame", fr)
    for n in names:
        print("     ", n)

print()
print("== B repeat: init_func=None, blit=False, 50-loop ==")
LOG.clear()
fig2, ax2 = plt.subplots()
ln2, = ax2.plot([], [])
import itertools
an2 = FuncAnimation(fig2, lambda fr: (tracer(fr), (ln2,))[1], frames=50)
an2._init_draw()
print("calls during _init_draw:", len(LOG))
LOG.clear()
count = 0
for d in itertools.islice(an2.new_frame_seq(), 50):
    count += 1
    an2._draw_next_frame(d, blit=False)
print("loop iterations:", count, "update calls:", len(LOG))
extras = [fr for fr, _ in LOG if fr != (count - 1)]
print("frame values seen:", [fr for fr, _ in LOG][:5], "...")
for fr, names in LOG[:2] + LOG[-2:]:
    print("  frame", fr)
    for n in names:
        print("     ", n)

print()
print("== draw_idle behavior on agg ==")
fig3, ax3 = plt.subplots()
draw_events = []
fig3.canvas.mpl_connect("draw_event", lambda ev: draw_events.append(1))
ax3.plot([0, 1], [0, 1])
print("draw events before draw_idle:", len(draw_events))
fig3.canvas.draw_idle()
print("draw events after draw_idle:", len(draw_events))
fig3.canvas.draw()
print("draw events after explicit draw():", len(draw_events))
import io
buf = io.BytesIO()
fig3.savefig(buf, format="png")
print("draw events after savefig:", len(draw_events))

print()
print("== does savefig fire draw_event? (is_saving guard) ==")
fig4, ax4 = plt.subplots()
de4 = []
fig4.canvas.mpl_connect("draw_event", lambda ev: de4.append(1))
ax4.plot([0, 1], [0, 1])
fig4.canvas.draw()  # reset
print("after draw():", len(de4))
buf4 = io.BytesIO()
fig4.savefig(buf4, format="png")
print("after savefig():", len(de4))
