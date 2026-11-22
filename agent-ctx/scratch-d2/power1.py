from math import erf, sqrt
def phi(x): return 0.5*(1+erf(x/sqrt(2)))

# --- Example 1: power-plan the stress study ---
dz_obs = 5.2/5.3572
dz_thr = 4.0/5.3572
print(f"observed d_z = 5.2/5.36 = {dz_obs:.3f}")
print(f"threshold d_z = 4.0/5.36 = {dz_thr:.3f}")
print(f"envelope n = (2.8/{dz_thr:.3f})^2 = {(2.8/dz_thr)**2:.2f} -> 15 pairs")
# power of the ACTUAL n=5 study at its own observed effect (z approx)
lam5 = dz_obs*sqrt(5)
print(f"sd-03 study: lambda = {dz_obs:.3f}*sqrt(5) = {lam5:.2f}; t*(4)=2.776")
print(f"  z-approx power = Phi({lam5:.2f}-2.776) = {phi(lam5-2.776):.3f}")
