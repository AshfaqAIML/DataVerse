"""Graphplan ground truth generator for Part E authoring (internal tool).

Logistics domain: 1 truck, packages, cities. Verifies every level's membership,
every mutex (with the rule that licenses it), level-off, backward extraction,
and the no-plan certificate instance. Run with python3; all output is the
machine's, never the author's.
"""
from itertools import combinations

# ---------------------------------------------------------------- domain

def make_logistics(cities, packages):
    """Ground operators for the delivery domain."""
    ops = []
    for p in packages:
        for c in cities:
            ops.append({
                "name": f"load({p},t,{c})",
                "pre": [f"At({p},{c})", f"At(t,{c})"],
                "add": [f"In({p},t)"],
                "del": [f"At({p},{c})"],
            })
            ops.append({
                "name": f"unload({p},t,{c})",
                "pre": [f"In({p},t)", f"At(t,{c})"],
                "add": [f"At({p},{c})"],
                "del": [f"In({p},t)"],
            })
    for c1 in cities:
        for c2 in cities:
            if c1 != c2:
                ops.append({
                    "name": f"drive(t,{c1},{c2})",
                    "pre": [f"At(t,{c1})"],
                    "add": [f"At(t,{c2})"],
                    "del": [f"At(t,{c1})"],
                })
    return ops


def noop(p):
    return {"name": f"noop({p})", "pre": [p], "add": [p], "del": []}


def interference(a, b):
    """Rule 1: one deletes the other's precondition or added effect."""
    return bool((set(a["del"]) & (set(b["pre"]) | set(b["add"]))) or
                (set(b["del"]) & (set(a["pre"]) | set(a["add"]))))


def build_graph(ops, init, verbose=False):
    """Grow the planning graph until it levels off; return levels + mutexes.

    Level alignment (the textbook convention):
      S_0 = init.  A_i = actions applicable at S_i (+ persistence no-ops).
      Action mutexes at A_i: interference, or competing needs against the
      proposition mutexes at S_i.  Proposition mutexes at S_{i+1}:
      every producer pair (drawn from A_i) is action-mutex at A_i.
    """
    levels = []
    S = set(init)
    pm = {}              # proposition mutexes at S (none at S_0)
    prev_am = None
    step = 0
    while True:
        acts = [o for o in ops if set(o["pre"]) <= S] + [noop(p) for p in sorted(S)]
        acts.sort(key=lambda a: a["name"])
        # action mutexes at A_i (competing needs uses pm at S_i)
        am = {}
        for a, b in combinations(acts, 2):
            if interference(a, b):
                am[frozenset((a["name"], b["name"]))] = "interference"
            else:
                if any(len({p, q}) == 2 and frozenset((p, q)) in pm
                       for p in a["pre"] for q in b["pre"]):
                    am[frozenset((a["name"], b["name"]))] = "competing needs"
        # proposition mutexes at the NEXT level S_{i+1}
        S_next = S | {p for a in acts for p in a["add"]}
        producers = {}
        for a in acts:
            for p in a["add"]:
                producers.setdefault(p, []).append(a["name"])
        pm_next = {}
        for p, q in combinations(sorted(S_next), 2):
            pairs = [(x, y) for x in producers.get(p, []) for y in producers.get(q, [])]
            if pairs and all(frozenset((x, y)) in am for x, y in pairs):
                pm_next[frozenset((p, q))] = pairs
        levels.append({"props": sorted(S), "actions": acts,
                       "propMutex": pm, "actMutex": am})
        leveled_off = (S_next == S and step > 0 and pm_next == pm and am == prev_am)
        if leveled_off or step > 12:
            return levels, leveled_off
        prev_am = am
        S, pm = S_next, pm_next
        step += 1


