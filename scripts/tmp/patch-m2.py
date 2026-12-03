"""Round 25 content patch 2 — the remaining four code bugs."""
P = "src/content/matplotlib/part-m.ts"
src = open(P).read()


def rep(old, new, count=1, label=""):
    global src
    found = src.count(old)
    assert found == count, f"[{label}] expected {count}, found {found}: {old[:80]!r}"
    src = src.replace(old, new)
    print(f"ok  {label}")


# a. Line2D has no clear(): use set_data([], [])
rep("""anim3 = FuncAnimation(fig2, update2, frames=[7, 8, 9],
                      init_func=lambda: (dot.clear(), (dot,))[1])
anim3._init_draw()
print("with explicit init, calls     :", drawn)
print("the line is empty again       :", len(dot.get_xdata()) == 0)`,""",
"""anim3 = FuncAnimation(fig2, update2, frames=[7, 8, 9],
                      init_func=lambda: (dot.set_data([], []),
                                         (dot,))[1])
anim3._init_draw()
print("with explicit init, calls     :", drawn)
print("the line is empty again       :", len(dot.get_xdata()) == 0)`,""",
    1, "mp-56 block#17 set_data")

rep('"line.clear() empties a Line2D\'s data — a handy idiom for init functions. The init returns the artist it touched, honouring the same return contract as update.",',
    '"set_data([], []) is the reset idiom — Line2D has no clear() method (an empty-data call is the way to empty it). The init returns the artist it touched, honouring the same return contract as update.",',
    1, "mp-56 block#17 explain")

# init_func card related entry: Line2D.clear does not exist
rep('{ name: "Line2D.clear", relation: "one-line idiom for emptying a line\'s data inside init" },',
    '{ name: "Line2D.set_data", relation: "the reset idiom — set_data([], []) empties a line inside init" },',
    1, "init_func card related fix")

# b. blit counting block: drop the bogus Figure.supports_blit line
rep("""print("canvas supports blit :", fig4.supports_blit is None or fig4 is not None)
print("supports_blit (agg)  :", fig4.canvas.supports_blit)""",
"""print("supports_blit (agg)  :", fig4.canvas.supports_blit)""",
    1, "blit block bogus line")

# c. mp-57 cache warning block: imports
rep("""          code: `import warnings

fig5, ax5 = plt.subplots()
d5, = ax5.plot([], [])""",
"""          code: `import warnings
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

fig5, ax5 = plt.subplots()
d5, = ax5.plot([], [])""",
    1, "mp-57 cache block imports")

# d. mp-56 block#20 run_frames: init_func so init draws consume no frames
rep("""    an = FuncAnimation(f, lambda fr: (seen.append(fr), (d,))[1],
                       frames=frames)""",
"""    an = FuncAnimation(f, lambda fr: (seen.append(fr), (d,))[1],
                       frames=frames, init_func=lambda: (d,))""",
    1, "block#20 run_frames init_func")

open(P, "w").write(src)
print("patch 2 done")
