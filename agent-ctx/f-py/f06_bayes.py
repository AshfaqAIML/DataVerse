def bayes(prior, p_pos_given_h, p_pos_given_not_h):
    """P(H | positive) for one binary test, both denominator parts spelled out."""
    numerator = p_pos_given_h * prior
    denominator = numerator + p_pos_given_not_h * (1.0 - prior)
    return numerator, denominator

# 1 - the canonical medical test: 1% prevalence, 99% sensitivity,
#     5% false-positive rate
num, den = bayes(0.01, 0.99, 0.05)
p1 = num / den
print(f"test 1: P(D|+) = {num:.4f} / {den:.4f} = {p1:.4f}")

# 2 - a second, conditionally independent positive test:
#     today's posterior becomes tomorrow's prior
num, den = bayes(p1, 0.99, 0.05)
p2 = num / den
print(f"test 2: P(D|+,+) = {num:.4f} / {den:.4f} = {p2:.4f}")

# 3 - the same arithmetic in odds form, as a check
odds = (0.01 / 0.99) * (0.99 / 0.05)      # prior odds x likelihood ratio
print(f"odds after test 1: (0.01/0.99) x (0.99/0.05) = {odds:.4f}"
      f"  ->  P = {odds / (1 + odds):.4f}")
odds *= 0.99 / 0.05                        # second positive test
print(f"odds after test 2: {odds:.4f}  ->  P = {odds / (1 + odds):.4f}")

# 4 - the cab witness: 15% of the city's cabs are Blue, 85% Green;
#     the witness is 80% right either way
num, den = bayes(0.15, 0.80, 0.20)
print(f"cab: P(Blue | says blue) = {num:.4f} / {den:.4f} = {num / den:.4f}")
