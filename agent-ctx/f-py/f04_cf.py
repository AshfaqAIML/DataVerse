def cf_combine(a, b):
    """MYCIN's parallel combination: two rules conclude the same hypothesis."""
    if a >= 0 and b >= 0:
        return a + b * (1 - a)
    if a < 0 and b < 0:
        return a + b * (1 + a)
    return (a + b) / (1 - min(abs(a), abs(b)))

def cf_chain(rule_cf, premise_cf):
    """A rule applied to a premise that itself carries certainty."""
    return rule_cf * premise_cf if premise_cf > 0 else 0.0

e1, e2 = 0.6, 0.5

# wiring A: two rules both conclude H directly -> parallel combination
parallel = cf_combine(e1, e2)
# wiring B: one rule concludes E with certainty 0.6, then a rule
# E -> H with CF 0.5 carries that certainty through -> chaining
chained = cf_chain(e2, e1)

print(f"two rules conclude H directly:   CF(H) = combine({e1}, {e2}) = {parallel:.2f}")
print(f"rule chain E -> H:               CF(H) = {e2} x {e1} = {chained:.2f}")
print("same two certainties, two wirings, two different answers")
