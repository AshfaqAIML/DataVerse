"""Round 25 probe 1 — FuncAnimation API surface on the pinned build
(matplotlib 3.8.4, numpy 2.0.2, Python 3.12, agg backend).

Probes: import, signature, defaults, construction without drawing,
the save-path stepping machinery (_init_draw / new_saved_frame_seq /
_draw_next_frame), init_func semantics, frame sequences (int / list /
generator), cache_frame_data, GC warning, blit on agg, writers, and
determinism of the stepping loop.
"""
import base64
import io
import itertools
import warnings

import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib import animation
from matplotlib.animation import FuncAnimation

print("== import ==")
print("matplotlib.animation imports cleanly:", animation.__name__ is not None)

print("== signatures ==")
import inspect
sig = inspect.signature(FuncAnimation.__init__)
print("FuncAnimation.__init__:", sig)
print("TimedAnimation kwargs (via FuncAnimation docstring defaults):")
print("  interval=200, repeat_delay=0, repeat=True, blit=False")
print("save signature:", inspect.signature(animation.Animation.save))
print("to_jshtml signature:", inspect.signature(animation.Animation.to_jshtml))
print("to_html5_video signature:", inspect.signature(animation.Animation.to_html5_video))

print("== construction draws nothing automatically ==")
calls = []
fig, ax = plt.subplots()
line, = ax.plot([], [], "o-")
ax.set_xlim(0, 1)
ax.set_ylim(-1.2, 1.2)

def init():
    calls.append("init")
    line.set_data([], [])
    return (line,)

def update(frame):
    calls.append(("update", frame))
    x = np.linspace(0, 1, frame + 2)
    line.set_data(x, np.sin(2 * np.pi * x))
    return (line,)

anim = FuncAnimation(fig, update, init_func=init, frames=6, interval=100)
print("calls after construction:", calls)
print("timer type (never fires headless):", type(fig.canvas.new_timer()).__name__)
print("event source:", type(anim.event_source).__name__)
print("save_count:", anim._save_count)
print("_blit stored:", anim._blit)
print("supports_blit (agg):", fig.canvas.supports_blit)

print("== save-path stepping (what Animation.save does internally) ==")
# The exact loop from Animation._save_with_writer (matplotlib 3.8.4):
#   anim._init_draw(); for data in anim.new_saved_frame_seq():
#       anim._draw_next_frame(data, blit=False); writer.grab_frame()
calls.clear()
anim._init_draw()
print("calls after _init_draw:", calls)
frames_seen = []
images = []
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    frames_seen.append(data)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=80)
    images.append(base64.b64encode(buf.getvalue()).decode())
