"""Reference runs for b-04 exercises + the empty-board full-game counter."""


def leaf(v):
    return {"kind": "leaf", "value": v}


def max_node(*children):
    return {"kind": "max", "children": list(children)}


def min_node(*children):
    return {"kind": "min", "children": list(children)}


calls = 0


def minimax_with_children(node):
    global calls
    calls += 1
    if node["kind"] == "leaf":
        return node["value"], []
    child_values = [minimax_with_children(c)[0] for c in node["children"]]
    value = max(child_values) if node["kind"] == "max" else min(child_values)
    return value, child_values


print("--- e1 tree: max(min(5,7,max(2,9))) ---")
calls = 0
T1 = max_node(min_node(leaf(5), leaf(7), max_node(leaf(2), leaf(9))), )
value, child_values = minimax_with_children(T1)
best = child_values.index(value)
print("child values:", child_values)
print("root value:", value)
print("best move: a" + str(best + 1))
print("nodes visited:", calls)

print("--- e2 tree: max(min(4,9), min(3,6,2)) ---")
calls = 0
T2 = max_node(min_node(leaf(4), leaf(9)), min_node(leaf(3), leaf(6), leaf(2)))
value, child_values = minimax_with_children(T2)
best = child_values.index(value)
print("root value:", value)
print("best move: a" + str(best + 1))
print("nodes visited:", calls)
