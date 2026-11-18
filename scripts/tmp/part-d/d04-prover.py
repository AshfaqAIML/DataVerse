"""A tiny propositional resolution prover.

A literal is a string: "P" or "-Q" (negation is a leading dash).
A clause is a set of literals: {"-P", "Q"} encodes (not P or Q).
A clause set is unsatisfiable iff resolution derives the empty
clause; we refute KB + negated goal to test whether KB entails
the goal.
"""

def complement(lit):
    return lit[1:] if lit.startswith("-") else "-" + lit

def resolve(c1, c2):
    """Every non-tautological resolvent of clauses c1 and c2."""
    c1, c2 = set(c1), set(c2)
    out = []
    for lit in sorted(c1):
        if complement(lit) in c2:
            r = frozenset((c1 - {lit}) | (c2 - {complement(lit)}))
            if not any(complement(l) in r for l in r):   # drop tautologies
                out.append(r)
    return out

def refute(clauses, trace=False):
    """Resolve pairs until the empty clause (True) or saturation (False)."""
    clauses = {tuple(sorted(c)) for c in clauses}
    log = []
    while True:
        ordered = sorted(clauses)                    # deterministic order
        new = set()
        for i in range(len(ordered)):
            for j in range(i + 1, len(ordered)):
                for r in resolve(ordered[i], ordered[j]):
                    if not r:
                        if trace:
                            log.append(f"  {sorted(ordered[i])} + {sorted(ordered[j])} -> EMPTY CLAUSE")
                        return True, log
                    key = tuple(sorted(r))
                    if key not in clauses and key not in new:
                        new.add(key)
                        if trace:
                            log.append(f"  {sorted(ordered[i])} + {sorted(ordered[j])} -> {sorted(r)}")
        if not new:
            return False, log                        # saturated: no refutation
        clauses |= new

def check(name, kb, negated_goal, trace=False):
    ok, log = refute(kb + negated_goal, trace=trace)
    print(f"{name}: {'VALID' if ok else 'NOT VALID'}")
    for line in log:
        print(line)

# 1. Modus ponens:  {P -> Q, P} |= Q          (negated goal: -Q)
check("modus ponens",
      [{"-P", "Q"}, {"P"}],
      [{"-Q"}], trace=True)

# 2. Hypothetical syllogism:  {P -> Q, Q -> R, P} |= R
check("hypothetical syllogism",
      [{"-P", "Q"}, {"-Q", "R"}, {"P"}],
      [{"-R"}])

# 3. Contrapositive:  {P -> Q} |= not Q -> not P
#    negated goal  not(not Q -> not P)  is equivalent to  (not Q) and P
check("contrapositive",
      [{"-P", "Q"}],
      [{"-Q"}, {"P"}])

# 4. Affirming the consequent -- a NON-theorem:  {P -> Q, Q} |= P  fails
check("affirming the consequent",
      [{"-P", "Q"}, {"Q"}],
      [{"-P"}], trace=True)
