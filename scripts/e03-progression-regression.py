"""e-03: progression BFS + regression BFS on the Sussman anomaly.

Progression must reproduce e-01's numbers exactly (same operator
construction order, same BFS): plan move(C,A,Table) -> move(B,Table,C)
-> move(A,Table,B), length 3, 13 states expanded.
"""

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

# ---- progression: forward BFS from START (e-01's engine, verbatim) ----
parent = {frozenset(START): None}
q = deque([frozenset(START)])
plan, expanded = None, 0
while q and plan is None:
    s = q.popleft()
    expanded += 1
    if GOAL <= s:
        seq, cur = [], s
        while parent[cur] is not None:
            cur, act = parent[cur]
            seq.append(act)
        plan = list(reversed(seq))
        break
    for name, op in OPS.items():
        t = (s - op[3]) | op[2] if op[1] <= s else None
        if t is not None and frozenset(t) not in parent:
            parent[frozenset(t)] = (s, name)
            q.append(frozenset(t))
print("progression plan:", " -> ".join(plan) if plan else "none")
print("progression: length", len(plan) if plan else 0,
      "· goal-sets expanded:", expanded)

# ---- regression: backward BFS from GOAL over subgoal SETS ----
def relevant_and_consistent(g, op):
    _, pre, add, delete = op
    if not (add & g):
        return False                       # irrelevant: adds nothing we need
    if delete & (g - add):
        return False                       # inconsistent: destroys a kept goal
    return True

def regress(g, op):
    _, pre, add, _ = op
    return (g - add) | pre

rparent = {frozenset(GOAL): None}
rq = deque([frozenset(GOAL)])
rplan, rexpanded, reached_start = None, 0, None
while rq and rplan is None:
    g = rq.popleft()
    rexpanded += 1
    if g <= START:                          # every regressed subgoal already true
        seq, cur = [], g
        while rparent[cur] is not None:
            cur, act = rparent[cur]
            seq.append(act)
        rplan = seq                         # walk START->GOAL yields forward order
        reached_start = g
        break
    for name, op in OPS.items():
        if relevant_and_consistent(g, op):
            g2 = regress(g, op)
            if frozenset(g2) not in rparent:
                rparent[frozenset(g2)] = (g, name)
                rq.append(frozenset(g2))
print("regression plan :", " -> ".join(rplan) if rplan else "none")
print("regression: length", len(rplan) if rplan else 0,
      "· subgoal-sets expanded:", rexpanded,
      "· landed on:", sorted(reached_start) if reached_start else "none")
