"""Part A (data-analysis course) — every python snippet, run for real.

Outputs pasted verbatim into src/content/data-analysis/part-a.ts.
"""
import random

print("========== da-01: two questions, one table ==========")
orders = [("durian", 2), ("mangosteen", 1), ("durian", 3), ("banana", 12),
          ("durian", 2), ("mangosteen", 2), ("banana", 6)]
unique = sorted(set(p for p, _ in orders))
print("order counts:", {p: sum(1 for q, _ in orders if q == p) for p in unique})
print("units totals: ", {p: sum(u for q, u in orders if q == p) for p in unique})

print()
print("========== da-02: one number, four questions ==========")
sales = {"Jan": 4820, "Feb": 5110, "Mar": 4640}  # dollars per month
total = sum(sales.values())
print(f"descriptive:  Q1 sales = ${total:,}")
print(f"diagnostic:   Mar fell {(sales['Feb'] - sales['Mar']) / sales['Feb']:.1%} vs Feb")
print("predictive:   needs a model and named assumptions -- not made yet")
print("prescriptive: needs a decision, a cost table and an owner -- not made yet")

print()
print("========== da-03: mock the answer table ==========")
answer = [
    ["Sat", "$1,842", "+31% vs weekday avg", "KEEP"],
    ["Sun", "$1,204", "-15% vs weekday avg", "WATCH"],
]
print(f"{'day':4s} {'revenue':>8s} {'vs weekdays':>18s} {'call':>6s}")
for row in answer:
    print(f"{row[0]:4s} {row[1]:>8s} {row[2]:>18s} {row[3]:>6s}")

print()
print("========== da-04: two definitions of 'active' ==========")
week = [("ada", 5), ("bo", 1), ("cy", 3), ("dee", 0), ("eli", 1), ("fay", 2)]
active_2plus = [u for u, d in week if d >= 2]
active_any = [u for u, d in week if d >= 1]
print(f"definition A (2+ active days): {len(active_2plus)} users -> {active_2plus}")
print(f"definition B (any active day): {len(active_any)} users -> {active_any}")
print(f"same log, two universes: 3 vs 5 -- the definition IS the number")

print()
print("========== da-05: the four moves ==========")
wk1 = [410, 380, 402, 395, 611, 780, 705]
wk2 = [428, 371, 396, 404, 648, 812, 738]
print(f"1 COMPARE  : wk1 ${sum(wk1):,} vs wk2 ${sum(wk2):,} -> {(sum(wk2) - sum(wk1)) / sum(wk1):+.1%}")
wd = sum(wk1[:5] + wk2[:5])
we = sum(wk1[5:] + wk2[5:])
print(f"2 SEGMENT  : weekdays ${wd:,} over 10 days, weekends ${we:,} over 4 days")
print(f"            per-day: weekday ${wd / 10:.0f} vs weekend ${we / 4:.0f} -> {we / 4 / (wd / 10):.1f}x")
print("3 TREND    : day-over-day", " ".join(f"{(b - a) / a:+.0%}" for a, b in zip(wk1, wk2)))
print(f"4 BENCHMARK: two-week daily avg ${(sum(wk1) + sum(wk2)) / 14:.0f} vs market norm $560")

print()
print("========== da-06: the kitchen sink ==========")
random.seed(12)
before = [random.randint(22, 38) for _ in range(14)]
after = [random.randint(22, 38) for _ in range(14)]
slices = {
    "all 14 days": list(range(14)),
    "first half": list(range(7)),
    "second half": list(range(7, 14)),
    "weekday days": [0, 1, 2, 3, 4, 7, 8, 9, 10, 11],
    "weekend days": [5, 6, 12, 13],
    "odd-index days": list(range(1, 14, 2)),
}
print(f"{'slice':15s} {'before':>7s} {'after':>7s} {'lift':>8s}")
best_name, best_lift = "", 0.0
for name, idx in slices.items():
    b = sum(before[j] for j in idx) / len(idx)
    a = sum(after[j] for j in idx) / len(idx)
    lift = (a - b) / b
    print(f"{name:15s} {b:7.1f} {a:7.1f} {lift:+8.1%}")
    if abs(lift) > abs(best_lift):
        best_name, best_lift = name, lift
print(f"biggest 'effect': {best_name} at {best_lift:+.1%}")
print("the change did nothing by construction -- every lift above is slice luck")

