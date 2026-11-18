"""Toy-tree minimax with a node counter — the b-02 tree, machine-traced."""


def leaf(v):
    return {"kind": "leaf", "value": v}


def max_node(*children):
    return {"kind": "max", "children": list(children)}


def min_node(*children):
    return {"kind": "min", "children": list(children)}


TREE = max_node(
    min_node(leaf(3), leaf(12), leaf(8)),
    min_node(leaf(2), leaf(4), leaf(6)),
    min_node(leaf(14), leaf(5), leaf(2)),
)

calls = 0


def minimax(node):
    """Minimax value of node; counts every call, leaves included."""
    global calls
    calls += 1
    if node["kind"] == "leaf":
        return node["value"]
    values = [minimax(child) for child in node["children"]]
    return max(values) if node["kind"] == "max" else min(values)


def minimax_with_children(node):
    """Value of node plus each child's value, in one traversal."""
    global calls
    calls += 1
    if node["kind"] == "leaf":
        return node["value"], []
    child_values = [minimax_with_children(c)[0] for c in node["children"]]
    value = max(child_values) if node["kind"] == "max" else min(child_values)
    return value, child_values


value, child_values = minimax_with_children(TREE)
best = child_values.index(value)
print("child values:", child_values)
print("root value:", value)
print("best move: a" + str(best + 1))
print("nodes visited:", calls)
