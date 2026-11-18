# c-04 program 2: the same solver, three variable-ordering strategies.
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

def legal_values(var, assignment):
    used = {assignment[n] for n in NEIGHBORS[var] if n in assignment}
    return [v for v in DOMAIN if v not in used]

def select_static(unassigned, assignment):
    return sorted(unassigned)[0]

def select_mrv(unassigned, assignment):
    return min(unassigned, key=lambda v: (len(legal_values(v, assignment)), v))

def select_mrv_degree(unassigned, assignment):
    def key(v):
        deg = sum(1 for n in NEIGHBORS[v] if n in unassigned and n != v)
        return (len(legal_values(v, assignment)), -deg, v)
    return min(unassigned, key=key)

def solve(select):
    trials = backtracks = 0
    assignment, order = {}, []
    def bt():
        nonlocal trials, backtracks
        if len(assignment) == 7:
            return True
        unassigned = [v for v in NEIGHBORS if v not in assignment]
        var = select(unassigned, assignment)
        for value in DOMAIN:
            trials += 1
            if value in legal_values(var, assignment):
                assignment[var] = value
                order.append(var)
                if bt():
                    return True
                del assignment[var]
                order.pop()
        backtracks += 1
        return False
    assert bt()
    return assignment, order, trials, backtracks

for name, select in [
    ("static (alphabetical)", select_static),
    ("MRV", select_mrv),
    ("MRV + degree", select_mrv_degree),
]:
    sol, order, trials, backtracks = solve(select)
    print(f"{name:22s} trials={trials:2d}  backtracks={backtracks}  "
          f"order: {' '.join(order)}")
