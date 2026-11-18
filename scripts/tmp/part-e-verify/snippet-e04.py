BLOCKS = ["A", "B", "C"]
INF = float("inf")

def operators():
    """The four blocks-world operator templates, grounded over 3 blocks."""
    ops = []
    for x in BLOCKS:
        ops.append((f"pickup({x})",
                    {f"OnT({x})", f"Clear({x})", "ArmEmpty"},
                    {f"Holding({x})"},
                    {f"OnT({x})", f"Clear({x})", "ArmEmpty"}))
        ops.append((f"putdown({x})",
                    {f"Holding({x})"},
                    {f"OnT({x})", f"Clear({x})", "ArmEmpty"},
                    {f"Holding({x})"}))
        for y in BLOCKS:
            if x != y:
                ops.append((f"stack({x},{y})",
                            {f"Holding({x})", f"Clear({y})"},
                            {f"On({x},{y})", "ArmEmpty", f"Clear({x})"},
                            {f"Holding({x})", f"Clear({y})"}))
                ops.append((f"unstack({x},{y})",
                            {f"On({x},{y})", f"Clear({x})", "ArmEmpty"},
                            {f"Holding({x})", f"Clear({y})"},
                            {f"On({x},{y})", f"Clear({x})", "ArmEmpty"}))
    return ops

OPS = operators()
INIT = frozenset({"On(A,C)", "OnT(B)", "OnT(C)", "Clear(A)", "Clear(B)", "ArmEmpty"})
GOALS = ["On(A,B)", "On(B,C)"]

def costs(state, combine):
    """Fixed-point proposition costs: 0 if held, else 1 + combine over the
    cheapest achiever's preconditions."""
    cost = {p: 0 for p in state}
    changed = True
    while changed:
        changed = False
        for _, pre, add, _ in OPS:
            c = 1 + combine(cost.get(p, INF) for p in pre)
            for p in add:
                if c < cost.get(p, INF):
                    cost[p] = c
                    changed = True
    return cost

c_add = costs(INIT, sum)
c_max = costs(INIT, max)
print("h_add goal costs:", {g: c_add[g] for g in GOALS})
print("h_max goal costs:", {g: c_max[g] for g in GOALS})
print("h_add(S0) =", sum(c_add[g] for g in GOALS))
print("h_max(S0) =", max(c_max[g] for g in GOALS))

# the exact relaxed value h+: breadth-first over monotone states
from collections import deque

def h_plus(state, goals):
    seen = {frozenset(state): 0}
    q = deque([frozenset(state)])
    while q:
        s = q.popleft()
        if set(goals) <= s:
            return seen[s]
        for _, pre, add, _ in OPS:
            if set(pre) <= s:
                t = s | set(add)
                if t not in seen:
                    seen[t] = seen[s] + 1
                    q.append(t)
    return None

print("h+(S0)   =", h_plus(INIT, GOALS), "(shortest relaxed plan)")
print("h*(S0)   = 6 (the progression search of the previous lesson)")