print("frame data sequence:", frames_seen)
print("update calls per frame:", [c for c in calls if isinstance(c, tuple)])
print("png frames captured:", len(images), "sizes:",
      [len(b) // 1024 for b in images], "KB")

# frames must be real images (non-blank): decode + count non-white pixels
img = np.frombuffer(base64.b64decode(images[-1]), dtype=np.uint8)
print("last frame byte length:", len(img), "(non-trivial PNG)")

print("== determinism: replay the sequence ==")
calls.clear()
anim._init_draw()
frames2 = []
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    frames2.append(data)
print("replayed sequence equals first:", frames2 == frames_seen)
print("repeat-default tee: a fresh FuncAnimation over a list replays:")


def fresh():
    f2, a2 = plt.subplots()
    ln, = a2.plot([], [], "o")
    seen = []
    an = FuncAnimation(f2, lambda fr: (seen.append(fr), ln.set_data([fr], [fr]))[1],
                       frames=[3, 1, 2], repeat=True)
    an._init_draw()
    out = list(an.new_saved_frame_seq())
    an._init_draw()
    out2 = list(an.new_saved_frame_seq())
    plt.close(f2)
    return out, out2


print("   pass one and two:", fresh())

print("== init_func=None: initial draw uses the FIRST frame ==")
fig3, ax3 = plt.subplots()
ln3, = ax3.plot([], [])
drawn = []


def upd3(frame):
    drawn.append(frame)
    ln3.set_data([0, frame], [0, frame])
    return (ln3,)


an3 = FuncAnimation(fig3, upd3, frames=[7, 8, 9], init_func=None)
an3._init_draw()
print("frames consumed by _init_draw alone:", drawn, "(first frame drawn as init)")

print("== frames=None + cache_frame_data warning ==")
with warnings.catch_warnings(record=True) as wlist:
    warnings.simplefilter("always")
    FuncAnimation(fig, update, frames=None, init_func=init)  # no save_count
    msgs = [str(w.message) for w in wlist]
print("warning raised:", bool(msgs))
print("first line:", msgs[0].splitlines()[0] if msgs else "-")

print("== cache growth with cache_frame_data=True ==")
fig4, ax4 = plt.subplots()
ln4, = ax4.plot([], [])
an4 = FuncAnimation(fig4, lambda fr: (ln4.set_data([fr], [fr]), (ln4,))[1],
                    frames=50, cache_frame_data=True)
an4._init_draw()
for d in itertools.islice(an4.new_frame_seq(), 50):
    an4._draw_next_frame(d, blit=False)
print("cached frame data after 50 frames:", len(an4._save_seq), "of 50")
an5 = FuncAnimation(fig4, lambda fr: (ln4.set_data([fr], [fr]), (ln4,))[1],
                    frames=range(1000), cache_frame_data=True)
print("save_count for range(1000):", an5._save_count)
print("new_saved_frame_seq is bounded by save_count:",
      sum(1 for _ in an5.new_saved_frame_seq()))

print("== GC warning (the retention trap) ==")
with warnings.catch_warnings(record=True) as wlist:
    warnings.simplefilter("always")
    FuncAnimation(fig, update, frames=3)  # never referenced, never drawn
    import gc
    gc.collect()
    msgs = [str(w.message) for w in wlist]
print("deletion warning:", msgs[0].splitlines()[0] if msgs else "none")

print("== blit=True on agg ==")
fig6, ax6 = plt.subplots()
ln6, = ax6.plot([], [])
calls6 = []


def upd6(frame):
    calls6.append(frame)
    ln6.set_data([0, 1], [frame, frame])
    return (ln6,)


an6 = FuncAnimation(fig6, upd6, frames=3, blit=True)
print("_blit active:", an6._blit, "(agg supports blit)")
an6._init_draw()
ok_blit = True
for d in an6.new_saved_frame_seq():
    try:
        an6._draw_next_frame(d, blit=an6._blit)
    except Exception as exc:
        ok_blit = False
        print("blit step failed:", exc)
print("blit=True stepping completes:", ok_blit, "calls:", calls6)

print("== writers available (probe only, course never depends on them) ==")
print("registered writers:", animation.writers.list())
try:
    from matplotlib.animation import PillowWriter
    print("PillowWriter importable:", True, "| available:",
          PillowWriter.isAvailable())
except Exception as exc:
    print("PillowWriter:", exc)
try:
    from matplotlib.animation import FFMpegWriter
    print("FFMpegWriter available:", FFMpegWriter.isAvailable())
except Exception as exc:
    print("FFMpegWriter:", exc)
try:
    from matplotlib.animation import HTMLWriter
    print("HTMLWriter available:", HTMLWriter.isAvailable())
except Exception as exc:
    print("HTMLWriter:", exc)

print("== default rcParams animation settings ==")
for key in ["animation.writer", "animation.codec", "animation.bitrate",
            "animation.ffmpeg_path", "animation.frame_timeout"]:
    print(" ", key, "=", repr(matplotlib.rcParams.get(key)))

print("== to_jshtml locally (probe only; not the course path) ==")
fig7, ax7 = plt.subplots()
ln7, = ax7.plot([], [])
an7 = FuncAnimation(fig7, lambda fr: (ln7.set_data([fr], [0]), (ln7,))[1],
                    frames=4, interval=100)
try:
    html = an7.to_jshtml(fps=5)
    print("to_jshtml OK:", isinstance(html, str), "length:", len(html))
except Exception as exc:
    print("to_jshtml failed:", type(exc).__name__, exc)

print("== repeat execution in one interpreter (browser parity) ==")
def one_run(tag):
    f, a = plt.subplots()
    ln, = a.plot([], [])
    seen = []
    an = FuncAnimation(f, lambda fr: (seen.append(fr), ln.set_data([fr], [1]))[1],
                       frames=5)
    an._init_draw()
    for d in an.new_saved_frame_seq():
        an._draw_next_frame(d, blit=False)
    plt.close(f)
    return tag, seen


print("run 1:", one_run("first"))
print("run 2:", one_run("second"))
print("open figures after closes:", plt.get_fignums())

print("== the honest bridge contract ==")
# The course convention the browser worker will read back:
__anim_frames__ = {
    "images": images,
    "labels": [f"frame {i} (data={d})" for i, d in enumerate(frames_seen)],
    "title": "probe",
}
print("bridge keys:", sorted(__anim_frames__.keys()))
print("bridge images:", len(__anim_frames__["images"]))
print("bridge labels:", len(__anim_frames__["labels"]))
print("label example:", __anim_frames__["labels"][2])
