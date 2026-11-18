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

# straight-line distance to Bucharest, km (from the map's geometry)
SLD = {
    "Arad": 366, "Bucharest": 0, "Craiova": 160, "Drobeta": 242,
    "Făgăraș": 176, "Giurgiu": 77, "Lugoj": 244, "Mehadia": 241,
    "Oradea": 380, "Pitești": 100, "R. Vâlcea": 193, "Sibiu": 253,
    "Timișoara": 329, "Zerind": 374,
}


def greedy_best_first(graph, start, goal, h):
    """Expand the frontier node whose h (estimated cost-to-go) is lowest."""
    counter = 0
    frontier = [(h[start], counter, start)]     # priority is h, NOT g + h
    parent = {start: None}
    closed = set()
    order = []
    while frontier:
        _, _, city = heapq.heappop(frontier)
        if city in closed:
            continue
        closed.add(city)
        order.append((city, h[city]))
        if city == goal:
            break
        for nxt, cost in graph[city]:
            if nxt not in parent:               # first sighting wins
                parent[nxt] = city
                counter += 1
                heapq.heappush(frontier, (h[nxt], counter, nxt))
    path, node = [], goal
    while node is not None:
        path.append(node)
        node = parent[node]
    return order, path[::-1]


order, path = greedy_best_first(ROMANIA, "Arad", "Bucharest", SLD)
for i, (city, h) in enumerate(order, 1):
    print(f"{i}. {city:<12} h={h}")
cost = sum(dict(ROMANIA[a])[b] for a, b in zip(path, path[1:]))
print("path:", " -> ".join(path))
print("cost:", cost, "(the optimal route costs 418)")
