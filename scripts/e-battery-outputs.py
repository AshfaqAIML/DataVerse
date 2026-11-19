"""Real outputs for Part E battery exercises (e-b2, e-b3, e-i3)."""

# ---------- e-b2: licensed count in s = {on(A,B), on(B,Table), clear(A), clear(Table)}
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

s = {"on(A,B)", "on(B,Table)", "clear(A)", "clear(Table)"}
licensed = [name for name, op in OPS.items() if op[1] <= s]
print("e-b2 licensed:", len(licensed), licensed)

# ---------- e-b3: licensed ground logistics operators in {at(p,home), at(t,depot)}
DOMAIN = {
    "load":   (("p", "package"), ("t", "truck"), ("l", "location")),
    "unload": (("p", "package"), ("t", "truck"), ("l", "location")),
    "drive":  (("t", "truck"), ("a", "location"), ("b", "location")),
}
def op_load(p, t, l):
    pre = {f"at({t},{l})", f"at({p},{l})"}
    add = {f"in({p},{t})"}
    delete = {f"at({p},{l})"}
    return (f"load({p},{t},{l})", pre, add, delete)

def op_unload(p, t, l):
    pre = {f"at({t},{l})", f"in({p},{t})"}
    add = {f"at({p},{l})"}
    delete = {f"in({p},{t})"}
    return (f"unload({p},{t},{l})", pre, add, delete)

def op_drive(t, a, b):
    pre = {f"at({t},{a})"}
    add = {f"at({t},{b})"}
    delete = {f"at({t},{a})"}
    return (f"drive({t},{a},{b})", pre, add, delete)

G_OPS = []
for p in ["p"]:
    for t in ["t"]:
        for l in ["depot", "home"]:
            G_OPS.append(op_load(p, t, l))
            G_OPS.append(op_unload(p, t, l))
            G_OPS.append(op_drive(t, l, l))
for t in ["t"]:
    for a in ["depot", "home"]:
        for b in ["depot", "home"]:
            if a != b:
                G_OPS.append(op_drive(t, a, b))

log_s = {"at(p,home)", "at(t,depot)"}
log_licensed = [g[0] for g in G_OPS if g[1] <= log_s]
print("e-b3 licensed:", len(log_licensed), log_licensed)

# ---------- e-i3: flat-start two-stack problem, progression BFS
from collections import deque
START3 = {"on(A,Table)", "on(B,Table)", "on(C,Table)",
          "clear(A)", "clear(B)", "clear(C)", "clear(Table)"}
GOAL3 = {"on(A,B)", "on(B,C)"}
parent = {frozenset(START3): None}
q = deque([frozenset(START3)])
plan, expanded = None, 0
frontier_sizes = []
while q and plan is None:
    nxt = []
    while q:
        s = q.popleft()
        expanded += 1
        if GOAL3 <= s:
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
                    nxt.append(t)
    frontier_sizes.append(len(nxt))
    q = deque(nxt)
print("e-i3 plan:", " -> ".join(plan), "| length", len(plan), "| expanded", expanded)
print("e-i3 frontier sizes:", frontier_sizes)
