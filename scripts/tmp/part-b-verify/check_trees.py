"""Part B master checker: every game-tree number I intend to publish."""
import itertools

print("=== b-01: nim endgame region from (1,2), MAX to move, normal play ===")
# state (a, b, mover): mover removes >=1 from one heap; player facing (0,0) loses.
from functools import lru_cache

@lru_cache(maxsize=None)
def value(a, b, mover):
    # returns utility for MAX (+1/-1); mover in {"MAX","MIN"}
    if a == 0 and b == 0:
        return -1 if mover == "MAX" else 1   # player to move is stuck -> loses
    opts = []
    heaps = [a, b]
    for i in range(2):
        for take in range(1, heaps[i] + 1):
            nxt = list(heaps); nxt[i] -= take
            other = "MIN" if mover == "MAX" else "MAX"
            opts.append(value(nxt[0], nxt[1], other))
    return max(opts) if mover == "MAX" else min(opts)

for st in [(1,2,"MAX"),(1,1,"MIN"),(0,2,"MIN"),(1,0,"MIN"),(0,1,"MAX"),(1,0,"MAX"),(0,0,"MAX"),(0,0,"MIN")]:
    print(f"  value{st} = {value(*st)}")
print("  MAX's moves from (1,2):")
for i, name in enumerate("AB"):
    h = [1,2][i]
    for t in range(1, h+1):
        nxt = [1,2]
        nxt[i] -= t
        print(f"    heap {name}: {h} -> {h-t} leaves {tuple(nxt)} : value for MAX = {value(nxt[0], nxt[1], 'MIN')}")

print()
print("=== b-02 / b-05: canonical 2-ply tree leaves [3,12,8] [2,4,6] [14,5,2] ===")
groups = [[3,12,8],[2,4,6],[14,5,2]]
mins = [min(g) for g in groups]
print("  minimax values at MIN nodes:", mins, "-> root =", max(mins))

print()
print("=== b-05: alpha-beta trace, left to right, window instrumentation ===")
INF = float("inf")
log = []
leaves_seen = []

def ab(idx, alpha, beta):
    # idx is ("leaf", v) or (kind, kids); returns (value, cut)
    if idx[0] == "leaf":
        leaves_seen.append(idx[1])
        return idx[1], False
    kind, kids = idx
    a, b = alpha, beta
    cut = False
    v = -INF if kind == "max" else INF
    for j, k in enumerate(kids):
        cv, cc = ab(k, a, b)
        cut = cut or cc
        if kind == "max":
            v = max(v, cv); a = max(a, v)
            if v >= b:
                log.append(f"  CUT at {kind} node after child {j}: v={v} >= beta={b}")
                return v, True
        else:
            v = min(v, cv); b = min(b, v)
            if v <= a:
                log.append(f"  CUT at {kind} node after child {j}: v={v} <= alpha={a}")
                return v, True
    return v, cut

tree = ("max", [("min", [("leaf",3),("leaf",12),("leaf",8)]),
                ("min", [("leaf",2),("leaf",4),("leaf",6)]),
                ("min", [("leaf",14),("leaf",5),("leaf",2)])])
leaves_seen.clear(); log.clear()
v, _ = ab(tree, -INF, INF)
print("  root value:", v, " leaves evaluated:", leaves_seen, " count:", len(leaves_seen))
for line in log: print(line)

print()
print("=== b-03 game 1: tic-tac-toe position P  X O X / O X . / . . O  (X to move) ===")
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
def winner(b):
    for i,j,k in LINES:
        if b[i] != '.' and b[i]==b[j]==b[k]: return b[i]
    return 'D' if '.' not in b else None
def ttt(b, player):
    w = winner(b)
    if w == 'X': return 1
    if w == 'O': return -1
    if w == 'D': return 0
    vals = []
    for i,c in enumerate(b):
        if c == '.':
            vals.append(ttt(b[:i]+player+b[i+1:], 'O' if player=='X' else 'X'))
    return max(vals) if player=='X' else min(vals)
P = "XOXOX...O"
print("  position value:", ttt(P, 'X'))
for i,c in enumerate(P):
    if c=='.':
        v = ttt(P[:i]+'X'+P[i+1:], 'O')
        print(f"  X plays r{i//3+1}c{i%3+1} (cell {i}) -> value {v:+d}")

print()
print("=== b-03 game 3: depth-2 cutoff tree, Eval leaves ===")
cut_groups = [[7,6],[10,2],[5,4]]
mins2 = [min(g) for g in cut_groups]
print("  cutoff-min values:", mins2, "-> root =", max(mins2), "(move: first)")

