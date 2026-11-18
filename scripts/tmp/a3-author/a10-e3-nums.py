from math import exp

print(f"e^(-1/2) = {exp(-0.5):.3f}   (draw 0.40 -> {'accept' if 0.40 < exp(-0.5) else 'reject'})")
print(f"e^(-3/2) = {exp(-1.5):.3f}   (draw 0.25 -> {'accept' if 0.25 < exp(-1.5) else 'reject'})")
print("deltaE = -1 -> always accept (draw irrelevant)")

stuck = 0.87
for k in (1, 2, 4):
    print(f"k={k}: P(at least one success) = 1 - {stuck}^{k} = {1 - stuck ** k:.3f}")
