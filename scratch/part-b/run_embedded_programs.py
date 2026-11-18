"""Programs to embed in b-02/b-04 exercises and the b-04 tryIt — run for real."""

print("=== b-02-e3 predict-output ===")
prog_b02e3 = '''
def V(node):
    if isinstance(node, int):
        return node
    kind, kids = node
    vals = [V(k) for k in kids]
    return max(vals) if kind == "max" else min(vals)

tree = ("max", [("min", [3, 12, 8]), ("min", [2, 4, 6]), ("min", [14, 5, 2])])
print(V(tree))
'''
exec(prog_b02e3)

print()
print("=== b-04-e1 predict-output ===")
prog_b04e1 = '''
def minimax(node, counter):
    counter[0] += 1
    if isinstance(node, int):
        return node
    kind, children = node
    values = [minimax(child, counter) for child in children]
    return max(values) if kind == "max" else min(values)

TREE = ("max", [
    ("min", [4, ("max", [3, 8])]),
    ("min", [2, ("max", [5, 9])]),
])
count = [0]
print(f"value {minimax(TREE, count)}, nodes visited {count[0]}")
'''
exec(prog_b04e1)

print()
print("=== b-04-e2 write-code solution (starter + solution) ===")
prog_b04e2 = '''
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]

def winner(b):
    for i, j, k in LINES:
        if b[i] == b[j] == b[k] != ".":
            return b[i]
    return None

def value_x(b, counter):
    counter[0] += 1
    w = winner(b)
    if w == "X":
        return 1
    if w == "O":
        return -1
    if "." not in b:
        return 0
    if b.count("X") == b.count("O"):
        return max(value_x(b[:i] + "X" + b[i+1:], counter)
                   for i in range(9) if b[i] == ".")
    return min(value_x(b[:i] + "O" + b[i+1:], counter)
               for i in range(9) if b[i] == ".")

def best_move(b):
    counter = [1]                      # count the root call too
    scored = {}
    for i in range(9):
        if b[i] == ".":
            scored[i] = value_x(b[:i] + "X" + b[i+1:], counter)
    i = max(scored, key=scored.get)
    return i, scored[i]

for board in ["XXOOO.X..", "XO.O.XXO."]:
    cell, v = best_move(board)
    print(f"{board}: best move cell {cell} (value {v:+d})")
'''
exec(prog_b04e2)

print()
print("=== b-04 tryIt ===")
prog_tryit = '''
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]

def winner(b):
    for i, j, k in LINES:
        if b[i] == b[j] == b[k] != ".":
            return b[i]
    return None

def value_x(b):
    w = winner(b)
    if w == "X":
        return 1
    if w == "O":
        return -1
    if "." not in b:
        return 0
    if b.count("X") == b.count("O"):
        return max(value_x(b[:i] + "X" + b[i+1:])
                   for i in range(9) if b[i] == ".")
    return min(value_x(b[:i] + "O" + b[i+1:])
               for i in range(9) if b[i] == ".")

BOARD = "XXOOO.X.."          # X to move: O threatens the middle row

for i in range(9):
    if BOARD[i] == ".":
        print(f"X plays cell {i}: value {value_x(BOARD[:i] + 'X' + BOARD[i+1:]):+d}")
'''
exec(prog_tryit)

print()
print("=== b-03-e1 verify (X played 4, O blocked 2) ===")
b = "XO.O.XXO."
b1 = b[:4] + "X" + b[5:]
b2 = b1[:2] + "O" + b1[3:]
last = [i for i, c in enumerate(b2) if c == "."][0]
b3 = b2[:last] + "X" + b2[last+1:]
print("X plays 4:", b1, "| O blocks 2:", b2, "| X plays", last, "->", b3)
