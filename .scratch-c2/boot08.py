import random
from statistics import median, mean, stdev

DATA = [12, 15, 16, 18, 20, 24, 31, 42, 75]

random.seed(808)
for i in range(3):
    res = sorted(random.choices(DATA, k=9))
    print(f"resample {i+1}: {res}  median {median(res)}")

print("data median:", median(DATA))

random.seed(808)
B = 2_000
meds = []
for _ in range(B):
    meds.append(median(random.choices(DATA, k=9)))
meds.sort()
lo = meds[int(0.025 * B)]
hi = meds[int(0.975 * B) - 1]
print(f"bootstrap SE = {stdev(meds):.2f}, middle 95% of medians: ({lo}, {hi})")
from collections import Counter
c = Counter(meds)
for k in sorted(c):
    print(k, c[k])
