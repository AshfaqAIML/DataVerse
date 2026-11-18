import random

def conflicts(state):
    pairs = 0
    for i in range(8):
        for j in range(i + 1, 8):
            if state[i] == state[j] or abs(state[i] - state[j]) == abs(i - j):
                pairs += 1
    return pairs

def successors(state):
    for col in range(8):
        for row in range(8):
            if row != state[col]:
                yield state[:col] + (row,) + state[col + 1:]

def beam_search(k, rng, max_steps=25):
    """Local beam search: k random states; each step keep the best k
    of ALL k x 56 successors. Returns (solved, steps, final conflicts)."""
    beam = [tuple(rng.randrange(8) for _ in range(8)) for _ in range(k)]
    for step in range(max_steps):
        if any(conflicts(s) == 0 for s in beam):
            return True, step, min(map(conflicts, beam))
        pool = [t for s in beam for t in successors(s)]
        pool.sort(key=lambda s: (conflicts(s), s))   # deterministic order
        beam = pool[:k]
    return any(conflicts(s) == 0 for s in beam), max_steps, min(map(conflicts, beam))

for k in (1, 4):
    rng = random.Random(7)
    solved = 0
    total_conf = 0
    for _ in range(20):
        ok, steps, conf = beam_search(k, rng)
        solved += ok
        total_conf += conf
    print(f"beam k={k}: solved {solved}/20, "
          f"mean final conflicts {total_conf / 20:.1f}")
