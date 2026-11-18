# Project workbench: build + verify the 9-puzzle Sudoku ladder.
import random

FULL_TARGETS = {"easy": 40, "medium": 32, "hard": 26}

def units():
    us = []
    for r in range(9):
        us.append([(r, c) for c in range(9)])
    for c in range(9):
        us.append([(r, c) for r in range(9)])
    for br in (0, 3, 6):
        for bc in (0, 3, 6):
            us.append([(br + i, bc + j) for i in range(3) for j in range(3)])
    return us

UNITS = units()
CELL_UNITS = {}
for ui, u in enumerate(UNITS):
    for cell in u:
        CELL_UNITS.setdefault(cell, []).append(ui)
UNIT_CELLS = [set(u) for u in UNITS]

def parse(s):
    g = [[0] * 9 for _ in range(9)]
    for i, ch in enumerate(s):
        if ch.isdigit() and ch != "0":
            g[i // 9][i % 9] = int(ch)
    return g

def to_string(g):
    return "".join(str(g[r][c]) for r in range(9) for c in range(9))

def count_solutions(grid, limit=2, count_trials=False):
    """Plain static-order backtracking: row-major cells, values 1..9.
    Returns (solutions_found_up_to_limit, trials)."""
    dom = [[0] * 10 for _ in range(81)]  # bitmask of available digits per cell
    # unit masks: digit -> used
    row_m = [0] * 9
    col_m = [0] * 9
    box_m = [0] * 9
    trials = 0
    for r in range(9):
        for c in range(9):
            v = grid[r][c]
            if v:
                b = 1 << v
                bi = (r // 3) * 3 + c // 3
                if row_m[r] & b or col_m[c] & b or box_m[bi] & b:
                    return 0, 0
                row_m[r] |= b
                col_m[c] |= b
                box_m[bi] |= b

    g = [row[:] for row in grid]

    def bt(cell):
        nonlocal trials
        if cell == 81:
            return 1
        r, c = divmod(cell, 9)
        if g[r][c]:
            return bt(cell + 1)
        bi = (r // 3) * 3 + c // 3
        total = 0
        for v in range(1, 10):
            trials += 1
            b = 1 << v
            if not (row_m[r] & b or col_m[c] & b or box_m[bi] & b):
                g[r][c] = v
                row_m[r] |= b
                col_m[c] |= b
                box_m[bi] |= b
                n = bt(cell + 1)
                g[r][c] = 0
                row_m[r] ^= b
                col_m[c] ^= b
                box_m[bi] ^= b
                total += n
                if total >= limit:
                    return total
        return total

    return bt(0), trials

def make_full_grid(rng):
    g = [[0] * 9 for _ in range(9)]
    row_m = [0] * 9
    col_m = [0] * 9
    box_m = [0] * 9

    def bt(cell):
        if cell == 81:
            return True
        r, c = divmod(cell, 9)
        bi = (r // 3) * 3 + c // 3
        digits = list(range(1, 10))
        rng.shuffle(digits)
        for v in digits:
            b = 1 << v
            if not (row_m[r] & b or col_m[c] & b or box_m[bi] & b):
                g[r][c] = v
                row_m[r] |= b
                col_m[c] |= b
                box_m[bi] |= b
                if bt(cell + 1):
                    return True
                g[r][c] = 0
                row_m[r] ^= b
                col_m[c] ^= b
                box_m[bi] ^= b
        return False

    assert bt(0)
    return g

def dig_holes(full, rng, target_givens):
    """Remove cells (deterministic given rng) keeping the solution unique."""
    g = [row[:] for row in full]
    solution = to_string(full)
    positions = list(range(81))
    rng.shuffle(positions)
    givens = 81
    for p in positions:
        if givens <= target_givens:
            break
        r, c = divmod(p, 9)
        saved = g[r][c]
        g[r][c] = 0
        s = to_string(g)
        n, _ = count_solutions(parse(s), limit=2)
        if n == 1:
            givens -= 1
        else:
            g[r][c] = saved
    return g

rng = random.Random(20240917)
ladder = []
for tier, target in [("easy", 40), ("medium", 32), ("hard", 26)]:
    for k in range(3):
        full = make_full_grid(rng)
        g = dig_holes(full, rng, target)
        s = to_string(g)
        n, trials = count_solutions(parse(s), limit=2)
        ladder.append((tier, s, n, trials))

for i, (tier, s, n, trials) in enumerate(ladder):
    givens = sum(1 for ch in s if ch != "0")
    print(f"{i}. {tier:6s} givens={givens:2d} unique={'yes' if n == 1 else 'NO'} "
          f"plain-solver trials={trials}")
    for r in range(9):
        print("   ", s[r * 9:(r + 1) * 9].replace("0", "."))
