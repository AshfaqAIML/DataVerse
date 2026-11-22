from math import sqrt, ceil

# Example 1: dark mode, 248 of 400 sessions
p, n, z = 248/400, 400, 1.96
se = sqrt(p*(1-p)/n)
m = z*se
print("EX1: p-hat =", p, "SE =", round(se,4), "margin =", round(m,4))
print("    interval: (%.1f%%, %.1f%%)" % ((p-m)*100, (p+m)*100))

# Example 2: council planning +-4 worst case, then observed 0.22
for pts in (0.04, 0.03, 0.02, 0.01):
    raw = (z/pts)**2 * 0.25
    print(f"EX2: +- {pts*100:.0f} pts worst case: raw {raw:.2f} -> ceil {ceil(raw)}")
p_obs = 0.22
raw22 = (z/0.04)**2 * p_obs*(1-p_obs)
print("EX2: at p=0.22, +-4 pts: raw", round(raw22,2), "-> ceil", ceil(raw22))

# beginner exercise: 340 of 500
p, n = 340/500, 500
se = sqrt(p*(1-p)/n); m = z*se
print("E1: p-hat", p, "SE", round(se,6), "margin", round(m,6), "interval (%.1f%%, %.1f%%)" % ((p-m)*100,(p+m)*100))

# intermediate: +-2 worst case and at p=0.10
print("E2: worst case +-2:", (z/0.02)**2*0.25, "->", ceil((z/0.02)**2*0.25))
print("E2: p=0.10 +-2:", (z/0.02)**2*0.09, "->", ceil((z/0.02)**2*0.09))

# advanced rare event
p, n = 0.02, 100
se = sqrt(p*(1-p)/n); m = z*se
print("E3: rare p=0.02 n=100: SE", round(se,4), "interval (%.2f%%, %.2f%%)" % ((p-m)*100,(p+m)*100))
n_need = (z/0.005)**2*p*(1-p)
print("E3: n for +-0.5 pts at p=0.02: raw", round(n_need,1), "->", ceil(n_need), "expected successes", ceil(n_need)*0.02)
# margin at n=1000 and n=100
for nn in (100, 1000):
    print("poll n=", nn, "margin", round(z*sqrt(0.25/nn)*100, 2), "pts")
