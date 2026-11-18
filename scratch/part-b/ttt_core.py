"""Shared tic-tac-toe engine for Part B verification runs."""
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]

def winner(b):
    for (i,j,k) in LINES:
        if b[i] == b[j] == b[k] and b[i] != ".":
            return b[i]
    return None

def moves(b):
    return [i for i,c in enumerate(b) if c == "."]

def terminal(b):
    return winner(b) is not None or "." not in b

def pretty(b):
    return "\n".join(" ".join(b[3*r:3*r+3]) for r in range(3))