def mutex_report(levels, upto=None):
    """Human-readable dump of levels + mutex reasons for authoring."""
    out = []
    n = upto if upto is not None else len(levels)
    for i, lv in enumerate(levels[:n]):
        out.append(f"=== LEVEL {i}  S{i} = {{{', '.join(lv['props'])}}}")
        out.append(f"    A{i}: {len(lv['actions'])} actions")
        for a in lv["actions"]:
            out.append(f"      {a['name']:<24} pre={a['pre']} add={a['add']} del={a['del']}")
        if lv["actMutex"]:
            out.append(f"    action mutexes at A{i}:")
            for pair, why in sorted(lv["actMutex"].items(), key=lambda kv: sorted(kv[0])):
                out.append(f"      {sorted(pair)[0]}  X  {sorted(pair)[1]}   [{why}]")
        # prop mutexes at S_i were licensed by action mutexes at A_{i-1}
        if i > 0 and levels[i]["propMutex"]:
            out.append(f"    proposition mutexes at S{i} (via A{i-1}):")
            prev_am = levels[i - 1]["actMutex"]
            for pair, prs in sorted(levels[i]["propMutex"].items(), key=lambda kv: sorted(kv[0])):
                out.append(f"      {sorted(pair)[0]}  X  {sorted(pair)[1]}")
                for x, y in prs:
                    w = prev_am.get(frozenset((x, y)), "NOT-MUTEX")
                    out.append(f"          via {x} X {y}  [{w}]")
    return "\n".join(out)


def extract(levels, goal, trace=False):
    """Backward extraction with backtracking.

    Goals at S_i are covered by a non-mutex action set drawn from A_{i-1};
    the pass recurses on the union of the chosen actions' preconditions.
    Returns (level, plan) with plan[k] = actions at level k.
    """
    def go(i, goals):
        if i == 0:
            return [[]] if set(goals) <= set(levels[0]["props"]) else None
        producers = {}
        for a in levels[i - 1]["actions"]:   # actions that built S_i
            for p in a["add"]:
                if p in goals:
                    producers.setdefault(p, []).append(a)
        def pick(idx, chosen, subgoals):
            if idx == len(sorted(producers)):
                names = [a["name"] for a in chosen]
                for x, y in combinations(chosen, 2):
                    if frozenset((x["name"], y["name"])) in levels[i - 1]["actMutex"]:
                        return None
                rest = go(i - 1, subgoals)
                if rest is not None:
                    return [names] + rest
                return None
            p = sorted(producers)[idx]
            for a in producers[p]:
                if a not in chosen:
                    res = pick(idx + 1, chosen + [a], subgoals | set(a["pre"]))
                    if res is not None:
                        return res
            return None
        return pick(0, [], set())

    for i in range(len(levels)):
        if not set(goal) <= set(levels[i]["props"]):
            continue
        if any(len({p, q}) == 2 and frozenset((p, q)) in levels[i]["propMutex"]
               for p, q in combinations(sorted(goal), 2)):
            continue
        plan = go(i, set(goal))
        if plan is not None:
            return i, plan
    return None, None


# ------------------------------------------------------- the two instances

CITIES = ["C1", "C2"]
PKGS = ["p1", "p2"]
OPS = make_logistics(CITIES, PKGS)
INIT = ["At(t,C1)", "At(p1,C1)", "At(p2,C2)"]
GOAL = ["At(p1,C2)", "At(p2,C2)"]

print("#" * 70)
print("# INSTANCE A (solvable): init =", INIT, " goal =", GOAL)
print("#" * 70)
levels, off = build_graph(OPS, INIT)
print(f"levels built: {len(levels)}  leveled off: {off}")
print(mutex_report(levels))
print()
gi, plan = extract(levels, GOAL)
print(f"extraction: solvable at level {gi}")
for k, lvl in enumerate(plan):
    print(f"  level {k}: {[a for a in lvl if not a.startswith('noop')]}  (all: {lvl})")

# unsolvable certificate: one city, package must be at C1 and in the truck
OPS1 = make_logistics(["C1"], ["p1"])
INIT1 = ["At(t,C1)", "At(p1,C1)"]
GOAL1 = ["At(p1,C1)", "In(p1,t)"]
print()
print("#" * 70)
print("# INSTANCE B (no-plan certificate): init =", INIT1, " goal =", GOAL1)
print("#" * 70)
levels1, off1 = build_graph(OPS1, INIT1)
print(f"levels built: {len(levels1)}  leveled off: {off1}")
print(mutex_report(levels1))
gi1, plan1 = extract(levels1, GOAL1)
print(f"extraction result: level={gi1} plan={plan1}")
