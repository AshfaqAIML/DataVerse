from itertools import combinations

def logistics(cities, packages):
    """Ground operators for the delivery domain of the previous lesson."""
    ops = []
    for p in packages:
        for c in cities:
            ops.append((f"load({p},t,{c})",
                        (f"At({p},{c})", f"At(t,{c})"), (f"In({p},t)",),
                        (f"At({p},{c})",)))
            ops.append((f"unload({p},t,{c})",
                        (f"In({p},t)", f"At(t,{c})"), (f"At({p},{c})",),
                        (f"In({p},t)",)))
    for a in cities:
        for b in cities:
            if a != b:
                ops.append((f"drive(t,{a},{b})", (f"At(t,{a})",),
                            (f"At(t,{b})",), (f"At(t,{a})",)))
    return ops

def interferes(a, b):
    """Interference: one deletes the other's precondition or added effect."""
    return bool(set(a[3]) & (set(b[1]) | set(b[2]))) or \
           bool(set(b[3]) & (set(a[1]) | set(a[2])))

def build(ops, init):
    """Grow the planning graph; return levels until two consecutive agree."""
    levels, props, prop_mutex = [], set(init), {}
    while True:
        acts = [(n, p, a, d) for n, p, a, d in ops if set(p) <= props]
        acts += [(f"noop({q})", (q,), (q,), ()) for q in sorted(props)]
        acts.sort(key=lambda x: x[0])
        act_mutex = set()
        for a, b in combinations(acts, 2):
            if interferes(a, b):
                act_mutex.add(frozenset((a[0], b[0])))           # rule 1
            elif any(frozenset((p, q)) in prop_mutex             # rule 2
                     for p in a[1] for q in b[1] if p != q):
                act_mutex.add(frozenset((a[0], b[0])))
        nxt = props | {p for _, _, a, _ in acts for p in a}
        producers = {}
        for act in acts:
            for p in act[2]:
                producers.setdefault(p, []).append(act[0])
        next_mutex = {}
        for p, q in combinations(sorted(nxt), 2):                # rule 3
            pairs = [(x, y) for x in producers.get(p, [])
                       for y in producers.get(q, [])]
            if pairs and all(frozenset((x, y)) in act_mutex for x, y in pairs):
                next_mutex[frozenset((p, q))] = True
        levels.append((props, acts, prop_mutex, act_mutex))
        if len(levels) > 1 and nxt == props and next_mutex == prop_mutex \
                and act_mutex == levels[-2][3]:
            return levels
        props, prop_mutex = nxt, next_mutex

OPS = logistics(["C1", "C2"], ["p1", "p2"])
INIT = ["At(t,C1)", "At(p1,C1)", "At(p2,C2)"]
GOAL = ["At(p1,C2)", "At(p2,C2)"]

print("delivery instance: goal", GOAL)
levels = build(OPS, INIT)
for i, (props, acts, pm, am) in enumerate(levels):
    print(f"level {i}: {len(props)} props, {len(acts)} actions, "
          f"{len(am)} action mutexes, {len(pm)} prop mutexes")
print("S1 prop mutexes:")
for pair in sorted(map(sorted, levels[1][2]), key=str):
    print("  ", " X ".join(pair))
print("S2 prop mutexes:")
for pair in sorted(map(sorted, levels[2][2]), key=str):
    print("  ", " X ".join(pair))

print()
print("certificate instance: goal At(p1,C1) + In(p1,t)")
cert = build(logistics(["C1"], ["p1"]), ["At(t,C1)", "At(p1,C1)"])
for i, (props, acts, pm, am) in enumerate(cert):
    print(f"level {i}: {len(props)} props, {len(pm)} prop mutexes")
last = cert[-1][2]
key = frozenset(("At(p1,C1)", "In(p1,t)"))
print("goal pair mutex at level-off:", key in last, "-> no plan exists")
