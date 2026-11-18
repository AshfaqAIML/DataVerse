# A small sprinkler network: C -> S, C -> R, S -> W, R -> W
# Query: P(Rain | Wet = true), hidden variables Cloudy and Sprinkler.
P_C = 0.3
P_S_C = {True: 0.05, False: 0.50}    # the sprinkler rarely runs before rain
P_R_C = {True: 0.80, False: 0.10}    # rain is likely only when cloudy
P_W = {(True, True): 0.99, (True, False): 0.90,
       (False, True): 0.90, (False, False): 0.03}   # keyed by (rain, sprinkler)

def branch(rain):
    total = 0.0
    for c in (True, False):
        p_c = P_C if c else 1 - P_C
        for s in (True, False):
            p_s = P_S_C[c] if s else 1 - P_S_C[c]
            p_r = P_R_C[c] if rain else 1 - P_R_C[c]
            term = p_c * p_s * p_r * P_W[(rain, s)]
            print(f"  C={'t' if c else 'f'} S={'t' if s else 'f'}: {term:.5f}")
            total += term
    return total

print("P(R) x sum over hidden C, S:")
pw_r = branch(True)
print("P(~R) x sum over hidden C, S:")
pw_nr = branch(False)
print(f"P(R, W)  = {pw_r:.5f}")
print(f"P(~R, W) = {pw_nr:.5f}")
print(f"P(R | W) = {pw_r:.5f} / {pw_r + pw_nr:.5f} = {pw_r / (pw_r + pw_nr):.4f}")
