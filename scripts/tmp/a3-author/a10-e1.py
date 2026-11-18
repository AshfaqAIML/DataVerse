from math import exp

for T in (4.0, 0.5, 0.05):
    print(f"T={T:5.2f}   p(accept deltaE=+2) = {exp(-2 / T):.3f}")
