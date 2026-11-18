# b-a2 solution
from functools import lru_cache

tree_calls = 0

def solve_tree(a, b, c, mover):
    global tree_calls
    tree_calls += 1
    if a == b == c == 0:
        return -1 if mover == "max" else 1
    heaps = [a, b, c]
    values = []
    for i in range(3):
        for take in range(1, heaps[i] + 1):
            nxt = list(heaps)
            nxt[i] -= take
            values.append(solve_tree(nxt[0], nxt[1], nxt[2],
                                      "min" if mover == "max" else "max"))
    return max(values) if mover == "max" else min(values)

memo_calls = 0

@lru_cache(maxsize=None)
def solve_memo(a, b, c, mover):
    global memo_calls
    memo_calls += 1
    if a == b == c == 0:
        return -1 if mover == "max" else 1
    heaps = [a, b, c]
    values = []
    for i in range(3):
        for take in range(1, heaps[i] + 1):
            nxt = list(heaps)
            nxt[i] -= take
            values.append(solve_memo(nxt[0], nxt[1], nxt[2],
                                     "min" if mover == "max" else "max"))
    return max(values) if mover == "max" else min(values)

v1 = solve_tree(3, 3, 3, "max")
v2 = solve_memo(3, 3, 3, "max")
print(f"plain recursion: value {v1:+d}, node visits {tree_calls:,}")
print(f"memoized:         value {v2:+d}, node visits {memo_calls:,}")
print(f"same game value, {tree_calls / memo_calls:.0f}x fewer visits")
