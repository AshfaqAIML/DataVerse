S, N = 72, 500                                    # signups, sessions; flat prior (se-02's grid)
grid = [i / 999 for i in range(1000)]
w = [p ** S * (1 - p) ** (N - S) for p in grid]
tot = sum(w)
post = [x / tot for x in w]

def pct(q):                                       # walk the grid, banking belief mass
    acc = 0.0
    for p, x in zip(grid, post):
        acc += x
        if acc >= q:
            return p

mean = sum(p * x for p, x in zip(grid, post))
mode = grid[post.index(max(post))]
print(f'posterior mean {mean:.4f}  mode {mode:.4f}')
print(f'95% credible band (2.5th to 97.5th pct): [{pct(0.025):.4f}, {pct(0.975):.4f}]')
phat = S / N
se = (phat * (1 - phat) / N) ** 0.5
print(f'Part C on the same data: 95% confidence band [{phat - 1.96 * se:.4f}, {phat + 1.96 * se:.4f}]')
