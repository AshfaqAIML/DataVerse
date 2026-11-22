n, xbar, s, mu0 = 20, 912.0, 30.0, 900.0
se, t = s / n ** 0.5, (xbar - mu0) / (s / n ** 0.5)
print(f"SE = {s}/sqrt({n}) = {se:.3f} g")
print(f"t = ({xbar} - {mu0})/{se:.3f} = {t:.3f}   (df = {n - 1}; two-sided fence t* = 2.093)")
print(f"|t| = {abs(t):.3f} < 2.093 -> fail to reject: the claim survives this sample, unproved")
