junk = {'free': 0.45, 'meeting': 0.05, 'prize': 0.30}     # P(word | junk), 200 emails
honest = {'free': 0.05, 'meeting': 0.40, 'prize': 0.01}   # P(word | honest), 800 emails
num = 0.20
for w in ('free', 'meeting', 'prize'):
    num *= junk[w]
den = 0.80
for w in ('free', 'meeting', 'prize'):
    den *= honest[w]
print(f'junk column:    0.20 x 0.45 x 0.05 x 0.30 = {num:.5f}')
print(f'honest column:  0.80 x 0.05 x 0.40 x 0.01 = {den:.5f}')
print(f'P(junk | email) = {num:.5f} / ({num:.5f} + {den:.5f}) = {num / (num + den):.4f}')
odds = (0.20 / 0.80) * (0.45 / 0.05) * (0.05 / 0.40) * (0.30 / 0.01)
print(f'odds shortcut:  0.25 x 9 x 0.125 x 30 = {odds} -> {odds / (1 + odds):.4f}')