print()
print("========== da-b1 exercise: counts vs units, new table ==========")
orders = [("mango", 4), ("durian", 1), ("mango", 3), ("mangosteen", 2), ("mango", 2)]
counts = {}
units = {}
for product, n in orders:
    counts[product] = counts.get(product, 0) + 1
    units[product] = units.get(product, 0) + n
print("order counts:", counts)
print("units totals: ", units)
print("most orders: mango (3 of 5)   most units: mango (9)")
print("but if durian sold for 10x, the revenue question flips -- always name the question first")

print()
print("========== da-b3 exercise: definition C (3+ days) ==========")
week = [("ada", 5), ("bo", 1), ("cy", 3), ("dee", 0), ("eli", 1), ("fay", 2)]
loyal = [u for u, d in week if d >= 3]
print(f"definition C (3+ active days): {len(loyal)} users -> {loyal}")

print()
print("========== da-i1 exercise: four moves, one week only ==========")
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
wk = [355, 340, 361, 348, 590, 744, 689]
print(f"total: ${sum(wk):,}")
wd, we = sum(wk[:5]), sum(wk[5:])
print(f"weekday per-day: ${wd / 5:.0f}   weekend per-day: ${we / 2:.0f}   weekend {we / 2 / (wd / 5):.1f}x")
print("day-over-day:", " ".join(f"{(b - a) / a:+.0%}" for a, b in zip(wk, wk[1:])))
print(f"vs market norm $560/day: overall ${(wd + we) / 7:.0f} -> {(wd + we) / 7 / 560 - 1:+.0%}")

print()
print("========== da-i3 exercise: two more slices ==========")
random.seed(12)
before = [random.randint(22, 38) for _ in range(14)]
after = [random.randint(22, 38) for _ in range(14)]
extra = {
    "even-index days": list(range(0, 14, 2)),
    "big days (>30 before)": [j for j in range(14) if before[j] > 30],
}
slices = {
    "all 14 days": list(range(14)),
    "first half": list(range(7)),
    "second half": list(range(7, 14)),
    "weekday days": [0, 1, 2, 3, 4, 7, 8, 9, 10, 11],
    "weekend days": [5, 6, 12, 13],
    "odd-index days": list(range(1, 14, 2)),
    **extra,
}
best_name, best_lift = "", 0.0
for name, idx in slices.items():
    b = sum(before[j] for j in idx) / len(idx)
    a = sum(after[j] for j in idx) / len(idx)
    lift = (a - b) / b
    if abs(lift) > abs(best_lift):
        best_name, best_lift = name, lift
    print(f"{name:20s} {b:7.1f} {a:7.1f} {lift:+8.1%}")
print(f"new biggest 'effect': {best_name} at {best_lift:+.1%}")

print()
print("========== da-a1 exercise: Fermi check ==========")
# guess from first principles: 3 staff x 2 coffees x $4.50 x 5 days
guess = 3 * 2 * 4.5 * 5
print(f"Fermi guess: 3 staff x 2 coffees x $4.50 x 5 days = ${guess:.2f}")
actual = sum([27.5, 24.0, 31.5, 22.0, 29.5, 84.0, 78.5])
print(f"actual week: ${actual:.2f}")
print(f"guess within {abs(guess - actual) / actual:.0%} of actual -- good enough to smell a typo")
print("a Fermi check catches order-of-magnitude errors before anyone else sees them")

print()
print("========== da-a4 exercise: metric definition card ==========")
metric = {
    "name": "Weekend stall revenue per open day",
    "numerator": "dollars taken at the stall, Sat + Sun",
    "denominator": "number of days the stall actually opened, Sat + Sun",
    "window": "rolling 4 weeks, refreshed Monday 9am",
    "population": "the riverside stall only (market stall excluded)",
}
print(f"METRIC: {metric['name']}")
print(f"  numerator   : {metric['numerator']}")
print(f"  denominator : {metric['denominator']}")
print(f"  window      : {metric['window']}")
print(f"  population  : {metric['population']}")

print()
print("========== project: the question brief ==========")
ask = "Are people happy with our new delivery schedule?"
brief = {
    "decision": "keep, tweak or revert the schedule on Nov 30",
    "question": "did on-time deliveries rise after the Oct 6 change, enough to matter?",
    "metric": "on-time rate = on-time orders / delivered orders, per week",
    "plan": "compare 4 weeks before vs after; no subgroup slicing until the topline is read",
    "honesty": "if the rate moved less than 2pp, say 'no detectable change'",
}
print("STAKEHOLDER ASK:", ask)
print()
for k, v in brief.items():
    print(f"{k:9s}: {v}")
