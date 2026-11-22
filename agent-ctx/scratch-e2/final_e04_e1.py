a, b = 2, 8                       # prior Beta(2, 8): 10 phantom sessions, mean 0.20
k, n = 9, 60                      # today: 9 signups in 60 sessions
print(f'prior mean {a / (a + b):.3f} carried by {a + b} phantom sessions')
print(f'posterior Beta({a + k}, {b + n - k}) mean {(a + k) / (a + b + n):.4f}')
print(f'raw rate today: {k / n:.4f}')
