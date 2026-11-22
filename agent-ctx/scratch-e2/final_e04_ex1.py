import random
random.seed(7)
CA, CB = 3 + 183, 17 + 1017      # prior 3/17 + control: 52+61+70 signups of 3 x 400
TA, TB = 3 + 217, 17 + 983       # prior 3/17 + test: 63+70+84 signups of 3 x 400
print(f'control posterior Beta({CA}, {CB}): mean {CA / (CA + CB):.4f}')
print(f'test posterior    Beta({TA}, {TB}): mean {TA / (TA + TB):.4f}')
grid = [i / 999 for i in range(1000)]
w = [p ** (CA - 1) * (1 - p) ** (CB - 1) for p in grid]   # prior x likelihood, control arm
tot = sum(w)
print(f'se-02 grid on the control arm: mean {sum(p * x for p, x in zip(grid, w)) / tot:.4f}')
wins = sum(random.betavariate(TA, TB) > random.betavariate(CA, CB) for _ in range(10_000))
print(f'P(test better), 10,000 paired draws: {wins / 10_000:.1%}')
