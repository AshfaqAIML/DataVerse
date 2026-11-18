"""b-06 measurement: minimax vs alpha-beta under random vs heuristic ordering.

Same tic-tac-toe position (5 empties, X to move); three solvers, one counter
convention (every call counts, terminals included). Seeds fixed.
"""
import random

LINES = [
    ((0, 0), (0, 1), (0, 2)), ((1, 0), (1, 1), (1, 2)), ((2, 0), (2, 1), (2, 2)),
    ((0, 0), (1, 0), (2, 0)), ((0, 1), (1, 1), (2, 1)), ((0, 2), (1, 2), (2, 2)),
    ((0, 0), (1, 1), (2, 2)), ((0, 2), (1, 1), (2, 0)),
]
# heuristic preference: centre, corners, edges (classic tic-tac-toe wisdom)
PREF = {(1, 1): 0, (0, 0): 1, (0, 2): 2, (2, 0): 3, (2, 2): 4,
        (0, 1): 5, (1, 0): 6, (1, 2): 7, (2, 1): 8}

visits = 0


def fresh():
    return [["X", ".", "."], ["O", "X", "."], [".", ".", "O"]]


def winner(board):
    for a, b, c in LINES:
        if board[a[0]][a[1]] != "." and board[a[0]][a[1]] == board[b[0]][b[1]] == board[c[0]][c[1]]:
            return board[a[0]][a[1]]
    return None


def utility(board):
    w = winner(board)
    if w == "X":
        return 1
    if w == "O":
        return -1
    if all("." not in row for row in board):
        return 0
    return None


def empties(board, order):
    cells = [(r, c) for r in range(3) for c in range(3) if board[r][c] == "."]
    if order == "static":
        cells.sort(key=lambda rc: PREF[rc])
    elif order == "random":
        random.shuffle(cells)
    return cells


def minimax(board, x_to_move, order):
    global visits
    visits += 1
    u = utility(board)
    if u is not None:
        return u
    scores = []
    for r, c in empties(board, order):
        board[r][c] = "X" if x_to_move else "O"
        scores.append(minimax(board, not x_to_move, order))
        board[r][c] = "."
    return max(scores) if x_to_move else min(scores)


def alphabeta(board, x_to_move, alpha, beta, order):
    global visits
    visits += 1
    u = utility(board)
    if u is not None:
        return u
    if x_to_move:
        value = -2
        for r, c in empties(board, order):
            board[r][c] = "X"
            value = max(value, alphabeta(board, False, alpha, beta, order))
            board[r][c] = "."
            alpha = max(alpha, value)
            if alpha >= beta:
                break
        return value
    value = 2
    for r, c in empties(board, order):
        board[r][c] = "O"
        value = min(value, alphabeta(board, True, alpha, beta, order))
        board[r][c] = "."
        beta = min(beta, value)
        if alpha >= beta:
            break
    return value


print("position: X to move, 5 empties")
print()

visits = 0
v = minimax(fresh(), True, "static")
mm_visits = visits
print("plain minimax        : value %+.0f  visits %d" % (v, mm_visits))

random.seed(11)
visits = 0
v = alphabeta(fresh(), True, -2, 2, "random")
print("alpha-beta random    : value %+.0f  visits %d  (seed 11)" % (v, visits))

visits = 0
v = alphabeta(fresh(), True, -2, 2, "static")
ab_visits = visits
print("alpha-beta heuristic : value %+.0f  visits %d  (centre > corners > edges)" % (v, ab_visits))

plies = 5
print()
print("effective branching factor over %d plies:" % plies)
print("  minimax   : %.2f" % mm_visits ** (1.0 / plies))
print("  heuristic : %.2f" % ab_visits ** (1.0 / plies))

print()
print("random ordering, seeds 11..15:")
counts = []
for seed in range(11, 16):
    random.seed(seed)
    visits = 0
    alphabeta(fresh(), True, -2, 2, "random")
    counts.append(visits)
    print("  seed %d: visits %d" % (seed, visits))
print("mean visits:", sum(counts) / len(counts))
