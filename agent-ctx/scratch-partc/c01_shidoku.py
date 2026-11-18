# c-01 verification: count 4x4 Sudoku solution grids (expect the known 288).
def solve_count():
    """Enumerate all 4x4 Sudoku grids (rows, cols, 2x2 boxes all-different)."""
    count = 0
    grid = [[0] * 4 for _ in range(4)]

    def box_of(r, c):
        return (r // 2) * 2 + (c // 2)

    def ok(r, c, v):
        for i in range(4):
            if grid[r][i] == v or grid[i][c] == v:
                return False
        br, bc = 2 * (r // 2), 2 * (c // 2)
        for i in (br, br + 1):
            for j in (bc, bc + 1):
                if grid[i][j] == v:
                    return False
        return True

    def bt(cell):
        nonlocal count
        if cell == 16:
            count += 1
            return
        r, c = divmod(cell, 4)
        for v in range(1, 5):
            if ok(r, c, v):
                grid[r][c] = v
                bt(cell + 1)
                grid[r][c] = 0

    bt(0)
    return count

print("4x4 Sudoku solution grids:", solve_count())
