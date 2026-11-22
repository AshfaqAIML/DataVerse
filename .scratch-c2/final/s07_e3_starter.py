import random
from math import ceil, sqrt
p, z, B = 0.02, 1.96, 20_000
for n in (100, 1_000):
    random.seed(202)
    # TODO: B studies: draw n trials, phat = share of defects; se = sqrt(phat*(1-phat)/n)
    # TODO: lo, hi = phat - z*se, phat + z*se; tally coverage, lo < 0, and empty samples
    pass
# TODO: n for ±0.5 points at p = 0.02 (round up); expected defects = n * p
