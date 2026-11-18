import heapq

# The four-node counterexample. Edge costs on the arrows, h values beside
# the nodes: h is admissible (never above the true cost-to-go) but
# inconsistent on the B -> A edge: h(B) = 4 > c(B, A) + h(A) = 1 + 1.
GRAPH = {
    "S": [("A", 3), ("B", 1)],
    "A": [("G", 3)],
    "B": [("A", 1)],
    "G": [],
}
H = {"S": 4, "A": 1, "B": 4, "G": 0}


def astar(start, goal, reopen):
    counter = 0
    g, parent = {start: 0}, {start: None}
    frontier = [(H[start], counter, start)]
    closed = set()
    order = []
    while frontier:
        f, _, node = heapq.heappop(frontier)
        if node in closed:                    # stale duplicate heap entry
            continue
        closed.add(node)
        order.append((node, g[node], f))
        if node == goal:
            break
        for nxt, cost in GRAPH[node]:
            ng = g[node] + cost
            if nxt in closed and not reopen:
                continue                      # closed means closed: no reopening
            if nxt not in g or ng < g[nxt]:
                g[nxt] = ng
                parent[nxt] = node
                counter += 1
                heapq.heappush(frontier, (ng + H[nxt], counter, nxt))
                if reopen:
                    closed.discard(nxt)       # the fix: improvements re-open
    path, node = [], goal
    while node is not None:
        path.append(node)
        node = parent[node]
    return order, path[::-1], g[goal]


for label, reopen in [("plain closed list (no reopening)", False),
                      ("with reopening", True)]:
    order, path, cost = astar("S", "G", reopen)
    print(label + ":")
    for i, (node, gn, f) in enumerate(order, 1):
        print(f"  {i}. {node} (g={gn}, f={f})")
    print(f"  returns {' -> '.join(path)} with cost {cost}")
    print()
