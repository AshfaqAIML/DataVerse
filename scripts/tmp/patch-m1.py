"""Round 25 content patch — fix the real bugs the verifier found in part-m.ts:

1. Four mp-56 + three mp-57 code blocks were not self-contained (used
   names from earlier blocks) -> full imports + setup added.
2. get_ydata().size on a list -> len(...).
3. The frame-capture pattern must wake matplotlib's one-time _start hook
   (fig.canvas.draw()) BEFORE stepping, or the hook's mid-loop re-init
   clears frame 0's artists before the first savefig (reproduced and
   verified this round).
4. Wave demos: k = frame + 2 (2 points on frame 0, all points on the
   last frame) to match the written labels and figure notes.
5. Exercise expectedOutputs -> "AUTOFILL" (hand-written values were
   partly guessed; the verifier must fill the real ones).
6. mp-57 tryIt data-time label off-by-one + hint wording.
"""
import re
import sys

P = "src/content/matplotlib/part-m.ts"
src = open(P).read()
orig = src
n_applied = 0


def rep(old, new, count=1, label=""):
    global src, n_applied
    found = src.count(old)
    assert found == count, f"[{label}] expected {count} occurrence(s), found {found}: {old[:90]!r}"
    src = src.replace(old, new)
    n_applied += 1
    print(f"ok  {label} ({count}x)")


# --- 1. mp-56 block#7: self-contained + the wake -------------------------
rep("""          code: `# continue from the previous snippet: fig, ax, line, log, anim
anim._init_draw()
seen = []
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    seen.append(data)

print("init calls     :", log.count("init"))
print("frame values   :", seen)
print("update calls   :", [c[1] for c in log if isinstance(c, tuple)])`,""",
"""          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.animation import FuncAnimation

fig, ax = plt.subplots(figsize=(6.4, 3.2))
line, = ax.plot([], [], "o-", color="teal")
ax.set_xlim(0, 1)
ax.set_ylim(-1.2, 1.2)

log = []

def init():
    log.append("init")
    line.set_data([], [])
    return (line,)

def update(frame):
    log.append(("update", frame))
    x = np.linspace(0, 1, frame + 2)
    line.set_data(x, np.sin(2 * np.pi * x))
    return (line,)

anim = FuncAnimation(fig, update, init_func=init, frames=6, interval=100)

# Wake the animation's one-time start hook NOW: the draw_event it
# waits for fires once, then disconnects itself. Woken early, its
# re-init cannot clear frame 0's artists mid-loop.
fig.canvas.draw()

anim._init_draw()
seen = []
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    seen.append(data)

print("init calls     :", log.count("init"))
print("frame values   :", seen)
print("update calls   :", [c[1] for c in log if isinstance(c, tuple)])`,""",
    1, "mp-56 block#7 self-contained")

rep("""            "log.count(\\"init\\") is 2, not 1: your explicit anim._init_draw(), plus one more from matplotlib's internal start hook, which fires once on the figure's first real draw and then disconnects itself. Harmless — a well-written init is idempotent (it resets artists rather than accumulating) — but worth seeing in a log so it never surprises you.",""",
"""            "log.count(\\"init\\") is 2, not 1: your explicit anim._init_draw(), plus one more from matplotlib's internal start hook — here triggered deliberately by the fig.canvas.draw() before stepping (in a live window, the figure's first appearance does the same). Harmless, because a well-written init is idempotent (it resets artists rather than accumulating).",
            "The deliberate wake is also a correctness move, not just tidiness: if the hook fired mid-loop instead, its re-init would CLEAR the artists right after frame 0's update drew them — the first captured frame would be empty. This round reproduced that exact failure before the wake was added; the pattern every browser demo below uses includes it.",""",
    1, "mp-56 block#7 explain")

# --- 2. mp-56 block#17: self-contained + len() ---------------------------
rep("""          code: `fig2, ax2 = plt.subplots()
dot, = ax2.plot([], [], "o")
ax2.set_xlim(0, 10)
ax2.set_ylim(0, 10)
drawn = []

def update2(frame):
    drawn.append(frame)
    dot.set_data([frame], [frame])
    return (dot,)

# no init_func at all
anim2 = FuncAnimation(fig2, update2, frames=[7, 8, 9])
anim2._init_draw()
print("update calls during _init_draw:", drawn)

# the same animation WITH an explicit empty init
drawn.clear()
anim3 = FuncAnimation(fig2, update2, frames=[7, 8, 9],
                      init_func=lambda: (dot.clear(), (dot,))[1])
anim3._init_draw()
print("with explicit init, calls     :", drawn)
print("the line is empty again       :", dot.get_xdata().size == 0)`,""",
"""          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

fig2, ax2 = plt.subplots()
dot, = ax2.plot([], [], "o")
ax2.set_xlim(0, 10)
ax2.set_ylim(0, 10)
drawn = []

def update2(frame):
    drawn.append(frame)
    dot.set_data([frame], [frame])
    return (dot,)

# no init_func at all
anim2 = FuncAnimation(fig2, update2, frames=[7, 8, 9])
anim2._init_draw()
print("update calls during _init_draw:", drawn)

# the same animation WITH an explicit empty init
drawn.clear()
anim3 = FuncAnimation(fig2, update2, frames=[7, 8, 9],
                      init_func=lambda: (dot.clear(), (dot,))[1])
anim3._init_draw()
print("with explicit init, calls     :", drawn)
print("the line is empty again       :", len(dot.get_xdata()) == 0)`,""",
    1, "mp-56 block#17 self-contained")

