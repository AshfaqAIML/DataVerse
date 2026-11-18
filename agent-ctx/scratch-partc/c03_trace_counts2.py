# c-03 verification, part 2: the 2-color Australia tree + the scheduling diamond.

NEIGHBORS = {
    "WA":  ["NT", "SA"],
    "NT":  ["WA", "SA", "Q"],
    "SA":  ["WA", "NT", "Q", "NSW", "V"],
    "Q":   ["NT", "SA", "NSW"],
    "NSW": ["SA", "Q", "V"],
    "V":   ["SA", "NSW"],
    "T":   [],
}

def solve(order, domain):
    trials = 0
    backtracks = 0
    assignment = {}
    def consistent(var, value):
        return all(assignment.get(n) != value for n in NEIGHBORS[var])
    def bt():
        nonlocal trials, backtracks
        if len(assignment) == len(order):
            return True
        var = next(v for v in order if v not in assignment)
        for value in domain:
            trials += 1
            if consistent(var, value):
                assignment[var] = value
                if bt():
                    return True
                del assignment[var]
        backtracks += 1
        return False
    ok = bt()
    return ok, trials, backtracks, dict(assignment)

for order, dom in [
    (["WA", "NT", "SA"], ["r", "g"]),          # fails at SA both ways
    (["WA", "NT", "SA", "Q", "NSW", "V", "T"], ["r", "g"]),
    (["WA", "NT", "SA", "Q", "NSW", "V", "T"], ["r", "g", "b"]),
]:
    ok, trials, backtracks, sol = solve(order, dom)
    print(f"order={order[:4]}... domain={dom}: solvable={ok} trials={trials} backtracks={backtracks}")
    if ok:
        print("   ", " ".join(f"{v}={sol[v]}" for v in order))

# --- scheduling diamond: four unit jobs, one machine, slots 1..H ---
# J1 < J2, J1 < J3, J2 < J4, J3 < J4, all-different slots.
def schedule(horizon):
    tasks = ["J1", "J2", "J3", "J4"]
    domain = list(range(1, horizon + 1))
    prec = [("J1", "J2"), ("J1", "J3"), ("J2", "J4"), ("J3", "J4")]
    trials = 0
    backtracks = 0
    assignment = {}
    def consistent(t, s):
        for (a, b) in prec:
            if a == t and b in assignment and not assignment[b] > s:
                return False
            if b == t and a in assignment and not s > assignment[a]:
                return False
        return all(assignment[o] != s for o in tasks if o != t and o in assignment)
    def bt():
        nonlocal trials, backtracks
        if len(assignment) == len(tasks):
            return True
        var = next(t for t in tasks if t not in assignment)
        for s in domain:
            trials += 1
            if consistent(var, s):
                assignment[var] = s
                if bt():
                    return True
                del assignment[var]
        backtracks += 1
        return False
    ok = bt()
    return ok, trials, backtracks, dict(assignment)

for horizon in (3, 4):
    ok, trials, backtracks, sol = schedule(horizon)
    print(f"diamond, horizon={horizon}: solvable={ok} trials={trials} backtracks={backtracks} {sol if ok else ''}")
