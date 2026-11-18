# Cross-check v2: fast independent solver (peer lists), static + MRV.
DIGIT_PUZZLES = [line.split()[1] for line in open("puzzle_strings.txt")]
PUZZLES = [s.replace("0", ".") for s in DIGIT_PUZZLES]

def parse(s):
    g = [[0] * 9 for _ in range(9)]
    for i, ch in enumerate(s):
        g[i // 9][i % 9] = int(ch) if ch.isdigit() else 0
    return g

# peer lists, computed independently
PEERS = {}
for r in range(9):
    for c in range(9):
        s = set()
        for cc in range(9):
            s.add((r, cc))
        for rr in range(9):
            s.add((rr, c))
        br, bc = 3 * (r // 3), 3 * (c // 3)
        for i in range(br, br + 3):
            for j in range(bc, bc + 3):
                s.add((i, j))
        s.discard((r, c))
        PEERS[(r, c)] = sorted(s)

def solve(grid, mrv):
    assignment = {(r, c): grid[r][c] for r in range(9) for c in range(9)
                  if grid[r][c]}
    for cell, v in list(assignment.items()):
        for p in PEERS[cell]:
            if assignment.get(p) == v:
                return None  # conflicting givens

    def legal(cell, v):
        return all(assignment.get(p) != v for p in PEERS[cell])

    def bt():
        if len(assignment) == 81:
            return True
        unassigned = [cell for cell in PEERS if cell not in assignment]
        if mrv:
            cell = min(unassigned, key=lambda cl: (sum(1 for v in range(1, 10) if legal(cl, v)), cl))
        else:
            cell = min(unassigned)
        for v in range(1, 10):
            if legal(cell, v):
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
    units = ([[(r, c) for c in range(9)] for r in range(9)]
             + [[(r, c) for r in range(9)] for c in range(9)]
             + [[(br + i, bc + j) for i in range(3) for j in range(3)]
                for br in (0, 3, 6) for bc in (0, 3, 6)])
    for u in units:
        if sorted(sol[r][c] for r, c in u) != list(range(1, 10)):
            return False, "a unit is not 1..9"
    return True, "ok"

for i, p in enumerate(PUZZLES):
    assert len(p) == 81, (i, len(p))
    s1 = solve(parse(p), mrv=False)
    s2 = solve(parse(p), mrv=True)
    ok, why = valid_solution(s1, p)
    print(f"puzzle {i}: static==MRV: {s1 == s2}, valid: {ok} ({why})")
