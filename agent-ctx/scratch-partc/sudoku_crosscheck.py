# Cross-check the 9-puzzle ladder: static-order solution vs MRV solution,
# plus an independent validity check of the solution grids.
DIGIT_PUZZLES = [line.split()[1] for line in open("puzzle_strings.txt")]
PUZZLES = [s.replace("0", ".") for s in DIGIT_PUZZLES]

def parse(s):
    g = [[0] * 9 for _ in range(9)]
    for i, ch in enumerate(s):
        g[i // 9][i % 9] = int(ch) if ch.isdigit() else 0
    return g

def solve(grid, mrv=False):
    """Independent solver: explicit domains, MRV optional."""
    domains = {}
    for r in range(9):
        for c in range(9):
            domains[(r, c)] = ({grid[r][c]} if grid[r][c] else set(range(1, 10)))
    assignment = {}

    def consistent(cell, v):
        r, c = cell
        for (rr, cc) in assignment:
            if (rr == r or cc == c
                    or (rr // 3, cc // 3) == (r // 3, c // 3)):
                if assignment[(rr, cc)] == v:
                    return False
        return True

    def bt():
        if len(assignment) == 81:
            return True
        unassigned = [cell for cell in domains if cell not in assignment]
        if mrv:
            def key(cell):
                return (sum(1 for v in domains[cell] if consistent(cell, v)), cell)
            cell = min(unassigned, key=key)
        else:
            cell = min(unassigned)
        for v in sorted(domains[cell]):
            if consistent(cell, v):
                assignment[cell] = v
                if bt():
                    return True
                del assignment[cell]
        return False

    if not bt():
        return None
    return [[assignment[(r, c)] for c in range(9)] for r in range(9)]

def valid_solution(sol, puzzle):
    for r in range(9):
        for c in range(9):
            given = int(puzzle[r * 9 + c]) if puzzle[r * 9 + c].isdigit() else 0
            if given and sol[r][c] != given:
                return False, f"given {given} at ({r},{c}) changed"
    def units():
        us = [[(r, c) for c in range(9)] for r in range(9)]
        us += [[(r, c) for r in range(9)] for c in range(9)]
        us += [[(br + i, bc + j) for i in range(3) for j in range(3)]
               for br in (0, 3, 6) for bc in (0, 3, 6)]
        return us
    for u in units():
        if sorted(sol[r][c] for r, c in u) != list(range(1, 10)):
            return False, "a unit is not 1..9"
    return True, "ok"

for i, p in enumerate(PUZZLES):
    assert len(p) == 81, (i, len(p))
    g = parse(p)
    s1 = solve(g, mrv=False)
    s2 = solve(g, mrv=True)
    same = s1 == s2
    ok, why = valid_solution(s1, p)
    print(f"puzzle {i}: static==MRV: {same}, valid: {ok} ({why})")