print()
print("=== b-08: chance tree, probs 1/2, 1/3, 1/6 ===")
from fractions import Fraction as F
probs = [F(1,2), F(1,3), F(1,6)]
chance = {"A":[6,3,0], "B":[9,0,3], "C":[4,6,3]}
evs = {}
for m, leaves in chance.items():
    ev = sum(F(v)*p for v,p in zip(leaves, probs))
    evs[m] = ev
    print(f"  move {m}: EV = {ev} = {float(ev)}")
best = max(evs, key=lambda m: evs[m])
print("  root =", evs[best], "=", float(evs[best]), "-> move", best)

print()
print("=== exercises: b-b1 trace tree [4,7,1] [9,2,6] [5,3,8] ===")
g = [[4,7,1],[9,2,6],[5,3,8]]
print("  mins:", [min(x) for x in g], "root:", max(min(x) for x in g))

print()
print("=== exercises: b-b2 tree [3,8,5] [9,5,7] [6,2,4] ===")
g = [[3,8,5],[9,5,7],[6,2,4]]
print("  mins:", [min(x) for x in g], "root:", max(min(x) for x in g))

print()
print("=== exercises: b-i1 alpha-beta tree [8,9,10] [5,12,9] [7,6,11] ===")
tree2 = ("max", [("min", [("leaf",8),("leaf",9),("leaf",10)]),
                 ("min", [("leaf",5),("leaf",12),("leaf",9)]),
                 ("min", [("leaf",7),("leaf",6),("leaf",11)])])
leaves_seen.clear(); log.clear()
v, _ = ab(tree2, -INF, INF)
print("  root:", v, " leaves evaluated:", leaves_seen, " count:", len(leaves_seen), " pruned:", 9-len(leaves_seen))
for line in log: print(line)

print()
print("=== exercises: b-i3 window trace [5,6,8] then [3,7,2,9] then [6,4,8] ===")
tree3 = ("max", [("min", [("leaf",5),("leaf",6),("leaf",8)]),
                 ("min", [("leaf",3),("leaf",7),("leaf",2),("leaf",9)]),
                 ("min", [("leaf",6),("leaf",4),("leaf",8)])])
leaves_seen.clear(); log.clear()
v, _ = ab(tree3, -INF, INF)
print("  root:", v, " leaves evaluated:", leaves_seen, " count:", len(leaves_seen))
for line in log: print(line)
mins3 = [min([5,6,8]), min([3,7,2,9]), min([6,4,8])]
print("  true mins:", mins3, "true root:", max(mins3))

print()
print("=== exercises: b-a1 expectimax tree A=(6,0,3) B=(2,6,0) ===")
probs = [F(1,2), F(1,3), F(1,6)]
for m, lv in {"A":[6,0,3], "B":[2,6,0]}.items():
    ev = sum(F(v)*p for v,p in zip(lv,probs))
    print(f"  {m}: {ev} = {float(ev)}")

print()
print("=== exercises: b-a2 nim (3,3,3) tree vs memo node counts ===")
counter = {"tree": 0, "memo": 0}
def nim_tree(a,b,c,mover):
    counter["tree"] += 1
    if a==b==c==0: return -1 if mover=="MAX" else 1
    heaps=[a,b,c]; opts=[]
    for i in range(3):
        for take in range(1,heaps[i]+1):
            nxt=list(heaps); nxt[i]-=take
            opts.append(nim_tree(nxt[0],nxt[1],nxt[2],"MIN" if mover=="MAX" else "MAX"))
    return max(opts) if mover=="MAX" else min(opts)

@lru_cache(maxsize=None)
def nim_memo(a,b,c,mover):
    counter["memo"] += 1
    if a==b==c==0: return -1 if mover=="MAX" else 1
    heaps=[a,b,c]; opts=[]
    for i in range(3):
        for take in range(1,heaps[i]+1):
            nxt=list(heaps); nxt[i]-=take
            opts.append(nim_memo(nxt[0],nxt[1],nxt[2],"MIN" if mover=="MAX" else "MAX"))
    return max(opts) if mover=="MAX" else min(opts)

print("  (3,3,3) tree value:", nim_tree(3,3,3,"MAX"), " nodes:", counter["tree"])
print("  (3,3,3) memo value:", nim_memo(3,3,3,"MAX"), " nodes:", counter["memo"])
print("  xor check: 3^3^3 =", 3^3^3, "(xor != 0 so mover should win)")
