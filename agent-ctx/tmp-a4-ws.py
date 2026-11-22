import statistics

# Two columns -- courier, minutes door to door. 80 rows = 80 cases (sa-01):
# the same 40 stops handed to each courier on one Tuesday (the like-for-like control).
DELIVERIES = [
    ("aeropost", 20), ("aeropost", 21), ("aeropost", 22), ("aeropost", 22),
    ("aeropost", 23), ("aeropost", 23), ("aeropost", 24), ("aeropost", 24),
    ("aeropost", 25), ("aeropost", 25), ("aeropost", 25), ("aeropost", 26),
    ("aeropost", 26), ("aeropost", 26), ("aeropost", 27), ("aeropost", 27),
    ("aeropost", 28), ("aeropost", 28), ("aeropost", 28), ("aeropost", 28),
    ("aeropost", 29), ("aeropost", 29), ("aeropost", 29), ("aeropost", 30),
    ("aeropost", 30), ("aeropost", 30), ("aeropost", 31), ("aeropost", 31),
    ("aeropost", 32), ("aeropost", 32), ("aeropost", 33), ("aeropost", 33),
    ("aeropost", 34), ("aeropost", 35), ("aeropost", 36), ("aeropost", 37),
    ("aeropost", 55), ("aeropost", 62), ("aeropost", 71), ("aeropost", 88),
    ("velocity", 24), ("velocity", 25), ("velocity", 26), ("velocity", 26),
    ("velocity", 27), ("velocity", 27), ("velocity", 27), ("velocity", 28),
    ("velocity", 28), ("velocity", 28), ("velocity", 29), ("velocity", 29),
    ("velocity", 29), ("velocity", 29), ("velocity", 30), ("velocity", 30),
    ("velocity", 30), ("velocity", 30), ("velocity", 30), ("velocity", 30),
    ("velocity", 31), ("velocity", 31), ("velocity", 31), ("velocity", 31),
    ("velocity", 32), ("velocity", 32), ("velocity", 32), ("velocity", 32),
    ("velocity", 33), ("velocity", 33), ("velocity", 33), ("velocity", 34),
    ("velocity", 34), ("velocity", 34), ("velocity", 35), ("velocity", 35),
    ("velocity", 36), ("velocity", 37), ("velocity", 38), ("velocity", 39),
]

def five_number(xs):
    xs = sorted(xs); n = len(xs); mid = n // 2
    med = xs[mid] if n % 2 else (xs[mid - 1] + xs[mid]) / 2
    lo, hi = (xs[:mid], xs[mid + 1:]) if n % 2 else (xs[:mid], xs[mid:])
    return xs[0], statistics.median(lo), med, statistics.median(hi), xs[-1]

def portrait(courier):
    xs = [m for c, m in DELIVERIES if c == courier]
    mn, q1, med, q3, mx = five_number(xs)
    iqr = q3 - q1
    lo_f, hi_f = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    flagged = sorted(m for m in xs if m < lo_f or m > hi_f)
    mean = statistics.mean(xs)
    shape = "tail runs right" if mean - med > 0.1 * iqr else "balanced"
    return {"n": len(xs), "mean": mean, "median": med, "sd": statistics.stdev(xs),
            "min": mn, "Q1": q1, "Q3": q3, "max": mx, "IQR": iqr,
            "lo_f": lo_f, "hi_f": hi_f, "flags": flagged, "shape": shape}

a, v = portrait("aeropost"), portrait("velocity")
print("THE ONE-PAGE DATA PORTRAIT - 80 deliveries, one Tuesday, the same 40 stops each")
print()
print(f"{'statistic':<12}{'AeroPost':>12}{'VeloCity':>12}")
ROWS = [("n", "g"), ("mean", ".1f"), ("median", "g"), ("sd", ".1f"), ("min", "g"),
        ("Q1", "g"), ("Q3", "g"), ("max", "g"), ("IQR", "g"), ("fence lo", "g"), ("fence hi", "g")]
for label, spec in ROWS:
    key = {"fence lo": "lo_f", "fence hi": "hi_f"}.get(label, label)
    print(f"{label:<12}{a[key]:>12{spec}}{v[key]:>12{spec}}")
a_list = ", ".join(str(m) for m in a["flags"]) or "none"
v_list = ", ".join(str(m) for m in v["flags"]) or "none"
print(f"{'flagged':<12}{len(a['flags']):>12}{len(v['flags']):>12}")
print(f"flagged times   AeroPost: {a_list}")
print(f"                VeloCity: {v_list}")
print(f"shape           AeroPost: {a['shape']}")
print(f"                VeloCity: {v['shape']}")
print()
print("VERDICT: sign VeloCity.")
print(f"Centre: its median gives up {v['median'] - a['median']:.1f} min ({v['median']:g} vs {a['median']:g}) - a real cost.")
print(f"Spread: middle half {v['IQR']:g} vs {a['IQR']:g} min, sd {v['sd']:.1f} vs {a['sd']:.1f},")
print(f"        and zero flagged stragglers against {len(a['flags'])} past the {a['hi_f']:g} fence")
print(f"        ({a_list} min - one delivery in ten).")
print(f"Shape: AeroPost's tail runs right (mean {a['mean']:.1f} > median {a['median']:g});")
print(f"       VeloCity's mean sits on its median ({v['mean']:.1f} ~ {v['median']:g}).")
print("Two minutes of typical speed are not worth late-delivery roulette.")
print("Caveat: this portrait describes one Tuesday - the wobble a single day carries,")
print("and the price per stop, get their honest numbers in Part C.")
