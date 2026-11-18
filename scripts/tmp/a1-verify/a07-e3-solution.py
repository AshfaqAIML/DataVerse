import heapq

graph = {
    "S": [("A", 1), ("B", 2)],
    "A": [("S", 1), ("C", 2)],
    "B": [("S", 2), ("C", 2)],
    "C": [("A", 2), ("B", 2), ("G", 2)],
    "G": [("C", 2)],
}
h = {"S": 4, "A": 4, "B": 2, "C": 2, "G": 0}


def astar(graph, start, goal, h):
    counter = 0
    best_g, parent = {start: 0}, {start: None}
    frontier = [(h[start], counter, start)]
    closed = set()
    order = []
    while frontier:
        f, _, node = heapq.heappop(frontier)
        if node in closed:
            continue
        g = best_g[node]
        closed.add(node)
        order.append((node, f))
        if node == goal:
            break
        for nxt, cost in graph[node]:
            ng = g + cost
            if nxt not in best_g or ng < best_g[nxt]:
                best_g[nxt] = ng
                parent[nxt] = node
                counter += 1
                heapq.heappush(frontier, (ng + h[nxt], counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node)
        node = parent[node]
    return order, path[::-1], best_g[goal]


order, path, cost = astar(graph, "S", "G", h)
for node, f in order:
    print(f"{node} {f}")
print("path:", " -> ".join(path))
print("cost:", cost)
