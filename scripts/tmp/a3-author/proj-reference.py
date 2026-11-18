"""Reference (finished) 8-Puzzle Laboratory: the starter's TODOs filled in.
Counts expansions as pops (goal pop included) so that b* solves
N = 1 + b + b^2 + ... + b^d."""
from heapq import heappush, heappop

GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)

def successors(state):
    blank = state.index(0)
    r, c = divmod(blank, 3)
    out = []
    if r > 0:
        out.append(("U", swap(state, blank, blank - 3)))
    if r < 2:
        out.append(("D", swap(state, blank, blank + 3)))
    if c > 0:
        out.append(("L", swap(state, blank, blank - 1)))
    if c < 2:
        out.append(("R", swap(state, blank, blank + 1)))
    return out

def swap(state, i, j):
    lst = list(state)
    lst[i], lst[j] = lst[j], lst[i]
    return tuple(lst)

def is_goal(state):
    return state == GOAL

def reconstruct_path(parents, state):
    path = [state]
    while path[-1] in parents:
        path.append(parents[path[-1]])
    return list(reversed(path))

class Frontier:
    def __init__(self):
        self._heap = []
        self._count = 0
    def push(self, item, priority):
        heappush(self._heap, (priority, self._count, item))
        self._count += 1
    def pop(self):
        return heappop(self._heap)[2]
    def __bool__(self):
        return bool(self._heap)

def search(start, heuristic=lambda s: 0):
    frontier = Frontier()
    frontier.push(start, heuristic(start))
    best_g = {start: 0}
    parents = {}
    expansions = 0
    while frontier:
        state = frontier.pop()
        expansions += 1
        if is_goal(state):
            return reconstruct_path(parents, state), expansions
        for _, nxt in successors(state):
            ng = best_g[state] + 1
            if nxt not in best_g or ng < best_g[nxt]:
                best_g[nxt] = ng
                parents[nxt] = state
                frontier.push(nxt, ng + heuristic(nxt))
    return None, expansions

def misplaced(state):
    return sum(1 for i, t in enumerate(state) if t != 0 and t != GOAL[i])

def manhattan(state):
    total = 0
    for i, t in enumerate(state):
        if t == 0:
            continue
        gi = GOAL.index(t)
        total += abs(i // 3 - gi // 3) + abs(i % 3 - gi % 3)
    return total

def effective_branching_factor(n, depth):
    if n <= depth:
        return 1.0
    lo, hi = 1.0, 3.0
    for _ in range(60):
        mid = (lo + hi) / 2
        total = sum(mid ** i for i in range(depth + 1))
        if total < n:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2

import random
rng = random.Random(2024)
by_depth = {}
tries = 0
TARGET = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20]
while len(by_depth) < len(TARGET) and tries < 20000:
    tries += 1
    state = GOAL
    for _ in range(rng.randrange(14, 140)):
        _, state = rng.choice(successors(state))
    if state == GOAL:
        continue
    path, _ = search(state, manhattan)
    d = len(path) - 1
    if d in TARGET and d not in by_depth:
        by_depth[d] = state

STARTS = [by_depth[d] for d in TARGET]
print("STARTS (optimal depth as comment):")
for d in TARGET:
    print(f"    {by_depth[d]!r},  # {d}")
print()

print(f"{'start':26s}{'d':>3s}{'UCS':>8s}{'mispl.':>8s}{'manh.':>8s}   b*(UCS) b*(mis) b*(man)")
for start in STARTS:
    _, e_u = search(start)
    p, e_m = search(start, misplaced)
    _, e_h = search(start, manhattan)
    d = len(p) - 1
    assert len(search(start)[0]) - 1 == d, "UCS/A* length mismatch"
    bu = effective_branching_factor(e_u, d)
    bm = effective_branching_factor(e_m, d)
    bh = effective_branching_factor(e_h, d)
    print(f"{str(start):26s}{d:3d}{e_u:8d}{e_m:8d}{e_h:8d}"
          f"   {bu:7.3f} {bm:7.3f} {bh:7.3f}")
    assert e_h <= e_m < e_u, (d, e_u, e_m, e_h)
print()
print("checks: manhattan <= misplaced < UCS expansions on every start: OK")
