RULES = [
    ("P1", ("leaves-yellow", "soil-soggy"), "overwatering"),
    ("P2", ("overwatering",), "reduce-watering"),
    ("P3", ("leaves-crispy", "soil-dry"), "underwatering"),
    ("P4", ("underwatering",), "increase-watering"),
    ("P5", ("overwatering", "leaves-crispy"), "check-drainage"),
]
FACTS = {"leaves-yellow", "soil-soggy", "leaves-crispy"}

wm, fired, cycle = set(FACTS), set(), 0
while True:
    cycle += 1
    matching = [r for r in RULES
                if r[0] not in fired
                and r[2] not in wm
                and all(c in wm for c in r[1])]
    if not matching:
        break
    for rid, conds, concl in matching:      # fire ALL matches, in rule order
        fired.add(rid)
        wm.add(concl)
        print(f"cycle {cycle}: fire {rid} -> {concl}")
print("final: " + ", ".join(sorted(wm)))
