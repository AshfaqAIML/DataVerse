"""Verify the a-08 e2 exercise graph: admissible, inconsistent on one edge."""
E = [("S", "A", 1), ("S", "B", 2), ("B", "A", 1), ("A", "G", 4), ("B", "G", 5)]
h = {"S": 4, "A": 3, "B": 5, "G": 0}

# h* by brute force over simple paths
import itertools
def all_paths(graph, s):
    paths = []
    def rec(node, path, cost):
        if path and path[-1] == "G":
            paths.append((path, cost))
            return
        for a, b, c in graph:
            if a == node and (not path or b not in path):
                rec(b, path + [b], cost + c)
    rec(s, [s], 0)
    return paths

for node in ["S", "A", "B", "G"]:
    ps = all_paths(E, node)
    best = min((c for p, c in ps), default=0)
    print(f"h*({node}) = {best},  h({node}) = {h[node]},  admissible: {h[node] <= best}")

print()
for a, b, c in E:
    ok = h[a] <= c + h[b]
    print(f"edge {a}->{b} (c={c}): h({a})={h[a]} vs c + h({b}) = {c + h[b]}"
          + ("   OK" if ok else "   VIOLATED"))
