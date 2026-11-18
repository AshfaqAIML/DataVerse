b, d = 10, 5

def nodes_to(depth):
    """Nodes in a full tree of the given depth (root at depth 0)."""
    return sum(b ** i for i in range(depth + 1))

bfs_generated = nodes_to(d)                              # generates the goal's whole level
ids_generated = sum(nodes_to(i) for i in range(d + 1))   # every iteration, re-rooted
dfs_stack = b * d                                        # one path plus b-1 siblings per level
bfs_frontier = b ** d                                    # the whole last level in memory

print("b =", b, "d =", d)
print("BFS generates         :", bfs_generated)
print("IDS generates (total) :", ids_generated)
print("IDS overhead          :", f"{ids_generated / bfs_generated - 1:.1%}")
print("DFS stack             :", dfs_stack)
print("BFS frontier (worst)  :", bfs_frontier)
