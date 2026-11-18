# c-06 program: AC-3, with a revision log.
from collections import deque

def ac3(domains, constraints):
    """domains: {var: set(values)}, modified in place.
    constraints: list of (a, b, ok) - ok(a_val, b_val) says the two values
    may coexist.  Returns False as soon as a domain is wiped out."""
    arcs = {}
    for a, b, ok in constraints:
        arcs[(a, b)] = ok                              # arc a -> b
        arcs[(b, a)] = lambda va, vb, ok=ok: ok(vb, va)  # arc b -> a
    neighbors = {v: set() for v in domains}
    for a, b, _ in constraints:
        neighbors[a].add(b)
        neighbors[b].add(a)
    queue = deque(arcs)
    while queue:
        x, y = queue.popleft()                        # take the oldest arc
        unsupported = [vx for vx in sorted(domains[x])
                       if not any(arcs[(x, y)](vx, vy) for vy in domains[y])]
        for vx in unsupported:                        # REVISE(x, y)
            domains[x].remove(vx)
            print(f"  revise {x} against {y}: drop {x}={vx}   D({x}) = {sorted(domains[x])}")
        if unsupported:
            if not domains[x]:
                print(f"  D({x}) = [] - wiped out, no solution exists")
                return False
            for z in neighbors[x] - {y}:              # the re-adding rule
                queue.append((z, x))
    return True

print("Pipeline X < Y < Z with Z pinned to slot 3:")
pipeline = {"X": {1, 2, 3}, "Y": {1, 2, 3}, "Z": {3}}
lt = lambda a, b: a < b
ok = ac3(pipeline, [("X", "Y", lt), ("Y", "Z", lt)])
print("  final:", {v: sorted(d) for v, d in pipeline.items()},
      "- consistent" if ok else "- wiped")

print()
print("The four-variable network forward checking could not crack:")
triangle = {"A": {"r"}, "B": {"r", "g", "b"}, "C": {"r", "g", "b"}, "D": {"g"}}
ne = lambda a, b: a != b
ok = ac3(triangle, [("A", "B", ne), ("A", "C", ne), ("B", "C", ne),
                    ("D", "B", ne), ("D", "C", ne)])
print("  final:", {v: sorted(d) for v, d in triangle.items()},
      "- consistent" if ok else "- wiped")
