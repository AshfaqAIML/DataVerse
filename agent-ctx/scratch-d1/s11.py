alpha, catch = 0.05, 0.80
for prior_real in (0.10, 0.50):
    p_sig = (1 - prior_real) * alpha + prior_real * catch
    p_real_given_sig = prior_real * catch / p_sig
    print(f"base rate of real effects: {prior_real:.0%}")
    print(f"  P(significant | null) = {alpha:.2f}   P(significant | real) = {catch:.2f}")
    print(f"  P(real | significant) = {prior_real:.2f} x {catch:.2f} / {p_sig:.3f} = {p_real_given_sig:.1%}")
    print(f"  -> {1 - p_real_given_sig:.0%} of the 'significant' results are null")
