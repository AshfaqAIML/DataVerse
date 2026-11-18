# c-07 program: 8-queens as a CSP - static order vs MRV vs MRV + LCV.
N = 8
COLUMNS = list(range(1, N + 1))          # variables Q1..Q8, one per column
ROWS = list(range(1, N + 1))              # values: the row the queen sits in

def attacks(c1, r1, c2, r2):
    return r1 == r2 or abs(c1 - c2) == abs(r1 - r2)   # same row or diagonal

def legal_rows(col, assignment):
    return [r for r in ROWS
            if not any(attacks(col, r, c, assignment[c]) for c in assignment)]

def lcv_order(col, assignment):
    unassigned = [c for c in COLUMNS if c not in assignment]
    def eliminations(r):
        return sum(1 for c in unassigned
                   for rr in legal_rows(c, assignment)
                   if attacks(col, r, c, rr))
    return sorted(ROWS, key=lambda r: (eliminations(r), r))

def solve(strategy):
    trials = backtracks = 0
    assignment = {}
    def bt():
        nonlocal trials, backtracks
        if len(assignment) == N:
            return True
        unassigned = [c for c in COLUMNS if c not in assignment]
        if strategy == "static":
            col = unassigned[0]
            values = ROWS
        else:                                   # MRV, ties -> lowest column
            col = min(unassigned, key=lambda c: (len(legal_rows(c, assignment)), c))
            values = lcv_order(col, assignment) if strategy == "mrv+lcv" else ROWS
        for r in values:
            trials += 1
            if r in legal_rows(col, assignment):
                assignment[col] = r
                if bt():
                    return True
                del assignment[col]
        backtracks += 1
        return False
    assert bt()
    return assignment, trials, backtracks

for strategy in ("static", "mrv", "mrv+lcv"):
    sol, trials, backtracks = solve(strategy)
    queens = " ".join(f"Q{c}={sol[c]}" for c in COLUMNS)
    print(f"{strategy:8s}  value trials={trials:6d}  backtracks={backtracks:5d}")
    if strategy == "static":
        print("         ", queens)
print()
print("the board found by the static run (Q marks a queen):")
sol, _, _ = solve("static")
for r in ROWS:
    print("  " + " ".join("Q" if sol[c] == r else "." for c in COLUMNS))
