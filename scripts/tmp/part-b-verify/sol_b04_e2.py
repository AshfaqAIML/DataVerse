# Same shape as the lesson's engine, on a fresh toy tree.
TREE = ("max", [
    ("min", [("leaf", 5), ("leaf", 9)]),
    ("min", [("leaf", 8), ("leaf", 2)]),
    ("min", [("leaf", 7), ("leaf", 7)]),
])

nodes = 0

def value(node):
    global nodes
    nodes += 1
    kind, kids = node
    if kind == "leaf":
        return kids
    values = [value(k) for k in kids]
    return max(values) if kind == "max" else min(values)

print(f"value: {value(TREE)}")
print(f"nodes: {nodes}")
