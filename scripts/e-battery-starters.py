"""Battery starters EXACTLY as they will ship in exercises.ts — run each,
capture real stdout for the expectedOutput fields."""

SEP = "=" * 70

# ------------------------------------------------ e-b2 starter (logistics count)
print(SEP)
print("e-b2 starter output:")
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
for l in ["depot", "home"]:
    G_OPS.append(op_load("p", "t", l))
    G_OPS.append(op_unload("p", "t", l))
    G_OPS.append(op_drive("t", l, l))
for a in ["depot", "home"]:
    for b in ["depot", "home"]:
        if a != b:
            G_OPS.append(op_drive("t", a, b))

s = {"at(p,home)", "at(t,depot)"}
licensed = [name for name, pre, add, delete in G_OPS if pre <= s]
print(len(licensed))

# ------------------------------------------------ e-b3 starter (mutex count at S1)
print(SEP)
print("e-b3 starter output:")
def make_move(x, y, z):
    pre = {f"on({x},{y})", f"clear({x})", f"clear({z})"}
    add = {f"on({x},{z})", f"clear({y})"} - {"clear(Table)"}
    delete = {f"on({x},{y})", f"clear({z})"} - {"clear(Table)"}
    return (f"move({x},{y},{z})", pre, add, delete)

START = {"on(C,A)", "on(A,Table)", "on(B,Table)",
         "clear(C)", "clear(B)", "clear(Table)"}
REAL = ["move(C,A,Table)", "move(C,A,B)", "move(B,Table,C)"]
A0 = [make_move(*[p.strip() for p in n[5:-1].split(",")]) for n in REAL]
A0 += [(f"persist({p})", {p}, {p}, set()) for p in START]
S1 = set(START) | set().union(*[add for _, pre, add, dele in A0])

def act_mutex(a, b):
    _, pre_a, add_a, del_a = a
    _, pre_b, add_b, del_b = b
    if del_a & (pre_b | add_b) or del_b & (pre_a | add_a):
        return True                      # interference
    return False                         # no S0 mutexes -> no competing needs

def producers(p):
    return [a for a in A0 if p in a[2]]

count = 0
props = sorted(S1)
for i in range(len(props)):
    for j in range(i + 1, len(props)):
        a = producers(props[i])
        b = producers(props[j])
        if {x[0] for x in a} & {y[0] for y in b}:
            continue                     # shared producer: an acquittal
        if a and b and all(act_mutex(x, y) for x in a for y in b):
            count += 1
print(count)

# ------------------------------------------------ e-i2 starter (h-max/h-add tower)
print(SEP)
print("e-i2 starter output:")
OPS = {}
for x in ["A", "B", "C"]:
    for y in ["A", "B", "C", "Table"]:
        for z in ["A", "B", "C", "Table"]:
            if z != x and z != y:
                o = make_move(x, y, z)
                OPS[o[0]] = o

GOAL = {"on(C,B)", "on(B,A)"}
INF = float("inf")
FACTS = ([f"on({a},{b})" for a in "ABC" for b in ["A", "B", "C", "Table"]]
         + [f"clear({c})" for c in ["A", "B", "C", "Table"]])
hmax = {p: (0 if p in START else INF) for p in FACTS}
hadd = dict(hmax)
changed = True
while changed:
    changed = False
    for name, (n, pre, add, dele) in OPS.items():
        if all(hmax[q] < INF for q in pre):
            c = 1 + max(hmax[q] for q in pre)
            for p in add:
                if c < hmax[p]:
                    hmax[p] = c
                    changed = True
        if all(hadd[q] < INF for q in pre):
            c = 1 + sum(hadd[q] for q in pre)
            for p in add:
                if c < hadd[p]:
                    hadd[p] = c
                    changed = True
print("h-max", max(hmax[p] for p in GOAL), "h-add", sum(hadd[p] for p in GOAL))

# ------------------------------------------------ e-i3 starter (flat two-stack BFS)
print(SEP)
print("e-i3 starter output:")
from collections import deque
FLAT = {"on(A,Table)", "on(B,Table)", "on(C,Table)",
        "clear(A)", "clear(B)", "clear(C)", "clear(Table)"}
GOAL2 = {"on(A,B)", "on(B,C)"}
parent = {frozenset(FLAT): None}
q = deque([frozenset(FLAT)])
plan, expanded = None, 0
while q and plan is None:
    s = q.popleft()
    expanded += 1
    if GOAL2 <= s:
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
print(" -> ".join(plan))
print("length", len(plan), "- states expanded", expanded)
