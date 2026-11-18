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

SLD = {
    "Arad": 366, "Bucharest": 0, "Craiova": 160, "Drobeta": 242,
    "Făgăraș": 176, "Giurgiu": 77, "Lugoj": 244, "Mehadia": 241,
    "Oradea": 380, "Pitești": 100, "R. Vâlcea": 193, "Sibiu": 253,
    "Timișoara": 329, "Zerind": 374,
}


def astar(graph, start, goal, h):
    """Uniform-cost search with the heuristic folded into the priority."""
    counter = 0
    best_g, parent = {start: 0}, {start: None}
    frontier = [(h[start], counter, start)]    # priority = f = g + h
    closed = set()
    order = []
    while frontier:
        f, _, city = heapq.heappop(frontier)
        if city in closed:                      # stale entry from lazy insertion
            continue
        g = best_g[city]
        closed.add(city)
        order.append((city, f))
        if city == goal:                        # late goal test: pop, not generate
            break
        for nxt, cost in graph[city]:
            ng = g + cost
            if nxt not in best_g or ng < best_g[nxt]:
                best_g[nxt] = ng
                parent[nxt] = city
                counter += 1
                heapq.heappush(frontier, (ng + h[nxt], counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node)
        node = parent[node]
    return order, path[::-1], best_g[goal]


order, path, cost = astar(ROMANIA, "Arad", "Bucharest", SLD)
for i, (city, f) in enumerate(order, 1):
    print(f"{i}. {city:<12} f={f}")
print("path:", " -> ".join(path))
print("cost:", cost)
