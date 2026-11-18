"""Full tic-tac-toe from the empty board, minimax with counters.

Prints: total nodes visited, terminal positions scored, and the proved value.
Runs in a few seconds (pure Python, no memoization).
"""

LINES = [
    ((0, 0), (0, 1), (0, 2)), ((1, 0), (1, 1), (1, 2)), ((2, 0), (2, 1), (2, 2)),
    ((0, 0), (1, 0), (2, 0)), ((0, 1), (1, 1), (2, 1)), ((0, 2), (1, 2), (2, 2)),
    ((0, 0), (1, 1), (2, 2)), ((0, 2), (1, 1), (2, 0)),
]

nodes = 0
terminals = 0


def winner(board):
    for a, b, c in LINES:
        if board[a[0]][a[1]] != "." and board[a[0]][a[1]] == board[b[0]][b[1]] == board[c[0]][c[1]]:
            return board[a[0]][a[1]]
    return None


def minimax_board(board, x_to_move):
    global nodes, terminals
    nodes += 1
    w = winner(board)
    full = all("." not in row for row in board)
    if w is not None or full:
        terminals += 1
        return 1 if w == "X" else (-1 if w == "O" else 0)
    scores = []
    for r in range(3):
        for c in range(3):
            if board[r][c] == ".":
                board[r][c] = "X" if x_to_move else "O"
                scores.append(minimax_board(board, not x_to_move))
                board[r][c] = "."
    return max(scores) if x_to_move else min(scores)


board = [["."] * 3 for _ in range(3)]
value = minimax_board(board, True)
print("value of the empty board:", value)
print("nodes visited:", nodes)
print("terminal positions scored:", terminals)
