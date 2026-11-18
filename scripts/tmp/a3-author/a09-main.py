import random

random.seed(7)

def conflicts(state):
    """Attacking pairs of queens, one queen per column (state = row per column)."""
    pairs = 0
    for i in range(len(state)):
        for j in range(i + 1, len(state)):
            same_row = state[i] == state[j]
            same_diag = abs(state[i] - state[j]) == abs(i - j)
            if same_row or same_diag:
                pairs += 1
    return pairs

def neighbors(state):
    """All 56 states with one queen shifted to another row in its column."""
    n = len(state)
    for col in range(n):
        for row in range(n):
            if row != state[col]:
                yield state[:col] + (row,) + state[col + 1:]

def steepest_ascent(start):
    """Move to the neighbor with fewest conflicts; halt when none improves."""
    current = start
    while True:
        best, best_val = current, conflicts(current)
        for cand in neighbors(current):
            val = conflicts(cand)
            if val < best_val:
                best, best_val = cand, val
        if best == current:
            return current
        current = best

starts = []
solved = 0
for _ in range(100):
    start = tuple(random.randrange(8) for _ in range(8))
    starts.append(start)
    final = steepest_ascent(start)
    if conflicts(final) == 0:
        solved += 1

print("100 random 8-queens starts (random.seed(7))")
print("first start:", starts[0])
print(f"solved:  {solved} / 100")
print(f"stuck at a local optimum: {100 - solved} / 100 ({100 - solved}%)")
