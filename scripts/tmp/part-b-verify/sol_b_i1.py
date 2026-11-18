# b-i1 solution
GROUPS = [("a", [8, 9, 10]), ("b", [5, 12, 9]), ("c", [7, 6, 11])]

leaves = 0
cuts = 0

def alphabeta_min(values, alpha):
    """A MIN node with a given alpha: cut when the running min <= alpha."""
    global leaves, cuts
    best = float("inf")
    for v in values:
        leaves += 1
        best = min(best, v)
        if best <= alpha:                 # deep cutoff
            cuts += 1
            return best                   # remaining replies pruned
    return best

best_move, alpha = None, -float("inf")
for move, values in GROUPS:
    value = alphabeta_min(values, alpha)
    if value > alpha:
        alpha, best_move = value, move

print(f"value: {alpha}")
print(f"best move: {best_move}")
print(f"leaves visited: {leaves}")
print(f"cuts: {cuts}")
