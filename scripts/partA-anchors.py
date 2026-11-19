"""Part A anchor pre-computations — pin exact numbers for dispatch prompts."""
import random
from heapq import heappush, heappop
from collections import deque

# ---- The canonical Romania map (from a-07's verified program) ----
ROMANIA = {
    "Arad": [("Zerind", 75), ("Sibiu", 140), ("Timisoara", 118)],
    "Zerind": [("Oradea", 71), ("Arad", 75)],
    "Oradea": [("Sibiu", 151), ("Zerind", 71)],
    "Sibiu": [("Fagaras", 99), ("R.Vilcea", 80), ("Arad", 140), ("Oradea", 151)],
    "Timisoara": [("Lugoj", 111), ("Arad", 118)],
    "Lugoj": [("Mehadia", 70), ("Timisoara", 111)],
    "Mehadia": [("Drobeta", 75), ("Lugoj", 70)],
    "Drobeta": [("Craiova", 120), ("Mehadia", 75)],
    "Craiova": [("R.Vilcea", 146), ("Drobeta", 120), ("Pitesti", 138)],
    "R.Vilcea": [("Sibiu", 80), ("Craiova", 146), ("Pitesti", 97)],
    "Fagaras": [("Bucharest", 211), ("Sibiu", 99)],
    "Pitesti": [("R.Vilcea", 97), ("Craiova", 138), ("Bucharest", 101)],
    "Bucharest": [("Fagaras", 211), ("Pitesti", 101), ("Giurgiu", 90)],
    "Giurgiu": [("Bucharest", 90)],
}
SLD = {"Arad": 366, "Zerind": 374, "Oradea": 380, "Sibiu": 253, "Timisoara": 329,
       "Lugoj": 244, "Mehadia": 241, "Drobeta": 242, "Craiova": 160, "R.Vilcea": 193,
       "Fagaras": 176, "Pitesti": 100, "Bucharest": 0, "Giurgiu": 77}

# ---- 1. UCS: expansion order + count + path ----
def ucs(start, goal):
    pq, best, came = [(0, start)], {start: 0}, {start: None}
    expanded = []
    while pq:
        g, n = heappop(pq)
        if n in expanded:  # not needed with best_g guard, but mirror lazy-deletion
            continue
        expanded.append(n)
        if n == goal:
            path = []
            while n: path.append(n); n = came[n]
            return expanded, g, list(reversed(path[:-1])) + [goal]
        for m, w in ROMANIA[n]:
            g2 = g + w
            if g2 < best.get(m, float("inf")):
                best[m] = g2; came[m] = n
                heappush(pq, (g2, m))
    return expanded, None, None

exp, cost, path = ucs("Arad", "Bucharest")
print("UCS expansion order (%d):" % len(exp), " -> ".join(exp))
print("UCS cost:", cost, "| path:", " -> ".join(path))
print("UCS cities with g < 418 (excl. Bucharest):", sum(1 for c in exp if c != "Bucharest"))

# ---- 2. BFS: levels (unit costs) for the searchTree ----
def bfs(start, goal):
    parent, q = {start: None}, deque([start])
    order, levels = [], {start: 0}
    while q:
        n = q.popleft()
        order.append((n, levels[n]))
        if n == goal: break
        for m, _ in ROMANIA[n]:
            if m not in parent:
                parent[m] = n; levels[m] = levels[n] + 1
                q.append(m)
    return order
order = bfs("Arad", "Bucharest")
print("\nBFS (unit costs) expansion order:", " -> ".join(f"{n}({d})" for n, d in order))
print("BFS path:", end=" ")
# reconstruct
parent = {"Arad": None}
q = deque(["Arad"])
while q:
    n = q.popleft()
    if n == "Bucharest": break
    for m, _ in ROMANIA[n]:
        if m not in parent: parent[m] = n; q.append(m)
p, n = [], "Bucharest"
while n: p.append(n); n = parent[n]
print(" -> ".join(reversed(p)))

