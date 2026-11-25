"""Exact snippet verification for sd-02."""
import math, random
from statistics import stdev

print("=== programming snippet ===")

def p_two(t, df):
    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))
    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)
    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3
random.seed(245)  # a thousand worlds where the boring default is TRUE
buckets, flags, smallest = [0] * 10, 0, 1.0
for _ in range(1000):
    xs = [random.gauss(0, 1) for _ in range(30)]      # pure noise: no effect anywhere
    xbar, s = sum(xs) / 30, stdev(xs)
    p = p_two(abs(xbar / (s / 30 ** 0.5)), 29)         # sd-01's statistic, honestly priced
    buckets[min(9, int(p * 10))] += 1
    flags += p <= 0.05
    smallest = min(smallest, p)
print("p-deciles across 1,000 pure-noise runs:", buckets)
print(f"flags at the 5% bar: {flags} of 1,000 (long-run budget: 50)")
print(f"smallest p: {smallest:.4f} -- 'highly significant', manufactured by nothing")

print()
print("=== example 1 check (t = 2.5, df = 24) ===")
one = p_two(2.5, 24) / 2
print(f"one tail of t(24) beyond 2.5: {one:.4f}")
print(f"two-sided p = 2 x {one:.4f} = {p_two(2.5, 24):.4f}")

print()
print("=== example 2 check (6-second effect, three n) ===")
def p_huge(t):  # by df in the hundreds the fat tail has faded into sb-08's bell
    return math.erfc(t / math.sqrt(2))
effect, sd = 0.1, 6.0
for n in (100, 2_500, 40_000):
    se = sd / math.sqrt(n)
    t = effect / se
    p = p_two(t, n - 1) if n <= 500 else p_huge(t)
    print(f"n = {n:6,}: SE = {se:.4f}, t = {t:.2f}, two-sided p = {p:.4f}")

print()
print("=== intermediate exercise check (0.5 min on 6-min noise) ===")
for n in (50, 1_000):
    se = 6.0 / math.sqrt(n)
    t = 0.5 / se
    p = p_two(t, n - 1) if n <= 500 else p_huge(t)
    print(f"n = {n:5,}: SE = {se:.4f}, t = {t:.3f}, two-sided p = {p:.4f}")

print()
print("=== advanced exercise check (scanner Bayes) ===")
P_armed, catch, leak = 1 / 2000, 0.99, 0.025
p_beep = catch * P_armed + leak * (1 - P_armed)
p_armed = catch * P_armed / p_beep
print(f"P(beep) = {p_beep:.4f}")
print(f"P(armed | beep) = {p_armed:.4f}")
print(f"P(belt  | beep) = {1 - p_armed:.4f}")
