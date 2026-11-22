import random
from statistics import median, stdev
base = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]
population = (base * 667)[:10_000]
# TODO (a): seed 303; 10,000 samples of n=15 from the population; collect medians
# TODO (b): seed 77; draw ONE sample of 15; bootstrap its median 10,000 times
# TODO: report both SEs and middle-95% spans, and compare
