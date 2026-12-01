"""Fix the overlap-trap design and KDE integral range."""
import numpy as np
from statistics import NormalDist
import matplotlib.mlab as mlab

z = NormalDist().inv_cdf(0.975)

# design goal: separate 95% CIs overlap, but the CI of the DIFFERENCE excludes 0
# with s ~ 1.5, n = 12: SE = 0.433, z*SE = 0.849; want diff in (1.414*0.849, 2*0.849) = (1.20, 1.70)
cands = [
    (np.array([45.0, 44.1, 45.9, 44.8, 45.3, 43.9, 46.2, 44.6, 45.5, 44.3, 46.0, 44.4]),
     np.array([46.4, 45.5, 46.9, 46.2, 46.7, 45.3, 47.1, 45.9, 46.6, 45.2, 47.0, 45.6])),
]
for week1, week2 in cands:
    m1, m2 = week1.mean(), week2.mean()
    s1, s2 = week1.std(ddof=1), week2.std(ddof=1)
    n1 = n2 = 12
    ci1 = (m1 - z*s1/n1**0.5, m1 + z*s1/n1**0.5)
    ci2 = (m2 - z*s2/n2**0.5, m2 + z*s2/n2**0.5)
    se_d = float(np.sqrt(s1**2/n1 + s2**2/n2))
    diff = float(m1 - m2)
    print("m1", round(m1, 4), "sd1", round(s1, 4), "ci1", [round(v, 4) for v in ci1])
    print("m2", round(m2, 4), "sd2", round(s2, 4), "ci2", [round(v, 4) for v in ci2])
    print("separate CIs overlap?", ci1[1] > ci2[0])
    print("diff", round(diff, 4), "se_d", round(se_d, 4),
          "diff ci", [round(diff - z*se_d, 4), round(diff + z*se_d, 4)])
    print("diff ci excludes 0?", (diff - z*se_d > 0) or (diff + z*se_d < 0))

print()
colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 44, 59, 67, 51, 48])
kde = mlab.GaussianKDE(colombo, "scott")
bw = kde.factor * colombo.std(ddof=1)
print("bw", round(bw, 4))
grid = np.linspace(colombo.min() - 4*bw, colombo.max() + 4*bw, 600)
dens = kde.evaluate(grid)
print("wide-grid integral", round(float(np.trapezoid(dens, grid)), 6))
