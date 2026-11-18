# b-i2 solution
import random

# A fixed random game tree: root MAX, depth 6, branching 3, values 0..100.
rng = random.Random(11)

def build(depth):
    if depth == 0:
        return ("leaf", rng.randint(0, 100))
    kids = [build(depth - 1) for _ in range(3)]
    return ("max" if depth % 2 == 0 else "min", kids)

ROOT = build(6)     # depth 6 is even -> root is MAX

def exact(node):
    kind, kids = node
    if kind == "leaf":
        return kids
    values = [exact(k) for k in kids]
    return max(values) if kind == "max" else min(values)

def count_leaves(node):
    kind, kids = node
    if kind == "leaf":
        return 1
    return sum(count_leaves(k) for k in kids)

order_rng = random.Random(5)
leaves = 0

def alphabeta(node, alpha, beta, order):
    global leaves
    kind, kids = node
    if kind == "leaf":
        leaves += 1
        return kids
    if order == "random":
        kids = list(kids)
        order_rng.shuffle(kids)
    elif order == "best first":
        # the oracle: sort children by their TRUE value, best first
        kids = sorted(kids, key=exact, reverse=(kind == "max"))
    if kind == "max":
        value = -float("inf")
        for k in kids:
            value = max(value, alphabeta(k, alpha, beta, order))
            alpha = max(alpha, value)
            if value >= beta:
                break
        return value
    value = float("inf")
    for k in kids:
        value = min(value, alphabeta(k, alpha, beta, order))
        beta = min(beta, value)
        if value <= alpha:
            break
    return value

total = count_leaves(ROOT)
print(f"tree size: {total} leaves")
for order in ("random", "best first"):
    leaves = 0
    value = alphabeta(ROOT, -float("inf"), float("inf"), order)
    print(f"{order:<12} value {value:>3}   leaves visited {leaves:>4}"
          f"   pruned {total - leaves:>4} ({100 * (total - leaves) / total:.0f}%)")
