"""Reproduce the se-04 Bayesian reread of sd-11's checkout test."""
import random

CA, CB = 1 + 405, 1 + 6712 - 405   # control posterior Beta(406, 6308)
TA, TB = 1 + 472, 1 + 6734 - 472   # test posterior Beta(473, 6263)

for seed in (21, 4, 7, 11):
    random.seed(seed)
    diffs = []
    wins = 0
    N = 20000
    for _ in range(N):
        pc = random.betavariate(CA, CB)
        pt = random.betavariate(TA, TB)
        diffs.append(pt - pc)
        wins += pt > pc
    diffs.sort()
    lo, hi = diffs[int(0.025 * N)], diffs[int(0.975 * N) - 1]
    loss = sum(-d for d in diffs if d < 0) / N
    print(f"seed {seed}: P(test better) {wins / N:.3f}  band [{lo*100:+.2f}, {hi*100:+.2f}] pp  loss {loss*100:.3f}/100 sessions")
