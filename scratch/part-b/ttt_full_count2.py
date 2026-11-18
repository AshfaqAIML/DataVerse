"""Full minimax from the empty board: count ALL terminal nodes (games)."""
from ttt_core import winner, moves

nodes = 0
games = 0

def minimax(b, player):
    global nodes, games
    nodes += 1
    w = winner(b)
    if w == "X":
        games += 1
        return +1
    if w == "O":
        games += 1
        return -1
    if "." not in b:
        games += 1
        return 0
    if player == "X":
        return max(minimax(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    else:
        return min(minimax(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

v = minimax(".........", "X")
print(f"value of the empty board (X to move): {v:+d}")
print(f"minimax calls (nodes visited, root included): {nodes}")
print(f"terminal games (any ending): {games}")
x_wins_when = None
