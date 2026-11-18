# d-i2 (intermediate, write-code) SOLUTION: resolution verdicts.
def complement(lit):
    return lit[1:] if lit.startswith("-") else "-" + lit

def resolve(c1, c2):
    c1, c2 = set(c1), set(c2)
    out = []
    for lit in sorted(c1):
        if complement(lit) in c2:
            r = frozenset((c1 - {lit}) | (c2 - {complement(lit)}))
            if not any(complement(l) in r for l in r):
                out.append(r)
    return out

def refute(clauses):
    clauses = {tuple(sorted(c)) for c in clauses}
    while True:
        ordered = sorted(clauses)
        new = set()
        for i in range(len(ordered)):
            for j in range(i + 1, len(ordered)):
                for r in resolve(ordered[i], ordered[j]):
                    if not r:
                        return True
                    key = tuple(sorted(r))
                    if key not in clauses and key not in new:
                        new.add(key)
        if not new:
            return False
        clauses |= new

ARGUMENTS = [
    ("disjunctive syllogism", [{"P", "Q"}, {"-P"}], [{"-Q"}]),
    ("affirming the consequent", [{"-P", "Q"}, {"Q"}], [{"-P"}]),
    ("modus tollens", [{"-P", "Q"}, {"-Q"}], [{"P"}]),
]

for name, kb, negated_goal in ARGUMENTS:
    ok = refute(kb + negated_goal)
    print(f"{name}: {'VALID' if ok else 'NOT VALID'}")
