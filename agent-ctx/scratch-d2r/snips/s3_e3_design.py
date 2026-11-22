import math
n = 40
person_sd, day_sd, effect = 10.0, 2.0, 3.0
se_unpaired = math.sqrt(person_sd ** 2 / (n / 2) + person_sd ** 2 / (n / 2))
se_paired = day_sd / math.sqrt(n)
print(f"design A (two independent groups of 20): SE = {se_unpaired:.2f} min")
print(f"design B (same 40 people, both pages):    SE = {se_paired:.2f} min")
print("the 3-minute improvement as a signal-over-noise score:")
print(f"  design A: t = {effect / se_unpaired:.2f}  (invisible: the signal is smaller than the noise)")
print(f"  design B: t = {effect / se_paired:.2f}  (unmissable)")
