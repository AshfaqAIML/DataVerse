from tlib import t_p
# accuracy checks against known t-table facts
print("t=2.5 df=24 ->", round(t_p(2.5, 24), 4), "(expect ~0.0198)")
print("t=2.776 df=4 ->", round(t_p(2.776, 4), 4), "(expect ~0.050)")
print("t=2.045 df=29 ->", round(t_p(2.045, 29), 4), "(expect ~0.050)")
print("t=1.96 df=1000000 ->", round(t_p(1.96, 1000000), 4), "(expect ~0.05)")
print("t=3.0 df=8 ->", round(t_p(3.0, 8), 4))
print("t=5.0 df=7 ->", round(t_p(5.0, 7), 5))
print("t=3.873 df=5 ->", round(t_p(3.873, 5), 4))
