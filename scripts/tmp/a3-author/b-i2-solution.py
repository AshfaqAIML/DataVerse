from heapq import heappush, heappop

EDGES = {
    "S": [("A", 1), ("B", 4)],
    "A": [("C", 2), ("D", 5)],
    "B": [("E", 1)],
    "C": [("G", 4)],
    "D": [("G", 2)],
    "E": [("G", 3)],
}
H = {"S": 6, "A": 5, "B": 2, "C": 3, "D": 2, "E": 1, "G": 0}

def best_first(start, goal, use_g):
    """Priority = h (greedy) or g + h (A*). Graph search, FIFO tie-break.
    Returns (expansion order, path, cost)."""
    counter = 0
    frontier = [(H[start], 0, start)]
    g = {start: 0}
    parent = {start: None}
    order = []
    while frontier:
        _, _, node = heappop(frontier)
        if node in order:
            continue                      # already expanded (graph search)
        order.append(node)
        if node == goal:
            path = [node]
            while parent[path[-1]] is not None:
                path.append(parent[path[-1]])
            return order, list(reversed(path)), g[goal]
        for nxt, w in EDGES[node]:
            ng = g[node] + w
            if nxt not in g or ng < g[nxt]:
                g[nxt] = ng
                parent[nxt] = node
                counter += 1
                priority = (ng + H[nxt]) if use_g else H[nxt]
                heappush(frontier, (priority, counter, nxt))
    return order, None, None

for name, use_g in (("greedy", False), ("A*", True)):
    order, path, cost = best_first("S", "G", use_g)
    print(f"{name:6s} expansions: {' '.join(order)}")
    print(f"{name:6s} path: {' -> '.join(path)} (cost {cost})")
