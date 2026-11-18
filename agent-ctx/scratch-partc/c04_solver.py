# c-04 program 1 (refined): a general backtracking solver + Australia.
NEIGHBORS = {
    "WA":  ["NT", "SA"],
    "NT":  ["WA", "SA", "Q"],
    "SA":  ["WA", "NT", "Q", "NSW", "V"],
    "Q":   ["NT", "SA", "NSW"],
    "NSW": ["SA", "Q", "V"],
    "V":   ["SA", "NSW"],
    "T":   [],
}
VARIABLES = ["NSW", "NT", "Q", "SA", "T", "V", "WA"]  # alphabetical
DOMAIN = ["r", "g", "b"]

trials = 0
backtracks = 0

def conflicting_neighbor(var, value, assignment):
    for n in NEIGHBORS[var]:
        if assignment.get(n) == value:
            return n
    return None

def backtracking(assignment, domain):
    """Depth-first assignment; each value is checked against the PAST only."""
    global trials, backtracks
    if len(assignment) == len(VARIABLES):
        return dict(assignment)
    var = next(v for v in VARIABLES if v not in assignment)
    for value in domain:
        trials += 1
        clash = conflicting_neighbor(var, value, assignment)
        if clash is None:
            print(f"{trials:2d}. assign {var}={value}")
            assignment[var] = value
            result = backtracking(assignment, domain)
            if result is not None:
                return result
            del assignment[var]
            print(f"    undo {var}  <- no values left, backtrack")
        else:
            print(f"{trials:2d}. reject {var}={value}  ({clash}={value} already)")
    backtracks += 1
    return None

print("Australia with three colors {r, g, b}:")
sol = backtracking({}, DOMAIN)
print("solution:", " ".join(f"{v}={sol[v]}" for v in VARIABLES))
print(f"value trials: {trials}, backtracks: {backtracks}")

trials = backtracks = 0
print()
print("Australia with only two colors {r, g}:")
sol = backtracking({}, ["r", "g"])
print("solution:", sol)
print(f"value trials: {trials}, backtracks: {backtracks}")
