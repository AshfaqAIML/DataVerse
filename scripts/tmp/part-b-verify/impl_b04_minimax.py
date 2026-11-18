# --- 1. the toy tree from Lesson b-02, as nested tuples ---------------
TOY = ("max", [
    ("min", [("leaf", 3), ("leaf", 12), ("leaf", 8)]),
    ("min", [("leaf", 2), ("leaf", 4), ("leaf", 6)]),
    ("min", [("leaf", 14), ("leaf", 5), ("leaf", 2)]),
])

toy_nodes = 0

def toy_value(node):
    global toy_nodes
    toy_nodes += 1
    kind, kids = node
    if kind == "leaf":
        return kids
    values = [toy_value(k) for k in kids]
    return max(values) if kind == "max" else min(values)

print(f"toy tree: value = {toy_value(TOY)}, nodes visited = {toy_nodes}")

# --- 2. tic-tac-toe: a board is a 9-character string, row-major -------
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),      # rows
         (0, 3, 6), (1, 4, 7), (2, 5, 8),      # columns
         (0, 4, 8), (2, 4, 6)]                 # diagonals

def outcome(board):
    """'X' or 'O' if that side owns a line, 'D' if the board is full."""
    for i, j, k in LINES:
        if board[i] != "." and board[i] == board[j] == board[k]:
            return board[i]
    return "D" if "." not in board else None

ttt_nodes = 0

def minimax(board, to_move):
    global ttt_nodes
    ttt_nodes += 1
    result = outcome(board)
    if result == "X":
        return +1
    if result == "O":
        return -1
    if result == "D":
        return 0
    replies = []
    for i, cell in enumerate(board):
        if cell == ".":
            child = board[:i] + to_move + board[i + 1:]
            replies.append(minimax(child, "O" if to_move == "X" else "X"))
    return max(replies) if to_move == "X" else min(replies)

POSITION = "XOXOX...O"          # the Lesson b-03 endgame, X to move
print(f"\nendgame  {POSITION[:3]} / {POSITION[3:6]} / {POSITION[6:]}  (X to move)")
ttt_nodes = 0
print(f"position value = {minimax(POSITION, 'X'):+d} "
      f"after {ttt_nodes} node visits")
ttt_nodes = 0
for i, cell in enumerate(POSITION):
    if cell == ".":
        child = POSITION[:i] + "X" + POSITION[i + 1:]
        value = minimax(child, "O")
        print(f"  X to r{i // 3 + 1}c{i % 3 + 1}: value {value:+d}")
print(f"the three reply searches cost {ttt_nodes} node visits")

# --- 3. the whole game, from the empty board ---------------------------
ttt_nodes = 0
value = minimax(".........", "X")
print(f"\nempty board: value for X = {value:+d}, node visits = {ttt_nodes}")
