"""
The 8-Puzzle Laboratory — Classical AI, Part A project (guided, ~8h).

Implement the eight-puzzle three ways — uniform-cost search, A* with
misplaced tiles, A* with Manhattan distance — on one shared state-space
engine, instrument all three with nodes-expanded counters, and explain
the measured efficiency gap with the effective branching factor.

Run this file now: it reports what is still stubbed and exits cleanly.
There are six TODOs; the project steps fill them in one at a time.
"""
from heapq import heappush, heappop
from time import perf_counter

GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)   # 0 is the blank; the solved board

# Twelve benchmark starts (random walks from GOAL), ordered by optimal
# solution length. The comments are the provably optimal lengths, so you
# can sanity-check your solver before the benchmark table means anything.
STARTS = [
    (2, 3, 6, 1, 4, 0, 7, 5, 8),   # 7 moves
    (1, 5, 2, 4, 3, 6, 0, 7, 8),   # 8
    (1, 0, 3, 5, 2, 8, 4, 6, 7),   # 9
    (2, 5, 3, 4, 0, 6, 7, 1, 8),   # 10
    (4, 1, 2, 0, 3, 6, 5, 7, 8),   # 11
    (4, 1, 2, 3, 0, 6, 5, 7, 8),   # 12
    (2, 3, 6, 7, 4, 5, 1, 0, 8),   # 13
    (4, 2, 3, 8, 0, 1, 5, 7, 6),   # 14
    (2, 6, 4, 5, 3, 0, 1, 7, 8),   # 15
    (2, 5, 1, 7, 0, 3, 4, 8, 6),   # 16
    (0, 2, 3, 7, 1, 5, 4, 8, 6),   # 18
    (6, 2, 5, 1, 3, 8, 0, 7, 4),   # 20
]

# --------------------------------------------------------------------------
# The state-space module (TODOs 1-2)
# --------------------------------------------------------------------------

def successors(state):
    """Every (move, state') pair one slide away from `state`.

    A move is named for where the BLANK goes: "U", "D", "L" or "R".
    """
    blank = state.index(0)
    r, c = divmod(blank, 3)
    def swap(i, j):
        lst = list(state)
        lst[i], lst[j] = lst[j], lst[i]
        return tuple(lst)
    if r > 0:
        yield ("U", swap(blank, blank - 3))
    if r < 2:
        yield ("D", swap(blank, blank + 3))
    if c > 0:
        yield ("L", swap(blank, blank - 1))
    if c < 2:
        yield ("R", swap(blank, blank + 1))

def is_goal(state):
    return state == GOAL

def reconstruct_path(parents, goal):
    """The board sequence from start to goal, given child -> parent links.

    TODO 2: follow the chain from `goal` back to the start (the board that
    is absent from `parents`), collecting as you go, then reverse.
    """
    path = [goal]
    while path[-1] in parents:
        path.append(parents[path[-1]])
    return list(reversed(path))

# --------------------------------------------------------------------------
# The one frontier interface all three searches share (given)
# --------------------------------------------------------------------------

class Frontier:
    """A priority frontier: push(item, priority), pop() -> item.

    Ties break FIFO (the second tuple element is an insertion counter),
    so every run of this project is deterministic and reproducible.
    """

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

# --------------------------------------------------------------------------
# The searches (TODO 3)
# --------------------------------------------------------------------------

def search(start, heuristic=lambda state: 0):
    """Best-first graph search with f = g + h; returns (path, expansions).

    heuristic defaults to zero, which makes this uniform-cost search —
    pass `misplaced` or `manhattan` to turn it into A*.
    TODO 3: pop states in f-order; count every pop; stop when a popped
    state passes the goal test; relax successors that improve on their
    best-known g. If the frontier empties, return (None, expansions).
    """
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

# --------------------------------------------------------------------------
# The two admissible heuristics (TODOs 4-5)
# --------------------------------------------------------------------------

def misplaced(state):
    """Tiles sitting outside their goal square (the blank never counts)."""
    return sum(1 for i, t in enumerate(state) if t != 0 and t != GOAL[i])

