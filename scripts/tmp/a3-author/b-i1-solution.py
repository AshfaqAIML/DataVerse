GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)   # 0 is the blank

def misplaced(state):
    """Tiles sitting outside their goal position (the blank never counts)."""
    return sum(1 for i, t in enumerate(state) if t != 0 and t != GOAL[i])

def manhattan(state):
    """Sum over tiles of grid distance to the tile's goal square."""
    total = 0
    for i, t in enumerate(state):
        if t == 0:
            continue
        gi = GOAL.index(t)
        total += abs(i // 3 - gi // 3) + abs(i % 3 - gi % 3)
    return total

BOARDS = [
    (1, 2, 3, 4, 5, 6, 7, 8, 0),
    (1, 2, 3, 4, 5, 6, 0, 7, 8),
    (7, 2, 4, 5, 0, 6, 8, 3, 1),
    (0, 7, 6, 1, 3, 4, 5, 8, 2),
]

print(f"{'board':30s}{'misplaced':>10s}{'manhattan':>11s}")
for s in BOARDS:
    print(f"{str(s):30s}{misplaced(s):>10d}{manhattan(s):>11d}")
