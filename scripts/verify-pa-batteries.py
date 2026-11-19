#!/usr/bin/env python3
"""Verify existing Part A battery items + measure real outputs for new items."""
import subprocess, textwrap, sys

def run(name, code):
    p = f"/tmp/pa_{name}.py"
    open(p, "w").write(code)
    r = subprocess.run([sys.executable, p], capture_output=True, text=True, timeout=120)
    print(f"===== {name} (exit {r.returncode}) =====")
    print(r.stdout, end="")
    if r.stderr:
        print("STDERR:", r.stderr[:500])
    print("=" * 50)
    return r.stdout

# --- a-b1 starter with the typo FIXED (parent] -> parent[m])
run("b1_fixed", '''from collections import deque

G = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": [], "E": []}
start, goal = "A", "E"
parent = {start: None}
q = deque([start])
while q:
    n = q.popleft()
    if n == goal:
        break
    for m in G[n]:
        if m not in parent:
            parent[m] = n
            q.append(m)
path = []
while n is not None:
    path.append(n)
    n = parent[n]
print("path:", " -> ".join(reversed(path)))''')

# --- a-i1 solution (as written in batteries.ts)
run("i1_sol", '''from heapq import heappush, heappop

G = {"S": [("A", 2), ("B", 5)], "A": [("C", 4), ("D", 7)], "B": [("D", 2)],
     "C": [("G", 3)], "D": [("G", 1)], "G": []}
H = {"S": 6, "A": 4, "B": 3, "C": 3, "D": 1, "G": 0}

def a_star(start, goal):
    pq, best = [(H[start], 0, start)], {start: 0}
    while pq:
        f, c, n = heappop(pq)
        if n == goal:
            return c
        for m, w in G[n]:
            c2 = c + w
            if c2 < best.get(m, 99):
                best[m] = c2
                heappush(pq, (c2 + H[m], c2, m))

print("cost:", a_star("S", "G"))''')

# --- a-a1 solution (as written)
run("a1_sol", '''N, d = 52, 5
lo, hi = 1.0, 3.0
for _ in range(80):
    b = (lo + hi) / 2
    total = sum(b**i for i in range(d + 1))
    if total < N + 1:
        lo = b
    else:
        hi = b
b = (lo + hi) / 2
print(f"b* ~ {b:.3f}")
# check: the series sums back to N+1 = 53 generated nodes
print("check:", round(sum(b**i for i in range(d + 1)), 1))''')

# --- project starter (STARTS fixed to [] so it runs as given)
run("proj_starter", '''from heapq import heappush, heappop

GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)   # 0 is the blank

def successors(board):
    # TODO: yield every board reachable by sliding the blank
    ...

def goal_test(board):
    return board == GOAL

def solve(start, engine):
    # TODO: engines = ("ucs", h=0), ("astar-misplaced", misplaced), ("astar-manhattan", manhattan)
    # Return (moves, nodes_expanded)
    ...

def misplaced(board): ...
def manhattan(board): ...

if __name__ == "__main__":
    STARTS = []  # TODO: ten fixed start states (mix of depths 4..20)
    print(f"benchmark harness: {len(STARTS)} starts, 3 engines")
    for s in STARTS:
        for engine in ("ucs", "misplaced", "manhattan"):
            moves, expanded = solve(s, engine)
            print(engine, len(moves), expanded)''')

# --- NEW a-b2: UCS on a small graph (write-code; starter has TODO, solution runs)
run("b2_sol", '''import heapq

G = {"S": [("A", 1), ("B", 4)], "A": [("B", 2), ("C", 5)],
     "B": [("C", 1)], "C": [("G", 3)], "G": []}

def ucs(start, goal):
    pq, best, parent = [(0, start)], {start: 0}, {start: None}
    while pq:
        cost, n = heapq.heappop(pq)
        if n == goal:
            path = []
            while n is not None:
                path.append(n); n = parent[n]
            return cost, path[::-1]
        if cost > best.get(n, 99):
            continue
        for m, w in G[n]:
            c2 = cost + w
            if c2 < best.get(m, 99):
                best[m] = c2; parent[m] = n
                heapq.heappush(pq, (c2, m))

cost, path = ucs("S", "G")
print(f"cost: {cost} via {' -> '.join(path)}")''')

# --- NEW a-b3: IDS pass arithmetic (predict-output; starter is the runnable program)
run("b3_prog", '''b, d = 3, 2        # branching 3, solution at depth 2 (worst case)

def nodes_to(limit):
    total, level = 0, 1
    for _ in range(limit + 1):
        total += level
        level *= b
    return total

for lim in range(d + 1):
    print(f"pass {lim}: {nodes_to(lim)}")
print(f"IDS total: {sum(nodes_to(l) for l in range(d + 1))}  (BFS alone: {nodes_to(d)})")''')

# --- NEW a-i3: A* expansion order (write-code; solution runs)
run("i3_sol", '''from heapq import heappush, heappop

G = {"S": [("A", 2), ("B", 5)], "A": [("C", 4), ("D", 7)], "B": [("D", 2)],
     "C": [("G", 3)], "D": [("G", 1)], "G": []}
H = {"S": 6, "A": 4, "B": 3, "C": 3, "D": 1, "G": 0}

pq, best = [(H["S"], 0, "S")], {"S": 0}
expanded = []
while pq:
    f, g, n = heappop(pq)
    if g > best.get(n, 99):
        continue                      # stale entry
    expanded.append((n, f))
    if n == "G":
        break
    for m, w in G[n]:
        g2 = g + w
        if g2 < best.get(m, 99):
            best[m] = g2
            heappush(pq, (g2 + H[m], g2, m))

for n, f in expanded:
    print(f"expand {n} f={f}")
print(f"goal G: cost {best['G']}")''')

# --- NEW a-a2: first-choice hill climbing on 8-queens (write-code; solution runs)
run("a2_sol", '''import random

def attacks(board):
    n = len(board)
    h = 0
    for c1 in range(n):
        for c2 in range(c1 + 1, n):
            if board[c1] == board[c2] or abs(board[c1] - board[c2]) == c2 - c1:
                h += 1
    return h

def first_choice(board, rng, max_steps=10_000):
    current = list(board)
    h = attacks(current)
    evaluations = 0
    for _ in range(max_steps):
        if h == 0:
            return current, 0, evaluations
        improved = None
        for _ in range(56):            # try up to 56 random neighbors
            col = rng.randrange(8)
            row = rng.randrange(8)
            if row == current[col]:
                continue
            cand = list(current)
            cand[col] = row
            evaluations += 1
            hc = attacks(cand)
            if hc < h:
                improved = (cand, hc)
                break
        if improved is None:
            return current, h, evaluations
        current, h = improved
    return current, h, evaluations

rng = random.Random(7)
starts = [tuple(rng.randrange(8) for _ in range(8)) for _ in range(100)]
solved = stuck = evals = 0
for s in starts:
    _, h, e = first_choice(s, rng)
    evals += e
    if h == 0:
        solved += 1
    else:
        stuck += 1
print("first-choice hill climbing, 100 seeded starts")
print(f"solved (h = 0): {solved}")
print(f"stuck  (h > 0): {stuck}")
print(f"neighbor evaluations: {evals}")''')
