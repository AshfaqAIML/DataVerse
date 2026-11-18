"""Full minimax from the empty board: node count, game count, value."""
from ttt_core import winner, moves, terminal

nodes = 0
games = 0

def utility(b, to_move):
    w = winner(b)
    if w == "X":
        return +1
    if w == "O":
        return -1
    return 0  # draw

def minimax(b, player):
    """Value for the player to move (X = +1, O = -1 perspective)."""
    global nodes, games
    nodes += 1
    w = winner(b)
    if w == "X": return +1
    if w == "O": return -1
    if "." not in b:
        games += 1
        return 0
    if player == "X":
        return max(minimax(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    else:
        return min(minimax(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

import time
t0 = time.time()
v = minimax(".........", "X")
print(f"value of the empty board (X to move): {v:+d}")
print(f"minimax calls (nodes visited, root included): {nodes}")
print(f"terminal games reached: {games}")
print(f"elapsed: {time.time()-t0:.2f}s")
