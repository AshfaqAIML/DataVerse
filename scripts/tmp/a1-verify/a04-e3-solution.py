from collections import deque

GOAL = "RRL"          # a leaf of the complete binary tree of depth 3


def children(node, depth):
    if depth == 3:                       # leaves sit at depth 3
        return []
    return [node + "L", node + "R"]


def dls(node, goal, limit):
    """Depth-limited DFS from `node`; returns (expansions, path-or-None)."""
    def rec(node, depth):
        nonlocal expansions
        expansions += 1
        if node == goal:
            return [node]
        if depth == limit:
            return None
        for child in children(node, depth):
            found = rec(child, depth + 1)
            if found is not None:
                return [node] + found
        return None
    expansions = 0
    result = rec(node, 0)
    return expansions, result


def ids(start, goal, max_depth=10):
    total = 0
    for limit in range(max_depth + 1):
        n, path = dls(start, goal, limit)
        total += n
        print(f"limit {limit}: expansions = {n}" + ("" if path is None else ", goal found"))
        if path is not None:
            return total, path
    return total, None


def bfs_count(goal):
    """Level-order expansions until the goal is popped (for comparison)."""
    queue, count = deque([("", 0)]), 0
    while queue:
        node, depth = queue.popleft()
        count += 1
        if node == goal:
            return count
        queue.extend((c, depth + 1) for c in children(node, depth))
    return None


total, path = ids("", GOAL)
print("total expansions:", total)
print("BFS, for comparison:", bfs_count(GOAL), "expansions")
print("path:", " -> ".join(p if p else "root" for p in path))
