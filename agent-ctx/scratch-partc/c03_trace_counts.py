# c-03 verification: Australia map coloring, three variable orders, value order r,g,b.
NEIGHBORS = {
    "WA":  ["NT", "SA"],
    "NT":  ["WA", "SA", "Q"],
    "SA":  ["WA", "NT", "Q", "NSW", "V"],
    "Q":   ["NT", "SA", "NSW"],
    "NSW": ["SA", "Q", "V"],
    "V":   ["SA", "NSW"],
    "T":   [],
}
DOMAIN = ["r", "g", "b"]

def solve(order, trace=False):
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
        for value in DOMAIN:
            trials += 1
            if consistent(var, value):
                if trace:
                    print(f"  assign {var}={value}")
                assignment[var] = value
                if bt():
                    return True
                del assignment[var]
                if trace:
                    print(f"  undo {var} (backtrack)")
        backtracks += 1
        return False

    assert bt()
    return dict(assignment), trials, backtracks

for name, order in [
    ("SA early     (WA NT SA Q NSW V T)", ["WA", "NT", "SA", "Q", "NSW", "V", "T"]),
    ("SA last      (WA NT Q NSW V SA T)", ["WA", "NT", "Q", "NSW", "V", "SA", "T"]),
    ("alphabetical (NSW NT Q SA T V WA)", ["NSW", "NT", "Q", "SA", "T", "V", "WA"]),
]:
    sol, trials, backtracks = solve(order)
    print(f"{name}: {trials} value trials, {backtracks} backtracks")
    print("   ", " ".join(f"{v}={sol[v]}" for v in order))

# Trials inside the WA=red subtree, SA-last order (for the searchTree caption).
order = ["WA", "NT", "Q", "NSW", "V", "SA", "T"]
trials = 1
assignment = {"WA": "r"}

def consistent(var, value):
    return all(assignment.get(n) != value for n in NEIGHBORS[var])

def bt2():
    global trials
    if len(assignment) == len(order):
        return True
    var = next(v for v in order if v not in assignment)
    for value in DOMAIN:
        trials += 1
        if consistent(var, value):
            assignment[var] = value
            if bt2():
                return True
            del assignment[var]
    return False

print(f"\nunder WA=r (SA-last order): {trials - 1} value trials below WA, subtree succeeds: {bt2() and len(assignment) == 7}")
