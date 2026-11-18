def bayes(prior, pos_given_h, pos_given_not_h):
    num = pos_given_h * prior
    den = num + pos_given_not_h * (1 - prior)
    return num / den

# Test 1: 1% prevalence, 99% sensitivity, 5% false-positive rate
p1 = bayes(0.01, 0.99, 0.05)

# The naive answer: treat test 2 as conditionally independent, same accuracy
p_naive = bayes(p1, 0.99, 0.05)

# The honest model: the two tests' false positives share a cause (a benign
# condition that triggers both).  Given no disease AND a false positive on
# test 1, test 2 comes back positive 50% of the time; given disease, a
# second positive is near-certain (0.995).
num = 0.01 * 0.99 * 0.995
den = num + 0.99 * 0.05 * 0.50
p_honest = num / den

print(f"after test 1 (+):         P(D) = {p1:.4f}")
print(f"test 2 (+), independent:  P(D) = {p_naive:.4f}")
print(f"test 2 (+), correlated:   P(D) = {p_honest:.4f}")
