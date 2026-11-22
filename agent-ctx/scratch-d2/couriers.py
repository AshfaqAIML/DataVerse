from statistics import mean, stdev
from math import erf, sqrt, pi

def phi(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

AERO = [20,21,22,22,23,23,24,24,25,25,25,26,26,26,27,27,28,28,28,28,29,29,29,30,30,30,31,31,32,32,33,33,34,35,36,37,55,62,71,88]
VELO = [24,25,26,26,27,27,27,28,28,28,29,29,29,29,30,30,30,30,30,30,30,31,31,31,31,32,32,32,32,33,33,33,34,34,34,35,35,36,37,38,39][:40]
print(len(AERO), len(VELO))
ma, mb = mean(AERO), mean(VELO)
sa, sb = stdev(AERO), stdev(VELO)
na, nb = len(AERO), len(VELO)
sp = sqrt(((na-1)*sa**2 + (nb-1)*sb**2)/(na+nb-2))
d = (ma - mb) / sp
print(f"AeroPost: n={na} mean={ma:.2f} sd={sa:.2f}")
print(f"VeloCity: n={nb} mean={mb:.2f} sd={sb:.2f}")
print(f"pooled sd = {sp:.3f}")
print(f"Cohen's d = ({ma:.2f} - {mb:.2f})/{sp:.2f} = {d:.3f}")
print(f"overlap (2*Phi(-d/2)) = {2*phi(-abs(d)/2):.1%}")
print()
print("benchmark overlaps:")
for dd in (0.2, 0.5, 0.8, 0.97):
    print(f"  d = {dd:.2f} -> overlap {2*phi(-dd/2):.0%}")
