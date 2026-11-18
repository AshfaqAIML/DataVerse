def conflicts(state):
    """Attacking pairs among queens placed one per column.
    Two queens attack each other if they share a row or a diagonal."""
    pairs = 0
    for i in range(len(state)):
        for j in range(i + 1, len(state)):
            if state[i] == state[j] or abs(state[i] - state[j]) == abs(i - j):
                pairs += 1
    return pairs

# --- tests (leave unchanged) ---
print(conflicts((0, 0, 0, 0)))                 # every queen shares a row
print(conflicts((2, 0, 3, 1)))                 # the solved 4-queens state
print(conflicts((0, 1, 2, 3, 4, 5, 6, 7)))     # one long diagonal
print(conflicts((5, 2, 6, 0, 1, 1, 5, 0)))     # our seed-7 first start
