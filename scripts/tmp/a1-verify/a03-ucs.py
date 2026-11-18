import heapq

ROMANIA = {
    "Arad":       [("Zerind", 75), ("Sibiu", 140), ("Timișoara", 118)],
    "Zerind":     [("Arad", 75), ("Oradea", 71)],
    "Oradea":     [("Zerind", 71), ("Sibiu", 151)],
    "Timișoara":  [("Arad", 118), ("Lugoj", 111)],
    "Lugoj":      [("Timișoara", 111), ("Mehadia", 70)],
    "Mehadia":    [("Lugoj", 70), ("Drobeta", 75)],
    "Drobeta":    [("Mehadia", 75), ("Craiova", 120)],
    "Craiova":    [("Drobeta", 120), ("R. Vâlcea", 146), ("Pitești", 138)],
    "R. Vâlcea":  [("Sibiu", 80), ("Craiova", 146), ("Pitești", 97)],
    "Sibiu":      [("Arad", 140), ("Oradea", 151), ("Făgăraș", 99), ("R. Vâlcea", 80)],
    "Făgăraș":    [("Sibiu", 99), ("Bucharest", 211)],
    "Pitești":    [("R. Vâlcea", 97), ("Craiova", 138), ("Bucharest", 101)],
    "Bucharest":  [("Făgăraș", 211), ("Pitești", 101), ("Giurgiu", 90)],
    "Giurgiu":    [("Bucharest", 90)],
}


def uniform_cost_search(graph, start, goal):
    """Expand the frontier node with the lowest path cost g so far."""
    counter = 0                            # FIFO tie-break between equal g
    frontier = [(0, counter, start)]       # (g, order, city)
    parent = {start: None}
    best_g = {start: 0}
    expanded = set()
    order = []
    while frontier:
        g, _, city = heapq.heappop(frontier)
        if city in expanded:               # stale heap entry - a worse path
            continue
        expanded.add(city)
        order.append((city, g))
        if city == goal:
            break
        for nxt, cost in graph[city]:
            ng = g + cost
            if nxt not in best_g or ng < best_g[nxt]:
                best_g[nxt] = ng           # "decrease-key": push a better entry
                parent[nxt] = city
                counter += 1
                heapq.heappush(frontier, (ng, counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node)
        node = parent[node]
    return order, path[::-1], best_g[goal]


order, path, cost = uniform_cost_search(ROMANIA, "Arad", "Bucharest")
for i, (city, g) in enumerate(order, 1):
    print(f"{i:2}. {city:<12} g={g}")
print("path:", " -> ".join(path))
print("cost:", cost)
