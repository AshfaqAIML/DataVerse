import heapq

graph = {
    "S": [("A", 1), ("B", 4)],
    "A": [("S", 1), ("B", 2), ("C", 12)],
    "B": [("S", 4), ("A", 2), ("C", 1)],
    "C": [("A", 12), ("B", 1)],
}

def ucs(graph, start, goal):
    counter = 0
    frontier = [(0, counter, start)]
    best_g, parent = {start: 0}, {start: None}
    done = set()
    order = []
    while frontier:
        g, _, city = heapq.heappop(frontier)
        if city in done:
            continue
        done.add(city)
        order.append((city, g))
        if city == goal:
            break
        for nxt, cost in graph[city]:
            ng = g + cost
            if nxt not in best_g or ng < best_g[nxt]:
                best_g[nxt] = ng
                parent[nxt] = city
                counter += 1
                heapq.heappush(frontier, (ng, counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node)
        node = parent[node]
    return order, path[::-1], best_g[goal]

order, path, cost = ucs(graph, "S", "C")
for city, g in order:
    print(f"{city} {g}")
print("path:", " -> ".join(path))
print("cost:", cost)
