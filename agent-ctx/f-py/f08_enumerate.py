# The alarm network, canonical numbers (f-07):
# P(B)=0.001, P(E)=0.002, P(A|B,E)=0.95, P(A|B,~E)=0.94,
# P(A|~B,E)=0.29, P(A|~B,~E)=0.001,
# P(J|A)=0.90, P(J|~A)=0.05, P(M|A)=0.70, P(M|~A)=0.01
P_B, P_E = 0.001, 0.002
P_A_BE = {(True, True): 0.95, (True, False): 0.94,
          (False, True): 0.29, (False, False): 0.001}
P_J_A = {True: 0.90, False: 0.05}
P_M_A = {True: 0.70, False: 0.01}

def branch(b):
    """Sum over the hidden E and A: returns P(b, j=true, m=true)."""
    total = 0.0
    for e in (True, False):
        p_e = P_E if e else 1 - P_E
        for a in (True, False):
            p_a = P_A_BE[(b, e)] if a else 1 - P_A_BE[(b, e)]
            term = (p_e * p_a * P_J_A[a] * P_M_A[a])
            tag = f"{' E' if e else '~E'} {'A' if a else '~A'}"
            print(f"  {'B ' if b else '~B'} {tag}: {term:.8f}")
            total += term
    weight = P_B if b else 1 - P_B
    return weight * total

print("burglary branch, P(B) x sum over E, A:")
t = branch(True)
print(f"  x 0.001  ->  P(B, j, m)  = {t:.8f}")
print("no-burglary branch, P(~B) x sum over E, A:")
f = branch(False)
print(f"  x 0.999  ->  P(~B, j, m) = {f:.8f}")
print(f"P(j, m)    = {t + f:.8f}")
print(f"P(B | j, m) = {t:.8f} / {t + f:.8f} = {t / (t + f):.4f}")
print(f"P(~B | j, m) = {f / (t + f):.4f}")
