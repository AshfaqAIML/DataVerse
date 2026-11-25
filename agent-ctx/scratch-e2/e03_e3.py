# se-03 e3 check: the decision map (break-even probabilities)
def EL_delete(p, cost_fd=100): return (1 - p) * cost_fd
def EL_quar(p): return p * 2 + (1 - p) * 8
def EL_deliver(p): return p * 20
p_dq = 8 / 26          # deliver ties quarantine: 20p = 8 - 6p
p_kd = 92 / 94         # delete ties quarantine: 100(1-p) = 8 - 6p
fd = 6 / (2 / 3)       # at p = 1/3, false-delete cost that ties quarantine
print(f'deliver ties quarantine at P(spam) = {p_dq:.4f}')
print(f'delete ties quarantine at P(spam) = {p_kd:.4f}')
print(f'at P(spam) = 1/3, a false-delete cost of {fd:.0f} ties quarantine')
for p in (1/3, 0.5, 0.9):
    print(f'P(spam) = {p:.2f}: delete {EL_delete(p):6.1f}  quarantine {EL_quar(p):5.1f}  deliver {EL_deliver(p):5.1f}')
