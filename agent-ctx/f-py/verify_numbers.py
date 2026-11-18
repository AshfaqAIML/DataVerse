# One-off verification of every remaining number quoted in Part F prose.

# --- f-05: fair die -------------------------------------------------------
S = range(1, 7)
A = {2, 4, 6}          # even
B = {4, 5, 6}          # at least 4
print("die P(A)=", len(A) / 6, " P(B)=", len(B) / 6,
      " P(A&B)=", len(A & B) / 6, " P(A|B)=", len(A & B) / len(B),
      " P(A|B)=", len(A & B) / 6 / (len(B) / 6))
print("die P(AuB)=", len(A | B) / 6, " check:", 1/2 + 1/2 - 1/3)
D3 = {3, 6}            # divisible by 3
print("exercise: P(div3|even)=", len(D3 & A) / len(A), " P(even|div3)=", len(D3 & A) / len(D3),
      " P(div3)=", len(D3) / 6)

# --- f-06 exercises -------------------------------------------------------
def bayes(prior, sens, fpr):
    return sens * prior / (sens * prior + fpr * (1 - prior))
p10 = bayes(0.10, 0.99, 0.05)
print("10% prevalence: P(D|+) =", p10)
# positive then negative
odds_after_plus = (0.01 / 0.99) * (0.99 / 0.05)
odds_after_neg = odds_after_plus * (0.01 / 0.95)
print("after + then -: odds =", odds_after_neg, " P =", odds_after_neg / (1 + odds_after_neg))

# --- f-04 exercise --------------------------------------------------------
def cf_combine(a, b):
    return a + b * (1 - a)
print("CF combine(0.5, 0.5) =", cf_combine(0.5, 0.5), " chain 0.5*0.5 =", 0.25)

# --- f-07 alarm-net side numbers ------------------------------------------
P_B, P_E = 0.001, 0.002
P_A_BE = {(True, True): 0.95, (True, False): 0.94,
          (False, True): 0.29, (False, False): 0.001}
P_J_A = {True: 0.90, False: 0.05}
P_M_A = {True: 0.70, False: 0.01}

def joint(b, e, a, j, m):
    p = (P_B if b else 1 - P_B) * (P_E if e else 1 - P_E)
    p *= P_A_BE[(b, e)] if a else 1 - P_A_BE[(b, e)]
    p *= P_J_A[j] * P_M_A[m]
    return p

pA = sum(joint(b, e, True, True, True) for b in (True, False) for e in (True, False))
print("P(A) =", pA, " one night in", round(1 / pA))
p_jm = sum(joint(b, e, a, True, True)
           for b in (True, False) for e in (True, False) for a in (True, False))
print("P(j, m) =", p_jm, " one night in", round(1 / p_jm))
# P(B | A): marginalize E
num = sum(joint(True, e, True, True, True) for e in (True, False))
print("P(B | A) =", num / pA)
# P(B | A, E): both alarm and earthquake observed
n2 = joint(True, True, True, True, True)
d2 = n2 + joint(False, True, True, True, True)
print("P(B | A, E) =", n2 / d2)
# P(A | j, m)
n3 = sum(joint(b, e, True, True, True) for b in (True, False) for e in (True, False))
print("P(A | j, m) =", n3 / p_jm)
# exact posterior digits
t = sum(joint(True, e, a, True, True) for e in (True, False) for a in (True, False))
f = sum(joint(False, e, a, True, True) for e in (True, False) for a in (True, False))
print("P(B | j, m) =", repr(t / (t + f)))
# alarm explained by burglary vs other causes
pb_a = sum(joint(True, e, True, True, True) for e in (True, False))
pn_a = sum(joint(False, e, True, True, True) for e in (True, False))
print("alarm from burglary:", pb_a, " alarm from other causes:", pn_a,
      " ratio:", pn_a / pb_a)

# --- f-06: odds form numbers for the display text -------------------------
print("medical test exact: 0.0099/0.0594 =", 0.0099 / 0.0594)
print("cab exact: 0.12/0.29 =", 0.12 / 0.29)
