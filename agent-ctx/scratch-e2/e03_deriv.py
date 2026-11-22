# se-03 derivation check: posterior odds 1:4 x LR 2 -> 1:2; loss table ELs
from fractions import Fraction as F
prior_odds = F(1, 4)          # 20% junk in the review queue
LR = F(40, 100) / F(20, 100)  # signal rates 40% junk vs 20% honest
post_odds = prior_odds * LR
p_junk = post_odds / (1 + post_odds)
print(f'posterior odds {post_odds} -> P(junk) = {p_junk} = {float(p_junk):.4f}')
delete  = p_junk * F(0) + (1 - p_junk) * F(100)
quar    = p_junk * F(2) + (1 - p_junk) * F(8)
deliver = p_junk * F(20) + (1 - p_junk) * F(0)
print(f'delete EL      = {delete}  = {float(delete):.4f}')
print(f'quarantine EL  = {quar}  = {float(quar):.4f}')
print(f'deliver EL     = {deliver}  = {float(deliver):.4f}')
print(f'quarantine beats deliver by {float(deliver - quar):.4f} cost units')
