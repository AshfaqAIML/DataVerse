import random
random.seed(30)
S, N = 72, 500                                # signups, sessions (uniform prior)
grid = [i / 999 for i in range(1000)]
w = [p ** S * (1 - p) ** (N - S) for p in grid]
tot = sum(w)
post = [x / tot for x in w]
def pct(q):
    acc = 0.0
    for p, x in zip(grid, post):
        acc += x
        if acc >= q:
            return p
mean = sum(p * x for p, x in zip(grid, post))
print(f"posterior mean {mean:.4f}, 95% band [{pct(0.025):.4f}, {pct(0.975):.4f}]")
print(f"P(rate > 0.13) = {sum(x for p, x in zip(grid, post) if p > 0.13):.3f}")
for i in range(4):
    theta = random.choices(grid, post)[0]
    tomorrow = sum(random.random() < theta for _ in range(100))
    print(f"plausible tomorrow: {tomorrow}/100 signups (rate {theta:.3f})")
