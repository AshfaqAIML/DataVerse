"""Verify the canonical alpha-beta trace (AIMA-style 2-ply, b=3 tree).

Tree: root MAX; MIN nodes B, C, D with leaf values:
  B: 3, 12, 8   C: 2, 4, 6   D: 14, 5, 2
Left-to-right order. Print every event.
"""
INF = float("inf")

def ab_trace(leaves_per_min):
    """leaves_per_min: list of leaf-value lists (one per MIN child of the root)."""
    events = []
    visited = 0
    cuts = 0

    def max_value(children, alpha, beta):
        nonlocal visited, cuts
        visited += 1
        v = -INF
        for idx, min_leaves in enumerate(children):
            val = min_value(min_leaves, alpha, beta, idx)
            if val > v: v = val
            if v > alpha: alpha = v
            if v >= beta:
                cuts += 1
                events.append(f"MAX cut after child {idx} (v={v} >= beta={beta})")
                return v
        return v

    def min_value(leaves, alpha, beta, tag):
        nonlocal visited, cuts
        visited += 1
        v = INF
        for j, leaf in enumerate(leaves):
            visited += 1
            v = min(v, leaf)
            if v <= alpha:
                cuts += 1
                events.append(f"MIN node {tag}: leaf {j} (value {leaf}) -> v={v} <= alpha={alpha}: CUT ({len(leaves)-j-1} leaves pruned)")
                return v
        return v

    root = max_value(leaves_per_min, -INF, INF)
    return root, visited, cuts, events

tree = [[3, 12, 8], [2, 4, 6], [14, 5, 2]]
val, visited, cuts, events = ab_trace(tree)
print("canonical order (B, C, D) x (left-to-right leaves):")
for e in events: print(" ", e)
print(f"root value: {val}, node visits (min/max nodes + leaves): {visited}, cuts: {cuts}")
print(f"leaves examined: {visited - 4}")

print()
tree2 = [[3, 8, 12], [2, 5, 14], [2, 4, 6]]   # perfect ordering: best root child first, min leaf first
val2, visited2, cuts2, events2 = ab_trace(tree2)
print("perfect ordering (B[3,8,12], D[2,5,14], C[2,4,6]):")
for e in events2: print(" ", e)
print(f"root value: {val2}, node visits: {visited2}, cuts: {cuts2}")
print(f"leaves examined: {visited2 - 4}")