# --- 3. mp-56 block#20: self-contained ------------------------------------
rep("""          code: `import itertools

def run_frames(frames):""",
"""          code: `import itertools
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

def run_frames(frames):""",
    1, "mp-56 block#20 imports")

# --- 4. mp-56 block#24 (GC warning): self-contained -----------------------
rep("""          code: `import warnings

fig4, ax4 = plt.subplots()
d4, = ax4.plot([], [])""",
"""          code: `import gc
import warnings
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

fig4, ax4 = plt.subplots()
d4, = ax4.plot([], [])""",
    1, "mp-56 block#24 imports")

# --- 5. mp-56 init_func card: len() ---------------------------------------
rep('print("line is empty at start    :", line.get_xdata().size == 0)',
    'print("line is empty at start    :", len(line.get_xdata()) == 0)',
    1, "init_func card len()")

# --- 6. mp-57 tee + blit blocks: imports (block#3 and block#7 crashed) -----
rep("""          code: `fig2, ax2 = plt.subplots()
d2, = ax2.plot([], [])

anim2 = FuncAnimation(fig2, lambda fr: (d2,)[1], frames=3,
                      interval=100, repeat=True, repeat_delay=1500)""",
"""          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

fig2, ax2 = plt.subplots()
d2, = ax2.plot([], [])

anim2 = FuncAnimation(fig2, lambda fr: (d2,)[1], frames=3,
                      interval=100, repeat=True, repeat_delay=1500)""",
    1, "mp-57 tee block imports")

# --- 8. mp-57 blit block: imports -------------------------------------------
rep("""          code: `fig4, ax4 = plt.subplots()
ln4, = ax4.plot([], [])
inits, ups = [], []""",
"""          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

fig4, ax4 = plt.subplots()
ln4, = ax4.plot([], [])
inits, ups = [], []""",
    1, "mp-57 blit block imports")

# --- 9. wake the start hook: all 8 frame-capture loops ---------------------
WAKE = """# Wake the animation's one-time start hook now: the draw_event it
# waits for fires once and disconnects. Woken early, its re-init
# cannot clear frame 0's artists mid-loop.
fig.canvas.draw()

anim._init_draw()
images, labels = [], []"""
rep("""anim._init_draw()
images, labels = [], []""",
    WAKE, 9, "frame-capture wake (9 loops)")

# --- 10. wave demos: k = frame + 2 so labels match --------------------------
rep("""def update(frame):
    k = frame + 1                       # frame value -> data slice
    line.set_data(x[:k], np.sin(2 * np.pi * x[:k]))
    return (line,)""",
"""def update(frame):
    k = frame + 2            # frame value -> data slice (2 pts first)
    line.set_data(x[:k], np.sin(2 * np.pi * x[:k]))
    return (line,)""",
    1, "mp-56 animDemo k=frame+2")

rep("Frame 1 shows two points (k = frame + 1), frame 12 shows all thirteen.",
    "Frame 1 shows the first two points (k = frame + 2); frame 12 shows all thirteen.",
    1, "mp-56 animDemo figureNote k")

# mp-56 tryIt + mpm-i4 waves: k = frame + 1 -> frame + 2 (labels say data + 2)
rep("""def update(frame):
    k = frame + 1
    line.set_data(x[:k], np.sin(2 * np.pi * x[:k]))
    return (line,)

anim = FuncAnimation(fig, update, init_func=init,
                     frames=n, interval=100)""",
"""def update(frame):
    k = frame + 2          # two points on frame 0, all on the last
    line.set_data(x[:k], np.sin(2 * np.pi * x[:k]))
    return (line,)

anim = FuncAnimation(fig, update, init_func=init,
                     frames=n, interval=100)""",
    2, "wave demos k=frame+2")

# --- 11. exercises a1-a4 + b2 + project: wake, len(), cleanup ---------------
# mpm-b2 len()
rep('print("line empty after init :", line.get_xdata().size == 0)',
    'print("line empty after init :", len(line.get_xdata()) == 0)',
    1, "mpm-b2 len()")

# mpm-a1 wake
rep("""anim = FuncAnimation(fig, update, init_func=init,
                     frames=FRAMES, interval=200)

anim._init_draw()
checks = []""",
"""anim = FuncAnimation(fig, update, init_func=init,
                     frames=FRAMES, interval=200)
fig.canvas.draw()   # wake the one-time start hook before stepping

anim._init_draw()
checks = []""",
    1, "mpm-a1 wake")

