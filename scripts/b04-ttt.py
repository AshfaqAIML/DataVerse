"""Tic-tac-toe endgame solver — the b-03 board, minimaxed with a counter."""

LINES = [
    ((0, 0), (0, 1), (0, 2)), ((1, 0), (1, 1), (1, 2)), ((2, 0), (2, 1), (2, 2)),
    ((0, 0), (1, 0), (2, 0)), ((0, 1), (1, 1), (2, 1)), ((0, 2), (1, 2), (2, 2)),
    ((0, 0), (1, 1), (2, 2)), ((0, 2), (1, 1), (2, 0)),
]

calls = 0


def winner(board):
    for a, b, c in LINES:
        if board[a[0]][a[1]] != "." and board[a[0]][a[1]] == board[b[0]][b[1]] == board[c[0]][c[1]]:
            return board[a[0]][a[1]]
    return None


def utility(board):
    """+1 X wins, -1 O wins, 0 draw, None if the game is not over."""
    w = winner(board)
    if w == "X":
        return 1
    if w == "O":
        return -1
    if all("." not in row for row in board):
        return 0
    return None


def minimax_board(board, x_to_move):
    """Value of the position for X; mutates and restores the board."""
    global calls
    calls += 1
    u = utility(board)
    if u is not None:
        return u
    scores = []
    for r in range(3):
        for c in range(3):
            if board[r][c] == ".":
                board[r][c] = "X" if x_to_move else "O"
                scores.append(minimax_board(board, not x_to_move))
                board[r][c] = "."
    return max(scores) if x_to_move else min(scores)


BOARD = [["X", ".", "X"], [".", "O", "O"], ["O", ".", "X"]]

value = minimax_board(BOARD, True)
print("value for X:", value, "(" + str(calls) + " nodes)")

results = []
for r in range(3):
    for c in range(3):
        if BOARD[r][c] == ".":
            BOARD[r][c] = "X"
            results.append(((r, c), minimax_board(BOARD, False)))
            BOARD[r][c] = "."
for (r, c), v in results:
    print("move (" + str(r) + ", " + str(c) + ") -> value", v)
best_rc, best_v = max(results, key=lambda t: t[1])
print("best move: (" + str(best_rc[0]) + ", " + str(best_rc[1]) + ")")
print("total nodes:", calls)
