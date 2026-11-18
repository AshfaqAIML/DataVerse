# d-04 e2 (write-code) SOLUTION: complement + resolve, printed for pairs.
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

print([sorted(r) for r in resolve({"-P", "Q"}, {"P", "R"})])
print([sorted(r) for r in resolve({"-P", "Q"}, {"P", "-Q"})])
print([sorted(r) for r in resolve({"P"}, {"Q"})])