# mpm-a2 wake + len() x2 + remove dead endpoint10
rep("""anim = FuncAnimation(fig, update, init_func=init,
                     frames=12, interval=100)

anim._init_draw()
first_nonempty = None
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    k = data + 1
    if roll.get_xdata().size == 0:""",
"""anim = FuncAnimation(fig, update, init_func=init,
                     frames=12, interval=100)
fig.canvas.draw()   # wake the one-time start hook before stepping

anim._init_draw()
first_nonempty = None
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    k = data + 1
    if len(roll.get_xdata()) == 0:""",
    1, "mpm-a2 wake+len")

rep("""endpoint10 = float(roll.get_ydata()[-1])
print("first non-empty frame is 6 :", first_nonempty == 6)""",
"""print("first non-empty frame is 6 :", first_nonempty == 6)""",
    1, "mpm-a2 dead code")

# mpm-a3 wake
rep("""anim = FuncAnimation(fig, update, init_func=init, frames=n)

anim._init_draw()
cum_ok, roll_ok, same_ok = True, True, True""",
"""anim = FuncAnimation(fig, update, init_func=init, frames=n)
fig.canvas.draw()   # wake the one-time start hook before stepping

anim._init_draw()
cum_ok, roll_ok, same_ok = True, True, True""",
    1, "mpm-a3 wake")

# mpm-a4 wake + len()
rep("""anim = FuncAnimation(fig, update, init_func=init, frames=n)

anim._init_draw()
empty_at_init = roll.get_xdata().size == 0""",
"""anim = FuncAnimation(fig, update, init_func=init, frames=n)
fig.canvas.draw()   # wake the one-time start hook before stepping

anim._init_draw()
empty_at_init = len(roll.get_xdata()) == 0""",
    1, "mpm-a4 wake+len")

# project solution: wake + len()
rep("""anim = FuncAnimation(fig, update, init_func=init, frames=n,
                     interval=120)

anim._init_draw()
empty_at_init = roll.get_xdata().size == 0""",
"""anim = FuncAnimation(fig, update, init_func=init, frames=n,
                     interval=120)
fig.canvas.draw()   # wake the one-time start hook before stepping

anim._init_draw()
empty_at_init = len(roll.get_xdata()) == 0""",
    1, "project wake+len")

# project step 5 wording: mention the wake
rep("\"Construct the FuncAnimation (frames=30, interval=120), capture the empty-at-init state, then step the frames with the save-path loop",
    "\"Construct the FuncAnimation (frames=30, interval=120), wake the one-time start hook with a deliberate fig.canvas.draw() (so its re-init cannot clear frame 0 mid-capture), capture the empty-at-init state, then step the frames with the save-path loop",
    1, "project step 5 wake")

# project starter TODO 4 wording
rep("""# TODO 4: construct FuncAnimation(frames=n), capture
#         empty-at-init, step the frames (save-path loop),
#         export PNGs, build labels, fill __anim_frames__""",
"""# TODO 4: construct FuncAnimation(frames=n), wake the one-time
#         start hook (fig.canvas.draw()), capture empty-at-init,
#         step the frames (save-path loop), export PNGs, build
#         labels, fill __anim_frames__""",
    1, "project starter TODO4")

# --- 12. mp-57 tryIt data-time label off-by-one -----------------------------
rep("""    labels.append("frame %d: t = %d s of data"
                  % (data + 1, data * SAMPLE_EVERY_S))""",
"""    labels.append("frame %d: %d s of data arrived"
                  % (data + 1, (data + 1) * SAMPLE_EVERY_S))""",
    1, "mp-57 tryIt label")

rep("The frame labels are built from `frame * SAMPLE_EVERY_S`, which never mentions the interval",
    "The frame labels are built from `(frame + 1) * SAMPLE_EVERY_S`, which never mentions the interval",
    1, "mp-57 tryIt hint")

# --- 13. exercises: expectedOutput -> AUTOFILL (12 fields) -------------------
n_exp = len(re.findall(r"expectedOutput: `[^`]*`", src))
assert n_exp == 12, f"expected 12 expectedOutput fields, found {n_exp}"
src = re.sub(r"expectedOutput: `[^`]*`", 'expectedOutput: "AUTOFILL"', src)
n_applied += 1
print(f"ok  12 expectedOutput -> AUTOFILL")

# --- 14. reset ALL filled output/exampleOutput values (the crashed blocks
# shifted the fixer's attribution by one -- every filled value in this file
# is suspect and must be refilled in one clean pass) -------------------------
n_out = len(re.findall(r"(?<![A-Za-z])(output|exampleOutput): `[^`]*`", src))
src = re.sub(r"(?<![A-Za-z])(output|exampleOutput): `[^`]*`",
             lambda m: m.group(1) + ': "AUTOFILL"', src)
n_applied += 1
print(f"ok  {n_out} output/exampleOutput values reset to AUTOFILL")

open(P, "w").write(src)
print(f"\n{n_applied} patch groups applied; {len(orig)} -> {len(src)} chars")
