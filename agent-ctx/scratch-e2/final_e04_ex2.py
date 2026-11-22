import random
random.seed(11)

def win_prob(a, b, c, d, draws=1000):
    return sum(random.betavariate(a, b) > random.betavariate(c, d) for _ in range(draws)) / draws

Aa, Ab, Ba, Bb = 1, 1, 1, 1        # flat priors; both pages truly convert at 15%
for day in range(1, 15):
    a = sum(random.random() < 0.15 for _ in range(400))   # today, arm A
    b = sum(random.random() < 0.15 for _ in range(400))   # today, arm B
    Aa += a; Ab += 400 - a; Ba += b; Bb += 400 - b
    print(f'day {day:>2}: P(test better) = {win_prob(Ba, Bb, Aa, Ab):.1%}')
crossed = 0
for run in range(200):              # 200 fresh do-nothing pairs, 14 days each
    Aa, Ab, Ba, Bb, hit = 1, 1, 1, 1, False
    for day in range(14):
        a = sum(random.random() < 0.15 for _ in range(400))
        b = sum(random.random() < 0.15 for _ in range(400))
        Aa += a; Ab += 400 - a; Ba += b; Bb += 400 - b
        hit = hit or win_prob(Ba, Bb, Aa, Ab) >= 0.95
    crossed += hit
print(f'do-nothing pairs that topped 95% somewhere in 14 days: {crossed} of 200')
