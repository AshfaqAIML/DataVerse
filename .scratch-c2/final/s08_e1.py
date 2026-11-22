import random
from statistics import median

sample = [3, 5, 8, 9, 12]
random.seed(39)
no_rep = sorted(random.sample(sample, 5))
w_rep = sorted(random.choices(sample, k=5))
print(f"sample: {sample}  median {median(sample)}")
print(f"redraw WITHOUT replacement: {no_rep}  median {median(no_rep)} -- the same five values, every time")
print(f"redraw WITH replacement:    {w_rep}  median {median(w_rep)} -- 9 drawn three times; a new answer")
