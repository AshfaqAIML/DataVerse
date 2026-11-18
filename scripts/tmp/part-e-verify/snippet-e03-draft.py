from collections import Counter, deque

BLOCKS = ["A", "B", "C"]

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
GOAL = frozenset({"On(A,B)", "On(B,C)"})

def successors(s):
    for name, pre, add, dlt in OPS:
        if pre <= s:
            yield name, frozenset((s - dlt) | add)

def bfs(stop_at_goal):
    """Progression search: breadth-first over Next(s, a), initial state outward."""
    parent = {INIT: (None, None)}
    depth = {INIT: 0}
    q = deque([INIT])
    expanded = 0
    while q:
        s = q.popleft()
        expanded += 1
        if stop_at_goal and GOAL <= s:
            return s, parent, depth, expanded
        for name, t in successors(s):
            if t not in parent:
                parent[t] = (s, name)
                depth[t] = depth[s] + 1
                q.append(t)
    return None, parent, depth, expanded

goal, parent, depth, expanded = bfs(stop_at_goal=True)
plan, node = [], goal
while parent[node][0] is not None:
    node, act = parent[node]
    plan.append(act)
plan.reverse()
print(f"goal at depth {depth[goal]}, {expanded} states expanded")
print("plan:", " -> ".join(plan))

s = INIT                                              # replay verification
for a in plan:
    s = dict(successors(s))[a] if False else s  # placeholder
print()
