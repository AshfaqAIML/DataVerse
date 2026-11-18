"""Authoring verification for Part B module 1 (b-01..b-04) final numbers."""
from ttt_core import winner, moves, terminal, pretty, LINES

print("=" * 70)
print("GAME 1 (b-03): fork position XO.O.XXO.  (X to move)")
print("=" * 70)
P = "XO.O.XXO."
print(pretty(P))
print("empties:", moves(P))

def value(b, player):
    w = winner(b)
    if w == "X": return +1
    if w == "O": return -1
    if "." not in b: return 0
    if player == "X":
        return max(value(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    return min(value(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

print(f"root value (X to move): {value(P, 'X'):+d}")
for i in moves(P):
    c = P[:i]+"X"+P[i+1:]
    w = winner(c)
    if w:
        print(f"X plays cell {i}: immediate {w} win")
        continue
    # O's replies
    replies = []
    for j in moves(c):
        d = c[:j]+"O"+c[j+1:]
        w2 = winner(d)
        if w2:
            leaf = f"leaf {w2} wins"
            v = -1 if w2 == "O" else +1
        elif "." not in d:
            leaf = f"leaf draw"
            v = 0
        else:
            k = moves(d)[0]
            e = d[:k]+"X"+d[k+1:]
            w3 = winner(e)
            v = +1 if w3 == "X" else (-1 if w3 == "O" else 0)
            leaf = f"X plays {k} -> {'X wins' if v>0 else ('O wins' if v<0 else 'draw')}"
        replies.append((j, v, leaf, d))
    mn = min(v for _, v, _, _ in replies)
    print(f"X plays cell {i}: MIN value {mn:+d}")
    for j, v, leaf, d in replies:
        print(f"    O plays {j} ({leaf}, value {v:+d})   board {d}")

print()
print("=" * 70)
print("GAME 3 (b-03): depth-2 cutoff position XXOO.X...  (X to move)")
print("=" * 70)
Q = "XXOO.X..."
print(pretty(Q))
print("empties:", moves(Q))

def eval_open(b):
    x = sum(1 for ln in LINES if "O" not in [b[i] for i in ln])
    o = sum(1 for ln in LINES if "X" not in [b[i] for i in ln])
    return x - o

print("eval at root:", eval_open(Q))
for i in moves(Q):
    c = Q[:i]+"X"+Q[i+1:]
    assert not winner(c), "immediate win?!"
    evals = []
    for j in moves(c):
        d = c[:j]+"O"+c[j+1:]
        assert not winner(d), "O win at depth 2!"
        evals.append((j, eval_open(d), d))
    mn = min(e for _, e, _ in evals)
    print(f"X plays cell {i}: depth-2 value {mn:+d}  (true value {value(c,'O'):+d})")
    for j, e, d in evals:
        print(f"    O plays {j}: Eval {e:+d}   board {d}")

print()
print("=" * 70)
print("GAME 2 (b-03): nim XOR computations")
print("=" * 70)
def xors(*xs):
    r = 0
    for x in xs: r ^= x
    return r
print("3^4^5 =", xors(3,4,5), " 1^4^5 =", xors(1,4,5), " 1^2 =", xors(1,2))
print("2^3^5 =", xors(2,3,5), " 2^3 =", xors(2,3), " 1^5 =", xors(1,5), " 3^5 =", xors(3,5))

from functools import lru_cache
@lru_cache(maxsize=None)
def nimv(heaps, mover):
    """+1 if the player ABOUT TO MOVE at `heaps` wins (optimal play), else -1."""
    heaps = tuple(sorted(heaps)) + (0,) * (3 - len(heaps))
    if heaps == (0, 0, 0):
        return -1                      # no move: the player to move loses
    opts = []
    for h in range(3):
        for take in range(1, heaps[h] + 1):
            t = list(heaps); t[h] -= take; t.sort()
            opts.append(-nimv(tuple(t), "O" if mover == "I" else "I"))
    return max(opts)                   # win iff some move makes the opponent lose

for pos in [(3,4,5), (1,4,5), (2,3,5), (1,2), (1,1), (0,1)]:
    print(f"nim {pos}: player to move {'WINS' if nimv(tuple(sorted(pos)),'I') == 1 else 'LOSES'}")

print("(1,4,5) children (all should be winning for the next player):")
h = (1,4,5)
for i in range(3):
    for take in range(1, h[i]+1):
        t = list(h); t[i] -= take; t.sort()
        print(f"   {h} -> {tuple(t)} (take {take} from heap {i+1}): mover at child",
              "wins" if nimv(tuple(t), "I") == 1 else "loses")

print("(2,3,5) winning moves (child xor must be 0):")
h = (2,3,5)
for i in range(3):
    for take in range(1, h[i]+1):
        t = list(h); t[i] -= take; t.sort()
        if nimv(tuple(t), "I") == -1:
            print(f"   take {take} from heap {i+1} -> {tuple(t)}")

print()
print("=" * 70)
print("b-03 e1 trace answer: after X plays 4 and O blocks 2, X plays ?")
print("=" * 70)
b = "XO.O.XXO."
b1 = b[:4]+"X"+b[5:]           # X plays center 4
b2 = b1[:2]+"O"+b1[3:]         # O blocks cell 2
print("after X plays 4:", b1, "  after O plays 2:", b2)
last = moves(b2)[0]
b3 = b2[:last]+"X"+b2[last+1:]
print("X plays", last, "->", b3, " winner:", winner(b3))

print()
print("=" * 70)
print("search: 3-empty positions with root value 0 (draw) for tryIt")
print("=" * 70)
import itertools
cells = list(range(9))
draws = []
for xs in itertools.combinations(cells, 3):
    for os in itertools.combinations([i for i in cells if i not in xs], 3):
        b = ["."]*9
        for i in xs: b[i] = "X"
        for i in os: b[i] = "O"
        b = "".join(b)
        if winner(b): continue
        if value(b, "X") != 0: continue
        cvs = sorted(set(value(b[:i]+"X"+b[i+1:], "O") for i in moves(b)))
        draws.append((b, cvs))
print("draw candidates:", len(draws))
for b, cvs in draws[:14]:
    print(pretty(b), " child values:", cvs)
