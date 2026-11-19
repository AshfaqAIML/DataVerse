def make_move(x, y, z):
    pre = {f"on({x},{y})", f"clear({x})", f"clear({z})"}
    add = {f"on({x},{z})", f"clear({y})"} - {"clear(Table)"}
    delete = {f"on({x},{y})", f"clear({z})"} - {"clear(Table)"}
    return (f"move({x},{y},{z})", pre, add, delete)

SURFACES = ["A", "B", "C", "Table"]
OPS = {}
for x in ["A", "B", "C"]:
    for y in SURFACES:
        for z in SURFACES:
            if z != x and z != y:
                o = make_move(x, y, z)
                OPS[o[0]] = o

START = {"on(C,A)", "on(A,Table)", "on(B,Table)",
         "clear(C)", "clear(B)", "clear(Table)"}
GOAL = {"on(A,B)", "on(B,C)"}

from collections import deque

# ---- progression: BFS forward from START (e-01's engine) ----
parent = {frozenset(START): None}
q = deque([frozenset(START)])
plan, expanded = None, 0
while q and plan is None:
    s = q.popleft()
    expanded += 1
    if GOAL <= s:
        seq = []
        while parent[s] is not None:
            s, act = parent[s]
            seq.append(act)
        plan = list(reversed(seq))
        break
    for name, op in OPS.items():
        if op[1] <= s:
            t = frozenset((s - op[3]) | op[2])
            if t not in parent:
                parent[t] = (s, name)
                q.append(t)
print("progression:", " -> ".join(plan))
print("  length", len(plan), "- states expanded", expanded)

# ---- regression: BFS backward from GOAL over subgoal SETS ----
def usable(g, op):
    _, pre, add, delete = op
    return bool(add & g) and not (delete & (g - add))  # relevant + consistent

rparent = {frozenset(GOAL): None}
rq = deque([frozenset(GOAL)])
rplan, rexpanded = None, 0
while rq and rplan is None:
    g = rq.popleft()
    rexpanded += 1
    if g <= START:
        landed = ", ".join(sorted(g))      # save before the walk reassigns g
        seq = []
        while rparent[g] is not None:
            g, act = rparent[g]
            seq.append(act)
        rplan = seq                        # START->GOAL walk = forward order
        print("regression :", " -> ".join(rplan))
        print("  length", len(rplan), "- subgoal-sets expanded", rexpanded)
        print("  landed on:", landed)
        break
    for name, op in OPS.items():
        if usable(g, op):
            g2 = frozenset((g - op[2]) | op[1])
            if g2 not in rparent:
                rparent[g2] = (g, name)
                rq.append(g2)
