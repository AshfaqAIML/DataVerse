RATES = {'free': (0.45, 0.05), 'meeting': (0.05, 0.40), 'prize': (0.30, 0.01),
         'invoice': (0.15, 0.05), 'attached': (0.10, 0.25)}    # (junk, honest) rates
EMAILS = [('A', ['free', 'prize']), ('B', ['meeting', 'attached']),
          ('C', ['free', 'meeting', 'invoice']), ('D', ['free', 'meeting', 'prize'])]
for name, words in EMAILS:
    odds = 0.25                                # prior odds 1:4 (20% of the queue is junk)
    for w in words:
        odds *= RATES[w][0] / RATES[w][1]
    p = odds / (1 + odds)
    route = 'junk tray' if p >= 0.9 else ('review queue' if p >= 0.3 else 'inbox')
    print(f'email {name} {words}: P(junk) = {p:.3f} -> {route}')
