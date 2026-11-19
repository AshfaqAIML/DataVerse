# forward chaining with specificity + recency + rule-order conflict resolution
RULES = [
    ("R1",  ["fever", "cough"],                  "influenza-likely"),
    ("R2",  ["influenza-likely", "body-aches"],  "influenza"),
    ("R3",  ["fever", "recent-travel", "rash"],  "tropical-screen"),
    ("R4",  ["tropical-screen"],                 "order-dengue-test"),
    ("R5",  ["influenza-likely"],                "rest-and-fluids"),
    ("R6",  ["fever", "rash"],                   "measles-screen"),
    ("R7",  ["order-dengue-test"],               "notify-public-health"),
    ("R8",  ["influenza"],                       "antiviral-considered"),
    ("R9",  ["fever"],                           "paracetamol-advised"),
    ("R10", ["measles-screen", "recent-travel"], "review-vaccination-history"),
]
FACTS = ["fever", "cough", "body-aches", "recent-travel", "rash"]

wm = dict.fromkeys(FACTS, 0)          # fact -> arrival index (initial facts all tie at 0)
fired = set()
cycle = 0
while True:
    cycle += 1
    matches = [(rid, conds) for rid, conds, _ in RULES
               if all(c in wm for c in conds) and rid not in fired]
    if not matches:
        break
    # strategy: specificity (more conditions), then recency (newest condition),
    # then rule-base order (max() returns the first maximal element)
    rid, conds = max(matches, key=lambda m: (len(m[1]), max(wm[c] for c in m[1])))
    _, _, conclusion = next(r for r in RULES if r[0] == rid)
    conflict = ", ".join(m[0] for m in matches)
    print(f"cycle {cycle}: conflict {{{conflict}}} -> fire {rid} => {conclusion}")
    wm[conclusion] = len(wm)
    fired.add(rid)
print(f"quiescence after {len(fired)} firings")
print("final working memory:", ", ".join(wm))
