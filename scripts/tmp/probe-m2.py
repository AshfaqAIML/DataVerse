"""Round 25 probe 2 — exact cache and init-draw counting semantics.

Resolves two count mysteries from probe 1:
  A) len(_save_seq) == 49 after 50 loop iterations with frames=50
  B) blit=True probe update calls [0,0,0,0,1,2] (six calls, 3 frames)
"""
import itertools
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation

print("== A: cache counting with init_func supplied ==")
fig, ax = plt.subplots()
ln, = ax.plot([], [])
calls = []
an = FuncAnimation(fig, lambda fr: (calls.append(("loop", fr)), (ln,))[1],
                   frames=50, init_func=lambda: (ln,), cache_frame_data=True)
an._init_draw()   # init_func supplied: consumes NO frame data
for d in itertools.islice(an.new_frame_seq(), 50):
    an._draw_next_frame(d, blit=False)
print("calls:", len(calls), "cache len:", len(an._save_seq))
print("cache content == list(range(50)):", an._save_seq == list(range(50)))

print("== B: cache counting with init_func=None ==")
fig2, ax2 = plt.subplots()
ln2, = ax2.plot([], [])
calls2 = []
an2 = FuncAnimation(fig2, lambda fr: (calls2.append(("x", fr)), (ln2,))[1],
                    frames=50, cache_frame_data=True)
an2._init_draw()  # init_func None: draws ONE frame (frame 0), then resets cache
print("calls after _init_draw:", calls2)
print("cache after _init_draw:", an2._save_seq)
for d in itertools.islice(an2.new_frame_seq(), 50):
    an2._draw_next_frame(d, blit=False)
print("total calls:", len(calls2), "cache len:", len(an2._save_seq))
print("cache content:", an2._save_seq[:3], "...", an2._save_seq[-3:])

print("== C: new_saved_frame_seq after a full drawn pass (the save path) ==")
fig3, ax3 = plt.subplots()
ln3, = ax3.plot([], [])
calls3 = []
an3 = FuncAnimation(fig3, lambda fr: (calls3.append(fr), (ln3,))[1],
                    frames=4, cache_frame_data=True)
an3._init_draw()
seq1 = list(an3.new_saved_frame_seq())
for d in seq1:
    an3._draw_next_frame(d, blit=False)
print("save-path frames:", seq1)
print("cache now:", an3._save_seq)
# The REAL save path iterates new_saved_frame_seq ONCE — check what a
# second call yields (this is what anim.save would re-run):
seq2 = list(an3.new_saved_frame_seq())
print("second new_saved_frame_seq:", seq2, "(replays the cached frames)")

print("== D: blit counting explained ==")
fig4, ax4 = plt.subplots()
ln4, = ax4.plot([], [])
calls4 = []
an4 = FuncAnimation(fig4, lambda fr: (calls4.append(fr), (ln4,))[1],
                    frames=3, blit=True, init_func=lambda: (ln4,))
an4._init_draw()
print("calls after init (init_func supplied):", calls4)
seq = list(an4.new_saved_frame_seq())
for d in seq:
    an4._draw_next_frame(d, blit=an4._blit)
print("loop frames:", seq)
print("all calls:", calls4)

print("== E: why probe-1 saw extra calls: init_func=None + new_saved_frame_seq ==")
fig5, ax5 = plt.subplots()
ln5, = ax5.plot([], [])
calls5 = []
an5 = FuncAnimation(fig5, lambda fr: (calls5.append(fr), (ln5,))[1],
                    frames=3, blit=True)  # init_func=None
an5._init_draw()
print("calls after _init_draw (None):", calls5, "-> frame 0 drawn as init")
seq5 = list(an5.new_saved_frame_seq())
print("new_saved_frame_seq:", seq5)
for d in seq5:
    an5._draw_next_frame(d, blit=an5._blit)
print("all calls:", calls5)

print("== F: frames list with repeat=True replays via tee ==")
fig6, ax6 = plt.subplots()
ln6, = ax6.plot([], [])
calls6 = []
an6 = FuncAnimation(fig6, lambda fr: (calls6.append(fr), (ln6,))[1],
                    frames=[5, 6, 7])
an6._init_draw()
print("init (None) consumed:", calls6)
first = list(an6.new_frame_seq())
print("new_frame_seq pass 1:", first)
an6._init_draw()
second = list(an6.new_frame_seq())
print("new_frame_seq pass 2:", second, "(tee keeps the list replayable)")
