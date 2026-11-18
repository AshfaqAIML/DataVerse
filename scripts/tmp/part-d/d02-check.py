from itertools import product

def val(phi, env):
    """Evaluate a formula (nested tuples) under an assignment of atoms."""
    if isinstance(phi, str):
        return env[phi]                          # an atom
    op = phi[0]
    if op == "not":
        return not val(phi[1], env)
    lhs, rhs = val(phi[1], env), val(phi[2], env)
    if op == "and":     return lhs and rhs
    if op == "or":      return lhs or rhs
    if op == "implies": return (not lhs) or rhs
    if op == "iff":     return lhs == rhs

def valuations(atoms):
    """All 2^n truth assignments, in a fixed order."""
    return [dict(zip(atoms, vs)) for vs in product([True, False], repeat=len(atoms))]

def classify(phi, atoms):
    values = [val(phi, e) for e in valuations(atoms)]
    if all(values):  return "tautology"
    if not any(values):  return "contradiction"
    return "contingent"

identity  = ("iff", ("implies", "P", "Q"), ("or", ("not", "P"), "Q"))
demorgan  = ("iff", ("not", ("and", "P", "Q")), ("or", ("not", "P"), ("not", "Q")))
syllogism = ("implies",
             ("and", ("implies", "P", "Q"), ("implies", "Q", "R")),
             ("implies", "P", "R"))
converse  = ("iff", ("implies", "P", "Q"), ("implies", "Q", "P"))

checks = [
    ("P -> Q   iff   not P or Q",          identity,  ["P", "Q"]),
    ("not (P and Q)  iff  not P or not Q", demorgan,  ["P", "Q"]),
    ("(P -> Q) and (Q -> R) -> (P -> R)",  syllogism, ["P", "Q", "R"]),
    ("P -> Q   iff   Q -> P",              converse,  ["P", "Q"]),
]
for name, phi, atoms in checks:
    print(f"{name} : {classify(phi, atoms)}")
