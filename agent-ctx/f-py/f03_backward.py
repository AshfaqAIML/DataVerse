RULES = [
    ("R1",  ("fever", "headache", "stiff-neck"), "suspected-meningitis"),
    ("R2",  ("suspected-meningitis",), "triage-emergency"),
    ("R3",  ("fever", "rash", "recent-travel"), "suspected-tropical-disease"),
    ("R4",  ("suspected-tropical-disease",), "triage-urgent"),
    ("R5",  ("bleeding", "pale", "dizzy"), "shock-risk"),
    ("R6",  ("shock-risk",), "triage-emergency"),
    ("R7",  ("triage-emergency",), "notify-physician-now"),
    ("R8",  ("fever", "rash", "recent-travel", "muscle-pain"), "suspected-dengue"),
    ("R9",  ("suspected-dengue", "severe-abdominal-pain"), "triage-emergency"),
    ("R10", ("fever", "muscle-pain"), "consider-flu"),
    ("R11", ("consider-flu", "symptoms-over-5-days"), "triage-routine"),
]

ASKABLE = {
    "fever", "headache", "stiff-neck", "rash", "recent-travel",
    "muscle-pain", "severe-abdominal-pain", "bleeding", "pale",
    "dizzy", "symptoms-over-5-days",
}

def consult(goal, record):
    """Prove `goal` against `record`, printing WHY on every ask."""
    known, proof = set(), {}          # fresh state per consult
    pad = lambda d: "  " * d

    def prove(g, stack, d):
        if g in known:
            print(f"{pad(d)}= {g} (already established)")
            return True
        if g in ASKABLE:
            why = " <- ".join(goal for goal, _ in stack) or "the top-level goal"
            ans = record.get(g, "no")
            print(f"{pad(d)}? {g}   why: {why}   answer: {ans}")
            if ans == "yes":
                known.add(g)
            return ans == "yes"
        for rid, conds, concl in RULES:
            if concl != g:
                continue
            print(f"{pad(d)}try {rid} for {g}")
            if all(prove(c, stack + [(g, rid)], d + 1) for c in conds):
                known.add(g)
                proof[g] = (rid, conds)
                print(f"{pad(d)}{rid} established {g}")
                return True
            print(f"{pad(d)}{rid} failed")
        return False

    ok = prove(goal, [], 0)
    print(f"result: {goal} {'PROVEN' if ok else 'NOT PROVEN'}")
    return proof if ok else None

def how(goal, proof, d=0):
    """Print the rule trace that established `goal`."""
    pad = "  " * d
    if goal not in proof:
        print(f"{pad}{goal} (fact reported by the clinician)")
        return
    rid, conds = proof[goal]
    print(f"{pad}{goal} <- {rid}, which needed {', '.join(conds)}")
    for c in conds:
        how(c, proof, d + 1)

print("consult 1: the trauma patient")
proof = consult("notify-physician-now",
                {"bleeding": "yes", "pale": "yes", "dizzy": "yes"})
print()
if proof:
    print("HOW notify-physician-now:")
    how("notify-physician-now", proof)

print()
print("consult 2: the returning traveller")
consult("triage-emergency",
        {"fever": "yes", "rash": "yes", "recent-travel": "yes",
         "muscle-pain": "yes"})
