"""Number checks for sd-02 (What a p-Value Is - and Is Not)."""
import math

# ---- 1. t = 2.5, df = 24, two-sided p via the course's Simpson tail ----
def p_two(t, df):
    if df > 500:  # t is the bell to 4+ decimals here (sb-08's z)
        return math.erfc(abs(t) / math.sqrt(2))
    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))
    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)
    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3

def p_one(t, df):
    return p_two(t, df) / 2

print("=== t = 2.5, df = 24 ===")
print(f"two-sided p = {p_two(2.5, 24):.4f}")
print(f"one tail     = {p_one(2.5, 24):.4f}")

# ---- 2. scanner beep read backwards: Bayes with sb-04 machinery ----
print("\n=== scanner: catch 99%, carrier 1 in 2,000, false beep 2.5% ===")
P_carrier = 1 / 2000
catch, leak = 0.99, 0.025
p_carrier_given_beep = (catch * P_carrier) / (catch * P_carrier + leak * (1 - P_carrier))
print(f"P(carrier | beep) = {p_carrier_given_beep:.4f}")
print(f"P(belt    | beep) = {1 - p_carrier_given_beep:.4f}")

# room version: 200,000 passengers
print("\nroom of 200,000:")
print(f"  carriers: {200000 * P_carrier:.0f}, caught: {200000 * P_carrier * catch:.0f}")
print(f"  innocents: {200000 * (1 - P_carrier):.0f}, false beeps: {200000 * (1 - P_carrier) * leak:.0f}")
beeps = 200000 * P_carrier * catch + 200000 * (1 - P_carrier) * leak
print(f"  total beeps: {beeps:.0f}, belts among them: {200000 * (1 - P_carrier) * leak:.0f} = {200000 * (1 - P_carrier) * leak / beeps:.3f}")

# ---- 3. 1,000 pure-noise experiments: p-value shape under H0 ----
print("\n=== 1,000 pure-noise experiments (seed 7), n = 30, t-test ===")
import random
from statistics import stdev

def t_p_two(t, df):
    return p_two(abs(t), df)

random.seed(7)
ps = []
for _ in range(1000):
    xs = [random.gauss(0, 1) for _ in range(30)]
    xbar = sum(xs) / len(xs)
    s = stdev(xs)
    t = xbar / (s / math.sqrt(len(xs)))
    ps.append(t_p_two(t, 29))

buckets = [0] * 10
for p in ps:
    buckets[min(9, int(p * 10))] += 1
print("decile histogram (p in 0.0-0.1 .. 0.9-1.0):")
for i, b in enumerate(buckets):
    print(f"  {i/10:.1f}-{(i+1)/10:.1f}: {b:4d} {'#' * (b // 4)}")
flags = sum(1 for p in ps if p <= 0.05)
print(f"flags at 5%: {flags} of 1,000 = {flags/1000:.1%}")
print(f"smallest p: {min(ps):.4f}")
print(f"largest p:  {max(ps):.4f}")
below001 = sum(1 for p in ps if p <= 0.01)
print(f"flags at 1%: {below001} (budget 10)")

# ---- 4. tiny effect, huge n -> tiny p ----
print("\n=== tiny effect, huge n: 0.1 min on 6-min noise ===")
for n in (100, 2500, 40000):
    se = 6 / math.sqrt(n)
    t = 0.1 / se
    print(f"  n = {n:6,d}: SE = {se:.4f}, t = {t:.2f}, two-sided p = {p_two(t, n - 1):.6f}")

# ---- 5. quiz/exercise numbers: p = 0.049 vs p = 0.31 reading ----
print("\n=== p = 0.049 and p = 0.31 as data-statements ===")
print("p = 0.049: under H0, a distance this big happens 4.9% of the time (about 1 in 20)")
print("p = 0.31 : under H0, a distance this big happens 31% of the time (about 1 in 3)")

# ---- 6. the 2.5% misread backwards -> 1-p claim ----
print("\n=== misreading 3: 1 - p ===")
print("p = 0.03: '97% chance the effect is real' is FALSE; 1-p is not a probability of anything")
