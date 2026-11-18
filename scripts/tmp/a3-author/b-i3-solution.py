import random

def conflicts(state):
    pairs = 0
    for i in range(8):
        for j in range(i + 1, 8):
            if state[i] == state[j] or abs(state[i] - state[j]) == abs(i - j):
                pairs += 1
    return pairs

def first_choice(start, rng):
    """Propose successors in random order; take the FIRST improvement."""
    current = start
    moves = 0
    while True:
        proposals = [(col, row) for col in range(8) for row in range(8)
                     if row != current[col]]
        rng.shuffle(proposals)
        for col, row in proposals:
            cand = current[:col] + (row,) + current[col + 1:]
            if conflicts(cand) < conflicts(current):
                current = cand
                moves += 1
                break
        else:
            return current, moves          # nothing proposed improves: halt

def steepest(start):
    current = start
    while True:
        best, best_val = current, conflicts(current)
        for col in range(8):
            for row in range(8):
                if row != current[col]:
                    cand = current[:col] + (row,) + current[col + 1:]
                    if conflicts(cand) < best_val:
                        best, best_val = cand, conflicts(cand)
        if best == current:
            return current
        current = best

rng = random.Random(7)
start = (5, 2, 6, 0, 1, 1, 5, 0)
final, moves = first_choice(start, rng)
print("start:   ", start, "conflicts", conflicts(start))
print("first-choice final:", final, "conflicts", conflicts(final),
      "moves", moves)
print("steepest-ascent final:", steepest(start), "conflicts",
      conflicts(steepest(start)))
