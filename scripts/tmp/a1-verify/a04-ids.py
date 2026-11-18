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


def dls(graph, start, goal, limit):
    """Depth-first to a fixed depth limit; counts its expansions."""
    expansions = 0
    stack = [(start, [start])]
    while stack:
        city, path = stack.pop()
        expansions += 1
        if city == goal:
            return path, expansions
        if len(path) - 1 < limit:               # city's depth < limit: may branch
            for nxt, cost in graph[city]:
                if nxt not in path:
                    stack.append((nxt, path + [nxt]))
    return None, expansions


def ids(graph, start, goal, max_depth=20):
    total = 0
    for limit in range(max_depth + 1):
        path, n = dls(graph, start, goal, limit)
        total += n
        print(f"limit {limit}: expansions = {n}" + ("" if path is None else ", goal found"))
        if path is not None:
            return path, total
    return None, total


path, total = ids(ROMANIA, "Arad", "Bucharest")
print("total expansions:", total)
cost = sum(dict(ROMANIA[a])[b] for a, b in zip(path, path[1:]))
print("path:", " -> ".join(path))
print("cost:", cost, "- fewest roads, not fewest km (optimum is 418)")

# The b = 10, d = 5 arithmetic: BFS vs IDS in a uniform tree
b, d = 10, 5
bfs_nodes = sum(b ** k for k in range(d + 1))          # every node down to depth d
ids_nodes = sum((d - k + 1) * b ** k for k in range(1, d + 1))  # re-runs included
print()
print(f"b = {b}, d = {d}   (uniform tree, solution at depth {d})")
print(f"BFS: {bfs_nodes:,} nodes generated down to depth {d}")
print(f"IDS: {ids_nodes:,} nodes generated across all {d + 1} rounds")
print(f"IDS overhead: {ids_nodes / bfs_nodes:.2f}x for O(bd) memory instead of O(b^d)")
