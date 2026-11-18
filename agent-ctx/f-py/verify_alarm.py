# Correct joint for the alarm network: P(b,e,a,j,m) = P(b)P(e)P(a|b,e)P(j|a)P(m|a)
P_B, P_E = 0.001, 0.002
P_A_BE = {(True, True): 0.95, (True, False): 0.94,
          (False, True): 0.29, (False, False): 0.001}
P_J_A = {True: 0.90, False: 0.05}
P_M_A = {True: 0.70, False: 0.01}

def joint(b, e, a, j, m):
    p = (P_B if b else 1 - P_B) * (P_E if e else 1 - P_E)
    p *= P_A_BE[(b, e)] if a else 1 - P_A_BE[(b, e)]
    p *= P_J_A[a] if j else 1 - P_J_A[a]
    p *= P_M_A[a] if m else 1 - P_M_A[a]
    return p

BOTH = (True, False)
pA = sum(joint(b, e, True, j, m)
         for b in BOTH for e in BOTH for j in BOTH for m in BOTH)
p_jm = sum(joint(b, e, a, True, True)
           for b in BOTH for e in BOTH for a in BOTH)
print("P(A)      =", pA, " (one night in", round(1 / pA), ")")
print("P(j, m)   =", p_jm, " (one night in", round(1 / p_jm), ")")
print("P(A|j,m)  =", sum(joint(b, e, True, True, True)
                         for b in BOTH for e in BOTH) / p_jm)
t = sum(joint(True, e, a, True, True) for e in BOTH for a in BOTH)
f = sum(joint(False, e, a, True, True) for e in BOTH for a in BOTH)
print("P(B|j,m)  =", repr(t / (t + f)))
print("P(B|A)    =", sum(joint(True, e, True, True, True) for e in BOTH)
      / sum(joint(b, e, True, True, True) for b in BOTH for e in BOTH))
print("P(B|A,E)  =", joint(True, True, True, True, True) /
      (joint(True, True, True, True, True) + joint(False, True, True, True, True)))
burg = P_B * (P_E * P_A_BE[(True, True)] + (1 - P_E) * P_A_BE[(True, False)])
other = (1 - P_B) * (P_E * P_A_BE[(False, True)] + (1 - P_E) * P_A_BE[(False, False)])
print("alarm-causing: burglary", burg, " other causes", other, " ratio", other / burg)