# ---- 3. Greedy best-first ----
def greedy(start, goal):
    pq, seen, expanded = [(SLD[start], start)], {start}, []
    came = {start: None}
    while pq:
        _, n = heappop(pq)
        expanded.append(n)
        if n == goal: break
        for m, _ in ROMANIA[n]:
            if m not in seen:
                seen.add(m); came[m] = n
                heappush(pq, (SLD[m], m))
    p, n = [], goal
    while n: p.append(n); n = came[n]
    return expanded, list(reversed(p))
gexp, gpath = greedy("Arad", "Bucharest")
print("\nGreedy expansion order:", " -> ".join(gexp))
print("Greedy path:", " -> ".join(gpath), "| cost:",
      sum(w for a, b in zip(gpath, gpath[1:]) for m, w in ROMANIA[a] if m == b))

# ---- 4. IDS arithmetic: b=10, d=5 ----
b, d = 10, 5
bfs_gen = sum(b**j for j in range(d + 1))          # goal test at generation
bfs_gen_exp = sum(b**j for j in range(d + 2))       # goal test at expansion (generates depth d+1)
ids_gen = sum((d - j + 1) * b**j for j in range(d + 1))  # regenerate shallower levels
print(f"\nb=10 d=5: BFS(gen-test)={bfs_gen:,}  BFS(exp-test)={bfs_gen_exp:,}  IDS={ids_gen:,}")
print(f"IDS overhead vs BFS(gen): {ids_gen/bfs_gen:.3f}x")

# ---- 5. ebf worked example ----
def ebf(N, d):
    lo, hi = 1.0, 10.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if sum(mid**i for i in range(d + 1)) < N + 1: lo = mid
        else: hi = mid
    return (lo + hi) / 2
for N, dd in [(52, 5), (39, 8), (100, 4)]:
    print(f"ebf(N={N}, d={dd}) = {ebf(N, dd):.3f}")

# ---- 6. 8-queens: 4-queens solution check ----
def attacks(cols):
    n = 0
    for i in range(len(cols)):
        for j in range(i + 1, len(cols)):
            if cols[i] == cols[j] or abs(cols[i] - cols[j]) == j - i: n += 1
    return n
print("\n4-queens [2,0,3,1] attacks:", attacks([2, 0, 3, 1]))

# ---- 7. 8-queens steepest-ascent, seed(7), 100 runs ----
def neighbors8(cols):
    for c in range(8):
        for r in range(8):
            if r != cols[c]:
                nxt = list(cols); nxt[c] = r
                yield tuple(nxt)
def hill_climb(start):
    cur = start
    while True:
        best, best_v = None, attacks(cur)
        for nb in neighbors8(cur):
            v = attacks(nb)
            if v < best_v: best, best_v = nb, v
        if best is None: return cur, best_v
        cur = best

random.seed(7)
starts = []
while len(starts) < 100:
    s = tuple(random.randrange(8) for _ in range(8))
    starts.append(s)
results = [hill_climb(s) for s in starts]
stuck = sum(1 for _, v in results if v > 0)
print(f"steepest-ascent seed(7) 100 runs: stuck={stuck}, solved={100-stuck}")

# ---- 8. simulated annealing on the SAME 100 starts ----
def anneal(start, T0=1.0, alpha=0.9995, steps=100000):
    cur, cur_v = start, attacks(start)
    best, best_v = cur, cur_v
    T = T0
    for _ in range(steps):
        if cur_v == 0: return cur, 0
        c = random.randrange(8)
        r = random.randrange(8)
        if r == cur[c]: continue
        nxt = list(cur); nxt[c] = r
        v = attacks(nxt := tuple(nxt))
        dE = v - cur_v
        if dE < 0 or random.random() < pow(2.718281828459045, -dE / max(T, 1e-9)):
            cur, cur_v = nxt, v
            if cur_v < best_v: best, best_v = cur, cur_v
        T *= alpha
    return best, best_v

random.seed(7)   # same seed → same start sequence? re-generate identically
starts2 = []
while len(starts2) < 100:
    s = tuple(random.randrange(8) for _ in range(8))
    starts2.append(s)
assert starts == starts2
a_results = [anneal(s) for s in starts2]
a_solved = sum(1 for _, v in a_results if v == 0)
print(f"annealing(same 100 starts): solved={a_solved}, stuck={100-a_solved}")
