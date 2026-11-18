from collections import deque

GRAPH = {
    "A": ["B", "C"],
    "B": ["A", "D"],
    "C": ["A", "E", "H"],
    "D": ["B", "F"],
    "E": ["C", "F", "G"],
    "F": ["D", "E", "G"],
    "G": ["E", "F"],
    "H": ["C"],
}

def bfs_shortest_path(graph, start, goal):
    """A fewest-edges path from start to goal, or None."""
    if start == goal:
        return [start]
    parent = {start: None}
    frontier = deque([start])
    while frontier:
        node = frontier.popleft()
        for nxt in graph[node]:
            if nxt not in parent:
                parent[nxt] = node
                if nxt == goal:
                    path = [goal]
                    while parent[path[-1]] is not None:
                        path.append(parent[path[-1]])
                    return list(reversed(path))
                frontier.append(nxt)
    return None

path = bfs_shortest_path(GRAPH, "A", "G")
print(" -> ".join(path))
print("edges:", len(path) - 1)
