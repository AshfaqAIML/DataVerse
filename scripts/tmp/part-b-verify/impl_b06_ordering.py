"""Minimax vs alpha-beta on tic-tac-toe: the same tree, three orders."""
import random

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]

def outcome(board):
    for i, j, k in LINES:
        if board[i] != "." and board[i] == board[j] == board[k]:
            return board[i]
    return "D" if "." not in board else None

rng = random.Random(7)               # fixed seed: reproducible run

def ordered_moves(board, order):
    empties = [i for i, c in enumerate(board) if c == "."]
    if order == "center first":
        # the classic hand-written tic-tac-toe heuristic: center,
        # then corners, then edges -- static and cheap, no lookahead
        rank = [4, 0, 2, 6, 8, 1, 3, 5, 7]
        return sorted(empties, key=rank.index)
    if order == "random":
        rng.shuffle(empties)
    return empties

nodes = 0

def minimax(board, to_move):
    global nodes
    nodes += 1
    result = outcome(board)
    if result == "X":
        return +1
    if result == "O":
        return -1
    if result == "D":
        return 0
    replies = [minimax(board[:i] + to_move + board[i + 1:],
                       "O" if to_move == "X" else "X")
               for i in ordered_moves(board, "as generated")]
    return max(replies) if to_move == "X" else min(replies)

def alphabeta(board, to_move, alpha, beta, order):
    # utilities live in {-1, 0, +1}, so alpha = -2 and beta = +2
    # already behave like -infinity and +infinity
    global nodes
    nodes += 1
    result = outcome(board)
    if result == "X":
        return +1
    if result == "O":
        return -1
    if result == "D":
        return 0
    if to_move == "X":
        value = -2
        for i in ordered_moves(board, order):
            value = max(value, alphabeta(board[:i] + to_move + board[i + 1:],
                                         "O", alpha, beta, order))
            alpha = max(alpha, value)
            if value >= beta:
                break                # cut: MIN will never allow this line
        return value
    value = +2
    for i in ordered_moves(board, order):
        value = min(value, alphabeta(board[:i] + to_move + board[i + 1:],
                                     "X", alpha, beta, order))
        beta = min(beta, value)
        if value <= alpha:
            break                    # cut: MAX already has better in hand
    return value

def run(name, search):
    global nodes
    nodes = 0
    value = search()
    print(f"{name:<26} value {value:+d}   node visits {nodes:>7,}")
    return nodes

print("tic-tac-toe from the empty board, X to move\n")
plain = run("plain minimax", lambda: minimax(".........", "X"))
random_order = run("alpha-beta, random order",
                   lambda: alphabeta(".........", "X", -2, 2, "random"))
center = run("alpha-beta, center first",
             lambda: alphabeta(".........", "X", -2, 2, "center first"))
print(f"\npruning dividend: random order {plain / random_order:.1f}x fewer nodes, "
      f"center first {plain / center:.1f}x fewer")
