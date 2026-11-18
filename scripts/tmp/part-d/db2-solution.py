# d-b2 (basic, write-code) SOLUTION: truth-table verdicts by enumeration.
from itertools import product

def val(phi, env):
    if isinstance(phi, str):
        return env[phi]
    op = phi[0]
    if op == "not":
        return not val(phi[1], env)
    lhs, rhs = val(phi[1], env), val(phi[2], env)
    if op == "and":     return lhs and rhs
    if op == "or":      return lhs or rhs
    if op == "implies": return (not lhs) or rhs
    if op == "iff":     return lhs == rhs

def valuations(atoms):
    return [dict(zip(atoms, vs)) for vs in product([True, False], repeat=len(atoms))]

def classify(phi, atoms):
    values = [val(phi, e) for e in valuations(atoms)]
    if all(values):  return "tautology"
    if not any(values):  return "contradiction"
    return "contingent"

FORMULAS = [
    ("not P or P", ("or", ("not", "P"), "P"), ["P"]),
    ("P and Q  iff  P or Q",
     ("iff", ("and", "P", "Q"), ("or", "P", "Q")), ["P", "Q"]),
    ("(P and Q) -> (Q or R)",
     ("implies", ("and", "P", "Q"), ("or", "Q", "R")), ["P", "Q", "R"]),
]

for label, phi, atoms in FORMULAS:
    print(f"{label}: {classify(phi, atoms)}")
