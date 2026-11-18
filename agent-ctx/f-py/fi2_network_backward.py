RULES = [
    ("N1", ("no-link-light", "cable-seated"), "cable-faulty"),
    ("N2", ("cable-faulty",), "replace-cable"),
    ("N3", ("link-light-on", "ping-gateway-ok"), "lan-ok"),
    ("N4", ("lan-ok", "internet-down"), "dns-suspected"),
    ("N5", ("dns-suspected",), "flush-dns"),
    ("N6", ("internet-down", "wifi-auth-failed"), "check-wifi-credentials"),
    ("N7", ("dns-suspected", "ping-8.8.8.8-ok"), "dns-only-problem"),
]
FACTS = {"link-light-on", "ping-gateway-ok", "internet-down"}

def prove(goal, known, depth=0):
    pad = "  " * depth
    if goal in known:
        print(f"{pad}= {goal} (known)")
        return True
    if goal in FACTS:
        known.add(goal)
        print(f"{pad}= {goal} (fact)")
        return True
    for rid, conds, concl in RULES:
        if concl != goal:
            continue
        print(f"{pad}try {rid} for {goal}")
        if all(prove(c, known, depth + 1) for c in conds):
            known.add(goal)
            print(f"{pad}{rid} proved {goal}")
            return True
        print(f"{pad}{rid} failed")
    return False

known = set()
ok = prove("flush-dns", known)
print("VERDICT:", "PROVEN" if ok else "NOT PROVEN")
