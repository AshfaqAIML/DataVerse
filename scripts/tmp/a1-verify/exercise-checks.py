"""Offline verification for exercise claims (not shown in lessons)."""
import heapq

# --- a-06 exercise graph: greedy lured onto the expensive road ---
G = {"S": [("A", 1), ("B", 2)], "A": [("G", 50)], "B": [("G", 3)]}
H = {"S": 3, "A": 1, "B": 2, "G": 0}

def greedy(graph, start, goal, h):
    counter = 0
    frontier = [(h[start], counter, start)]
    parent = {start: None}
    closed = set()
    order = []
    while frontier:
        _, _, city = heapq.heappop(frontier)
        if city in closed:
            continue
        closed.add(city)
        order.append(city)
        if city == goal:
            break
        for nxt, c in graph[city]:
            if nxt not in parent:
                parent[nxt] = city
                counter += 1
                heapq.heappush(frontier, (h[nxt], counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node); node = parent[node]
    return order, path[::-1]

def astar(graph, start, goal, h):
    counter = 0
    g, parent = {start: 0}, {start: None}
    frontier = [(h[start], counter, start)]
    closed = set()
    order = []
    while frontier:
        f, _, city = heapq.heappop(frontier)
        if city in closed:
            continue
        closed.add(city)
        order.append((city, f))
        if city == goal:
            break
        for nxt, c in graph[city]:
            ng = g[city] + c
            if nxt not in g or ng < g[nxt]:
                g[nxt] = ng
                parent[nxt] = city
                counter += 1
                heapq.heappush(frontier, (ng + h[nxt], counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node); node = parent[node]
    return order, path[::-1], g[goal]

order, gp = greedy(G, "S", "G", H)
print("greedy expansion:", order, "path:", "->".join(gp),
      "cost:", sum(dict(G[a])[b] for a, b in zip(gp, gp[1:])))
order, ap, ac = astar(G, "S", "G", H)
print("A* expansion:    ", [f"{c}({f})" for c, f in order], "path:", "->".join(ap), "cost:", ac)

# --- a-08 exercise: which edge violates consistency? ---
print()
E = [("A", "B", 1), ("B", "C", 1), ("A", "C", 4)]
h = {"A": 3, "B": 1, "C": 0}
for a, b, c in E:
    print(f"edge {a}->{b} (c={c}): h({a})={h[a]} vs c+h({b})={c + h[b]}"
          f"  {'OK' if h[a] <= c + h[b] else 'VIOLATED'}")
print("admissible? h(A)=3 <= h*(A)=5? (A->B->C costs 2!) ->", 3 <= 2)

# --- a-04 exercise: b=2, d=10 arithmetic ---
b, d = 2, 10
bfs = sum(b**k for k in range(d + 1))
ids = sum((d - k + 1) * b**k for k in range(1, d + 1))
print()
print(f"b=2 d=10: BFS={bfs}  IDS={ids}  ratio={ids/bfs:.2f}")

# --- a-02 quiz q3: b=3, d=4 node count ---
print("b=3 d=4 total nodes:", sum(3**k for k in range(5)))

# --- a-06: verify greedy arithmetic 140+99+211 and optimal 140+80+97+101
print("greedy path cost:", 140 + 99 + 211, " optimal:", 140 + 80 + 97 + 101)
