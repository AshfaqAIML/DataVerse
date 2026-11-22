import random
from statistics import mean, median, stdev
DATA = [12, 15, 16, 18, 20, 24, 31, 42, 75]
random.seed(909)
# TODO: B = 2,000 resamples (random.choices(DATA, k=9)); for each,
# TODO: ratio = mean(resample) / median(resample); collect, sort, read percentiles
