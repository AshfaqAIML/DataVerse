"""Round 25 probe 5 — exact error lines and call counts for mp-56/mp-57
teaching blocks (must match what the verifier will capture)."""
import warnings
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.animation import FuncAnimation

print("== A: init_func=None + blit=True -> RuntimeError ==")
fig, ax = plt.subplots()
ln, = ax.plot([], [])


def upd(frame):
    ln.set_data([frame], [frame])
    return (ln,)


try:
    an = FuncAnimation(fig, upd, frames=3, blit=True, init_func=lambda: None)
    an._init_draw()
    print("no error")
except RuntimeError as exc:
    print("RuntimeError:", exc)

print("== B: 0-length frames + init draw warning ==")
fig2, ax2 = plt.subplots()
ln2, = ax2.plot([], [])
with warnings.catch_warnings(record=True) as wlist:
    warnings.simplefilter("always")
    an2 = FuncAnimation(fig2, lambda f: (ln2,)[1], frames=[], init_func=lambda: (ln2,))
    an2._init_draw()
    for d in an2.new_saved_frame_seq():
        an2._draw_next_frame(d, blit=False)
    msgs = [str(w.message).splitlines()[0] for w in wlist]
print("warning:", msgs if msgs else "none")

print("== C: timer interval attribute (TimerBase) ==")
fig3, ax3 = plt.subplots()
ln3, = ax3.plot([], [])
an3 = FuncAnimation(fig3, lambda f: (ln3,)[1], frames=2,
                    init_func=lambda: (ln3,), interval=100,
                    repeat_delay=500, repeat=False)
print("stored _interval:", an3._interval)
print("stored _repeat_delay:", an3._repeat_delay)
print("stored _repeat:", an3._repeat)
print("event_source interval:", getattr(an3.event_source, "interval", "n/a"))

print("== D: generator frames (bounded) + save_count ==")
fig4, ax4 = plt.subplots()
ln4, = ax4.plot([], [])


def gen():
    yield 10
    yield 20
    yield 30


an4 = FuncAnimation(fig4, lambda f: (ln4.set_data([f], [f]), (ln4,))[1],
                    frames=gen, save_count=3, init_func=lambda: (ln4,))
an4._init_draw()
seen = list(an4.new_saved_frame_seq())
print("generator frame values:", seen)
print("save_count:", an4._save_count)
print("cached after loop:", end=" ")
for d in seen:
    an4._draw_next_frame(d, blit=False)
print(an4._save_seq)

print("== E: frames=None warning exact text + islice bounding ==")
fig5, ax5 = plt.subplots()
ln5, = ax5.plot([], [])
with warnings.catch_warnings(record=True) as wlist:
    warnings.simplefilter("always")
    an5 = FuncAnimation(fig5, lambda f: (ln5,)[1], frames=None,
                        init_func=lambda: (ln5,))
    wtxt = str(wlist[0].message).splitlines()[0] if wlist else "none"
print("warning first line:", wtxt)
an6 = FuncAnimation(fig5, lambda f: (ln5,)[1], frames=range(1000),
                    init_func=lambda: (ln5,), cache_frame_data=True)
print("frames=range(1000) save_count:", an6._save_count)
print("new_saved_frame_seq length:", sum(1 for _ in an6.new_saved_frame_seq()))

print("== F: GIF export via PillowWriter (LOCAL DESKTOP ONLY) ==")
import tempfile, os
from matplotlib.animation import PillowWriter
fig6, ax6 = plt.subplots(figsize=(4.0, 3.0))
ln6, = ax6.plot([], [], "o-", color="teal")
an7 = FuncAnimation(fig6, lambda f: (ln6.set_data([0, f], [0, f]), (ln6,))[1],
                    frames=5, interval=200, init_func=lambda: (ln6,))
path = os.path.join(tempfile.gettempdir(), "probe-m5-anim.gif")
an7.save(path, writer=PillowWriter(fps=5))
from PIL import Image
im = Image.open(path)
print("file exists:", os.path.exists(path))
print("format:", im.format, "| frames:", getattr(im, "n_frames", 1),
      "| size:", im.size)
os.remove(path)

print("== G: to_jshtml local probe (not the course path) ==")
fig7, ax7 = plt.subplots()
ln7, = ax7.plot([], [])
an8 = FuncAnimation(fig7, lambda f: (ln7.set_data([f], [1]), (ln7,))[1],
                    frames=4, init_func=lambda: (ln7,))
html = an8.to_jshtml(fps=5)
print("to_jshtml length:", len(html), "| has controls:", "controls" in html)
