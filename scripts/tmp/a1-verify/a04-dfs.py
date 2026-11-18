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


def depth_first(graph, start, goal):
    """LIFO frontier; the current PATH is the only cycle check."""
    expansions = 0
    stack = [(start, [start])]
    while stack:
        city, path = stack.pop()
        expansions += 1
        if city == goal:
            return path, expansions
        for nxt, cost in graph[city]:
            if nxt not in path:                 # avoid only the current path's cycles
                stack.append((nxt, path + [nxt]))
    return None, expansions


path, expansions = depth_first(ROMANIA, "Arad", "Bucharest")
print("expansions:", expansions)
print("path:      ", " -> ".join(path))
cost = sum(dict(ROMANIA[a])[b] for a, b in zip(path, path[1:]))
print("cost:      ", cost, "(the optimum is 418)")
