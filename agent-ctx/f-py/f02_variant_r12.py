from dataclasses import dataclass

@dataclass(frozen=True)
class Rule:
    rid: str
    conditions: tuple
    conclusion: str

RULES = [
    Rule("R1",  ("fever", "headache", "stiff-neck"), "suspected-meningitis"),
    Rule("R2",  ("suspected-meningitis",), "triage-emergency"),
    Rule("R3",  ("fever", "rash", "recent-travel"), "suspected-tropical-disease"),
    Rule("R4",  ("suspected-tropical-disease",), "triage-urgent"),
    Rule("R5",  ("bleeding", "pale", "dizzy"), "shock-risk"),
    Rule("R6",  ("shock-risk",), "triage-emergency"),
    Rule("R7",  ("triage-emergency",), "notify-physician-now"),
    Rule("R8",  ("fever", "rash", "recent-travel", "muscle-pain"), "suspected-dengue"),
    Rule("R9",  ("suspected-dengue", "severe-abdominal-pain"), "triage-emergency"),
    Rule("R10", ("fever", "muscle-pain"), "consider-flu"),
    Rule("R11", ("consider-flu", "symptoms-over-5-days"), "triage-routine"),
    Rule("R12", ("fever", "recent-travel"), "test-for-malaria"),
]

def specificity(rule):
    # most conditions first; ties broken by lower rule number
    return (len(rule.conditions), -int(rule.rid[1:]))

def forward_chain(facts, rules, choose):
    wm = set(facts)
    fired, order = set(), []
    cycle = 0
    while True:
        cycle += 1
        conflict = [r for r in rules
                    if r.rid not in fired
                    and r.conclusion not in wm
                    and all(c in wm for c in r.conditions)]
        if not conflict:
            break
        pick = choose(conflict)
        print(f"cycle {cycle}  conflict set: {' '.join(r.rid for r in conflict)}"
              f"  ->  fire {pick.rid} (specificity {len(pick.conditions)})")
        wm.add(pick.conclusion)
        fired.add(pick.rid)
        order.append(pick.rid)
        print(f"  + {pick.conclusion}")
    print(f"fixpoint after {len(order)} firings")
    print("firing order: " + " -> ".join(order))
    print("final working memory: " + ", ".join(sorted(wm)))
    return order

FACTS = {"fever", "rash", "recent-travel", "muscle-pain"}
forward_chain(FACTS, RULES, lambda cs: max(cs, key=specificity))
