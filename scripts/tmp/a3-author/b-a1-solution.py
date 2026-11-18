from heapq import heappush, heappop

# The Romania road map from lesson a-01, both directions.
PAIRS = [
    ("Arad", "Zerind", 75), ("Arad", "Sibiu", 140), ("Arad", "Timisoara", 118),
    ("Zerind", "Oradea", 71), ("Oradea", "Sibiu", 151),
    ("Timisoara", "Lugoj", 111), ("Lugoj", "Mehadia", 70),
    ("Mehadia", "Drobeta", 75), ("Drobeta", "Craiova", 120),
    ("Craiova", "Rimnicu Vilcea", 146), ("Rimnicu Vilcea", "Sibiu", 80),
    ("Sibiu", "Fagaras", 99), ("Fagaras", "Bucharest", 211),
    ("Rimnicu Vilcea", "Pitesti", 97), ("Pitesti", "Bucharest", 101),
    ("Bucharest", "Giurgiu", 90),
]
ROADS = {}
for a, b, w in PAIRS:
    ROADS.setdefault(a, []).append((b, w))
    ROADS.setdefault(b, []).append((a, w))

# Canonical straight-line distances to Bucharest (AIMA).
H = {"Arad": 366, "Zerind": 374, "Oradea": 380, "Sibiu": 253,
     "Timisoara": 329, "Lugoj": 244, "Mehadia": 241, "Drobeta": 242,
     "Craiova": 160, "Rimnicu Vilcea": 193, "Fagaras": 176, "Pitesti": 100,
     "Bucharest": 0, "Giurgiu": 77}

def search(start, goal, use_g, use_h):
    """Priority = g (UCS), h (greedy), or g + h (A*). Graph search,
    FIFO tie-break. Returns (expansions, path, cost)."""
    counter = 0
    frontier = [(0, 0, start)]
    g = {start: 0}
    parent = {start: None}
    order = []
    while frontier:
        _, _, node = heappop(frontier)
        if node in order:
            continue
        order.append(node)
        if node == goal:
            path = [node]
            while parent[path[-1]] is not None:
                path.append(parent[path[-1]])
            return order, list(reversed(path)), g[goal]
        for nxt, w in ROADS[node]:
            ng = g[node] + w
            if nxt not in g or ng < g[nxt]:
                g[nxt] = ng
                parent[nxt] = node
                counter += 1
                priority = (ng if use_g else 0) + (H[nxt] if use_h else 0)
                heappush(frontier, (priority, counter, nxt))
    return order, None, None

for name, use_g, use_h in (("uniform-cost", True, False),
                           ("greedy", False, True),
                           ("A*", True, True)):
    order, path, cost = search("Arad", "Bucharest", use_g, use_h)
    print(f"{name:13s} expansions={len(order):2d}  cost={cost:3d}  "
          f"path: {' -> '.join(path)}")
