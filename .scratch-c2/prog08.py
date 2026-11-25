import random
from collections import Counter
from statistics import median, stdev

DATA = [12, 15, 16, 18, 20, 24, 31, 42, 75]  # nine delivery times, minutes
B = 2_000
random.seed(808)
medians = [median(random.choices(DATA, k=9)) for _ in range(B)]
medians.sort()
lo, hi = medians[int(0.025 * B)], medians[int(0.975 * B) - 1]
print(f"sample median: {median(DATA)} min  (no SE formula exists for this)")
print(f"bootstrap: B = {B} resamples of 9, drawn WITH replacement")
print(f"bootstrap SE of the median: {stdev(medians):.2f} min")
print(f"95% percentile interval: ({lo}, {hi}) min")
counts = Counter(medians)
print("the sketch is spiky:", " ".join(f"{v}x{counts[v]}" for v in sorted(counts)))
