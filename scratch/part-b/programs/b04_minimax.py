"""Minimax, run for real: a toy tree, then all of tic-tac-toe."""

# ------------------------------------------------------------------ toy tree
# The canonical two-ply tree from Lesson b-02, as data:
# an internal node is (kind, [children]); a leaf is an int.
TOY = ("max", [
    ("min", [3, 12, 8]),
    ("min", [2, 4, 6]),
    ("min", [14, 5, 2]),
])

def minimax(node, counter):
    """Backed-up value of `node`; counter[0] counts calls = nodes visited."""
    counter[0] += 1
    if isinstance(node, int):                 # terminal: the utility itself
        return node
    kind, children = node
    values = [minimax(child, counter) for child in children]
    return max(values) if kind == "max" else min(values)

count = [0]
value = minimax(TOY, count)
print(f"toy tree:    value {value}, nodes visited {count[0]}")

# ------------------------------------------------------------- tic-tac-toe
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]

def winner(b):
    for i, j, k in LINES:
        if b[i] == b[j] == b[k] != ".":
            return b[i]
    return None

def value_x(b, counter):
    """Value for the player to move, X's convention: +1 X wins, 0 draw, -1 O wins.

    X moves when the counts are equal, so the board alone says whose turn it is.
    """
    counter[0] += 1
    w = winner(b)
    if w == "X":
        return 1
    if w == "O":
        return -1
    if "." not in b:
        return 0
    if b.count("X") == b.count("O"):          # X to move: take the max
        return max(value_x(b[:i] + "X" + b[i+1:], counter)
                   for i in range(9) if b[i] == ".")
    return min(value_x(b[:i] + "O" + b[i+1:], counter)             # O: the min
               for i in range(9) if b[i] == ".")

# The whole game from the empty board.
count = [0]
v = value_x("." * 9, count)
print(f"empty board: value {v:+d}, nodes visited {count[0]:,}")

# The endgame you traced by hand in Lesson b-03 (X to move, one winning move).
def best_move(b):
    """X's best move and its value, with the node count for the whole search."""
    counter = [1]          # count the root call, as the toy-tree run did
    scored = {}
    for i in range(9):
        if b[i] == ".":
            scored[i] = value_x(b[:i] + "X" + b[i+1:], counter)
    i = max(scored, key=scored.get)
    return i, scored, counter[0]

board = "XO.O.XXO."
i, scored, nodes = best_move(board)
print(f"endgame {board}: best move cell {i} (value {scored[i]:+d}), "
      f"nodes visited {nodes}")
print("  move values:", {f"cell {m}": f"{v:+d}" for m, v in sorted(scored.items())})
