"""Instrumented BFS level data for e-03's hand trace (both directions)."""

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

# progression with per-depth counters
seen = {frozenset(START)}
frontier = [frozenset(START)]
depth = 0
popped = 0
while frontier:
    nxt = []
    for s in frontier:
        popped += 1
        if GOAL <= s:
            print(f"progression: goal found at depth {depth}, popped {popped} states")
            nxt = []
            break
        for name, op in OPS.items():
            if op[1] <= s:
                t = frozenset((s - op[3]) | op[2])
                if t not in seen:
                    seen.add(t)
                    nxt.append(t)
    print(f"  depth {depth}: frontier {len(frontier)} states, cumulative seen {len(seen)}")
    frontier = nxt
    depth += 1

# also: which states at depth 1, and the goal-path states at each depth
def apply(s, name):
    _, pre, add, delete = OPS[name]
    return frozenset((s - delete) | add) if pre <= s else None

s1a = apply(frozenset(START), "move(C,A,Table)")
s1b = apply(frozenset(START), "move(C,A,B)")
s1c = apply(frozenset(START), "move(B,Table,C)")
print("depth-1 states:")
for tag, s in [("s1a", s1a), ("s1b", s1b), ("s1c", s1c)]:
    print(f"  {tag}: {sorted(s)}")
s2 = apply(s1a, "move(B,Table,C)")
print("goal path s2:", sorted(s2))
s3 = apply(s2, "move(A,Table,B)")
print("goal state  :", sorted(s3), "· goal subset:", GOAL <= s3)

# regression with per-depth counters
def relevant_and_consistent(g, op):
    _, pre, add, delete = op
    return bool(add & g) and not (delete & (g - add))

def regress(g, op):
    return frozenset((g - op[2]) | op[1])

rseen = {frozenset(GOAL)}
rfrontier = [frozenset(GOAL)]
rdepth = 0
rpopped = 0
while rfrontier:
    nxt = []
    hit = False
    for g in rfrontier:
        rpopped += 1
        if g <= START:
            print(f"regression: start reached at depth {rdepth}, popped {rpopped} subgoal-sets")
            hit = True
            break
        for name, op in OPS.items():
            if relevant_and_consistent(g, op):
                g2 = regress(g, op)
                if g2 not in rseen:
                    rseen.add(g2)
                    nxt.append(g2)
    print(f"  depth {rdepth}: frontier {len(rfrontier)} sets, cumulative seen {len(rseen)}")
    if hit:
        break
    rfrontier = nxt
    rdepth += 1
