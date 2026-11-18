"""Generate the 8-Puzzle Laboratory start states: random walks from GOAL,
then reference A* runs to establish provably-optimal solution lengths."""
import random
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

def search(start, h=manhattan, max_exp=400000):
    """Graph-search A* (h=0 gives UCS). Returns (path, expansions)."""
    counter = 0
    frontier = [(h(start), 0, start)]
    g = {start: 0}
    parent = {start: None}
    expansions = 0
    while frontier:
        _, _, node = heappop(frontier)
        if node == GOAL:
            path = [node]
            while parent[path[-1]] is not None:
                path.append(parent[path[-1]])
            return list(reversed(path)), expansions
        expansions += 1
        for _, nxt in successors(node):
            ng = g[node] + 1
            if nxt not in g or ng < g[nxt]:
                g[nxt] = ng
                parent[nxt] = node
                counter += 1
                heappush(frontier, (ng + h(nxt), counter, nxt))
    return None, expansions

# --- collect starts at a spread of optimal depths ---
rng = random.Random(2024)
by_depth = {}
tries = 0
while len(by_depth) < 10 and tries < 4000:
    tries += 1
    state = GOAL
    for _ in range(rng.randrange(14, 140)):
        _, state = rng.choice(successors(state))
    if state == GOAL or state in by_depth.values():
        continue
    path, _ = search(state, manhattan)
    d = len(path) - 1
    if d >= 6 and d not in by_depth:
        by_depth[d] = state

for d in sorted(by_depth):
    s = by_depth[d]
    p, e_man = search(s, manhattan)
    _, e_mis = search(s, misplaced)
    _, e_ucs = search(s, lambda x: 0)
    print(f"depth {d:2d}: {s}")
    print(f"          expansions: ucs={e_ucs:6d} misplaced={e_mis:6d} manhattan={e_man:6d}")
