def conflicts(state):
    """Attacking queen pairs for one-queen-per-column states."""
    n, pairs = len(state), 0
    for i in range(n):
        for j in range(i + 1, n):
            if state[i] == state[j] or abs(state[i] - state[j]) == abs(i - j):
                pairs += 1
    return pairs

print("2-0-3-1:", conflicts((2, 0, 3, 1)))   # the diagram's solution
print("0-2-3-1:", conflicts((0, 2, 3, 1)))   # one diagonal clash
print("0-0-0-0:", conflicts((0, 0, 0, 0)))   # every row shared
