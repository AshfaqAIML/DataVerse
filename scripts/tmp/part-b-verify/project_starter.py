"""The Alpha-Beta Engine -- Part B mini-project starter.

Game: three-heap nim. A position is (a, b, c) -- the heap sizes -- plus
the player to move. A move removes one or more objects from a single
heap. Normal play: whoever takes the last object wins, so the player
facing (0, 0, 0) cannot move and has lost.

Your job: fill in the four TODOs. The starter runs as-is -- engines you
have not implemented yet show up as "--" in the benchmark table.
"""

import random

# ------------------------------------------------------------- the game

TERMINAL = (0, 0, 0)

def moves(position):
    """Every legal move from (a, b, c), as (heap_index, take) pairs."""
    return [(i, take)
            for i, heap in enumerate(position)
            for take in range(1, heap + 1)]

def apply_move(position, move):
    i, take = move
    nxt = list(position)
    nxt[i] -= take
    return tuple(nxt)

def utility(mover):
    """Terminal utility for MAX: the stuck player has just lost."""
    return -1 if mover == "max" else +1

# ------------------------------------------- 24 benchmark positions

BENCHMARK = [
    (1, 1, 1), (2, 1, 0), (2, 2, 0), (3, 1, 0), (2, 2, 2),
    (3, 2, 1), (3, 3, 0), (4, 1, 0), (3, 2, 2), (4, 2, 1),
    (4, 3, 1), (3, 3, 3), (4, 4, 0), (5, 2, 1), (4, 3, 2),
    (5, 3, 1), (4, 4, 2), (5, 4, 2), (5, 4, 3), (5, 5, 3),
    (6, 4, 3), (7, 5, 4), (7, 6, 5), (7, 7, 5),
]

# ------------------------------------------------------------ the engines

NODES = 0        # bump at every node visit, in all three engines

def engine_minimax(position, mover):
    """TODO 1: plain recursive minimax with node counting.
    Return (value, best_move) -- best_move is None at terminal nodes."""
    return None, None

def engine_alphabeta_random(position, mover, alpha=-2, beta=2):
    """TODO 2: alpha-beta with randomized move ordering.
    Use order_random() and return (value, best_move)."""
    return None, None

def engine_alphabeta_ordered(position, mover, alpha=-2, beta=2):
    """TODO 3: alpha-beta with your hand-designed ordering heuristic.
    Use order_heuristic() and return (value, best_move)."""
    return None, None

# ------------------------------------------------------------ the orderings

random_ = random.Random(42)      # fixed seed: reproducible benchmarks

def order_random(ms):
    ms = list(ms)
    random_.shuffle(ms)
    return ms

def order_heuristic(ms, position):
    """TODO 4: your ordering. Example idea: biggest reductions first.
    Must be cheap (no search) and deterministic."""
    return list(ms)

# ------------------------------------------------------------- benchmark

def run_benchmarks():
    engines = [
        ("minimax", engine_minimax),
        ("ab-random", engine_alphabeta_random),
        ("ab-ordered", engine_alphabeta_ordered),
    ]
    print(f"{'position':<12}" + "".join(f"{name:>12}" for name, _ in engines))
    for pos in BENCHMARK:
        row = f"{str(pos):<12}"
        for _, engine in engines:
            global NODES
            NODES = 0
            value, _best = engine(pos, "max")
            row += f"{NODES:>12,}" if value is not None else f"{'--':>12}"
        print(row)

if __name__ == "__main__":
    run_benchmarks()