def manhattan(state):
    """Sum over tiles of grid distance to the tile's goal square."""
    total = 0
    for i, t in enumerate(state):
        if t == 0:
            continue
        gi = GOAL.index(t)
        total += abs(i // 3 - gi // 3) + abs(i % 3 - gi % 3)
    return total

# --------------------------------------------------------------------------
# The yardstick (TODO 6)
# --------------------------------------------------------------------------

def effective_branching_factor(expansions, depth):
    """b* solving  expansions = 1 + b + b^2 + ... + b^depth.

    TODO 6: bisect on b in [1, 3] until the geometric series matches
    `expansions` to high precision; return the midpoint.
    """
    lo, hi = 1.0, 3.0
    for _ in range(60):
        mid = (lo + hi) / 2
        series = sum(mid ** i for i in range(depth + 1))
        if series < expansions:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2

# --------------------------------------------------------------------------
# The benchmark driver (given — it adapts to whatever is implemented)
# --------------------------------------------------------------------------

def cell(value, width, fmt=","):
    return ("--" if value is None else format(value, fmt)).rjust(width)

def main():
    # Stage gate: is the state space alive yet?
    goal_succ = list(successors(GOAL))
    if not goal_succ:
        print("successors() is still the stub (TODO 1).")
        print("From GOAL the blank sits bottom-right: only U and L are legal,")
        print("so the real implementation yields exactly 2 successors.")
        return

    algorithms = [
        ("ucs", lambda state: 0),
        ("misplaced", misplaced),
        ("manhattan", manhattan),
    ]

    print(f"the 8-puzzle laboratory — {len(STARTS)} benchmark starts")
    header = f"{'#':>2} {'start':<22} {'d':>3}"
    for name, _ in algorithms:
        header += f" {name + '_exp':>12} {name + '_ms':>8}"
    print(header)

    complete = True
    per_start = []      # ([depth of each search], [(exp, ms), ...]) per start
    for i, start in enumerate(STARTS, 1):
        row = f"{i:>2} {str(start):<22} "
        results = []
        for _, h in algorithms:
            t0 = perf_counter()
            path, expansions = search(start, h)
            ms = (perf_counter() - t0) * 1000.0
            results.append((path, expansions, ms))
        if any(path is None for path, _, _ in results):
            complete = False
            row += cell(None, 3)
            for path, expansions, ms in results:
                row += cell(expansions if path is not None else None, 12)
                row += cell(ms if path is not None else None, 8, fmt=".0f")
        else:
            depths = [len(path) - 1 for path, _, _ in results]
            row += f"{depths[0]:>3}"
            per_start.append((depths, [(e, ms) for _, e, ms in results]))
            for _, expansions, ms in results:
                row += f" {expansions:>12,} {ms:>8.0f}"
        print(row)

    if not complete:
        print()
        print("search() is still stubbed (TODO 3) or a start went unsolved.")
        print("Fill in TODO 3, rerun, and this table will fill in.")
        return

    # Optimality: uniform-cost search is Dijkstra on this graph, so its
    # length is provably optimal; if both A* runs agree, they are too.
    ok_lengths = all(len(set(depths)) == 1 for depths, _ in per_start)
    print()
    print("checks:")
    print(f"  all three searches agree on solution length : "
          f"{'PASS' if ok_lengths else 'FAIL'}")

    # Dominance: manhattan <= misplaced < uniform-cost, on every start.
    dominant = True
    for depths, cells in per_start:
        (eu, _), (em, _), (eh, _) = cells
        if not (eh <= em < eu):
            dominant = False
            print(f"  dominance violated at depth {depths[0]}: "
                  f"ucs={eu} misplaced={em} manhattan={eh}")
    print(f"  manhattan <= misplaced < ucs expansions     : "
          f"{'PASS' if dominant else 'FAIL'}")

    # Effective branching factor, per algorithm, averaged over the starts.
    probe_depths, probe_cells = per_start[0]
    if effective_branching_factor(probe_cells[0][0], probe_depths[0]) is None:
        print("  effective_branching_factor still stubbed (TODO 6) — no b* yet.")
        return
    means = []
    for j in range(3):
        bs = [effective_branching_factor(cells[j][0], depths[0])
              for depths, cells in per_start]
        means.append(sum(bs) / len(bs))
    print(f"  mean effective branching factor             : "
          f"ucs={means[0]:.2f} misplaced={means[1]:.2f} manhattan={means[2]:.2f}")
    print()
    print("Now write the analysis (step 8): what does the b* gap say about")
    print("heuristic strength, and why does the gap widen with depth?")

if __name__ == "__main__":
    main()
