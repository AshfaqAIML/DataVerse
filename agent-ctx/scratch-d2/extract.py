import re, runpy, io, contextlib
# Pull DELIVERIES straight from the a-4 draft to avoid transcription errors
src = open("/home/z/my-project/agent-ctx/tmp-a4-ws.py").read()
m = re.search(r"DELIVERIES = \[(.*?)\]", src, re.S)
pairs = re.findall(r'\("(\w+)",\s*(\d+)\)', m.group(1))
from statistics import mean, stdev
from math import erf, sqrt
aero = [int(v) for c, v in pairs if c == "aeropost"]
velo = [int(v) for c, v in pairs if c == "velocity"]
print("counts:", len(aero), len(velo))

def phi(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

na, nb = len(aero), len(velo)
ma, mb, sa, sb = mean(aero), mean(velo), stdev(aero), stdev(velo)
sp = sqrt(((na-1)*sa**2 + (nb-1)*sb**2) / (na+nb-2))
d = (ma - mb) / sp
print(f"AERO = {aero}")
print(f"VELO = {velo}")
print(f"AeroPost: n={na}  mean={ma:.2f} min  sd={sa:.2f}")
print(f"VeloCity: n={nb}  mean={mb:.2f}  sd={sb:.2f}")
print(f"mean gap = {ma-mb:+.2f} min;  pooled sd = {sp:.2f}")
print(f"Cohen's d = {d:.3f}   overlap = {2*phi(-abs(d)/2):.1%}")
print()
for dd in (0.2, 0.5, 0.8):
    print(f"benchmark d={dd}: overlap {2*phi(-dd/2):.0%}")
