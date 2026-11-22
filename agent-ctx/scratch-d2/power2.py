import random
from statistics import mean, stdev

# simulate paired-t power at n = 15, 16, 17 (true shift -4, s_d 5.357, alpha .05)
random.seed(104)
SD = 5.3572
TSTAR = {15: 2.145, 16: 2.131, 17: 2.120}
for n in (15, 16, 17):
    hits = 0
    B = 4000
    for _ in range(B):
        d = [random.gauss(-4.0, SD) for _ in range(n)]
        t = mean(d)/(stdev(d)/n**0.5)
        hits += abs(t) > TSTAR[n]
    print(f"n={n}: empirical power {hits/B:.1%}")

# and the n=5 study at its own effect (the 27% claim)
random.seed(105)
hits = 0
B = 20000
for _ in range(B):
    d = [random.gauss(-5.2, SD) for _ in range(5)]
    t = mean(d)/(stdev(d)/5**0.5)
    hits += abs(t) > 2.776
print(f"n=5 at its own effect: empirical power {hits/B:.1%}")
