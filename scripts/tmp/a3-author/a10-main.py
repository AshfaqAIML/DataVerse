import random
from math import exp

# --- the same 8-queens machinery as lesson a-09 ---
def conflicts(state):
    pairs = 0
    for i in range(len(state)):
        for j in range(i + 1, len(state)):
            if state[i] == state[j] or abs(state[i] - state[j]) == abs(i - j):
                pairs += 1
    return pairs

def steepest_ascent(start):
    current = start
    while True:
        best, best_val = current, conflicts(current)
        for col in range(8):
            for row in range(8):
                if row != current[col]:
                    cand = current[:col] + (row,) + current[col + 1:]
                    val = conflicts(cand)
                    if val < best_val:
                        best, best_val = cand, val
        if best == current:
            return current
        current = best

def random_neighbor(state, rng):
    col = rng.randrange(len(state))
    row = rng.choice([r for r in range(len(state)) if r != state[col]])
    return state[:col] + (row,) + state[col + 1:]

def anneal(start, rng, T0, alpha, min_T):
    """Metropolis loop on the 8-queens landscape (energy = conflicts)."""
    current, moves = start, 0
    T = T0
    while conflicts(current) > 0 and T >= min_T:
        cand = random_neighbor(current, rng)
        dE = conflicts(cand) - conflicts(current)      # > 0 means worse
        if dE <= 0 or rng.random() < exp(-dE / T):
            current, moves = cand, moves + 1
        T *= alpha                                      # geometric cooling
    return current, moves

# --- the SAME 100 starts as lesson a-09 (random.seed(7), same order) ---
random.seed(7)
starts = [tuple(random.randrange(8) for _ in range(8)) for _ in range(100)]
hill_solved = sum(1 for s in starts if conflicts(steepest_ascent(s)) == 0)

rng = random.Random(7)
T0, ALPHA, MIN_T = 4.0, 0.999, 0.02
anneal_solved, total_moves = 0, 0
for s in starts:
    final, moves = anneal(s, rng, T0, ALPHA, MIN_T)
    if conflicts(final) == 0:
        anneal_solved += 1
    total_moves += moves

print("same 100 starts as lesson a-09 (random.seed(7))")
print("first start:", starts[0])
print(f"hill climbing  : solved {hill_solved:3d} / 100")
print(f"annealing T0={T0}, alpha={ALPHA}: solved {anneal_solved:3d} / 100")
print(f"mean accepted moves per annealing run: {total_moves / 100:.0f}")
