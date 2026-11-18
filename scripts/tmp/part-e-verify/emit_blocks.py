"""Emit authoring-ready JSON for the Part E planningGraph blocks + reports."""
import json
import re
from itertools import combinations
import graphplan as g   # noqa: E402  (runs its prints once; we rebuild below)

def rebuild(cities, packages, init):
    ops = g.make_logistics(cities, packages)
    return g.build_graph(ops, init)

def reason_for(pair_via, level):
    """One short rule citation for a prop mutex, from its via-pairs."""
    # pair_via: list of (x, y, why) - pick the most instructive citation
    return pair_via

def block(levels, upto, mutex_levels, leveled_off, title, reading, caption):
    out = {"title": title, "levels": [], "mutexProps": [],
           "leveledOff": leveled_off, "reading": reading, "caption": caption}
    for i in range(upto):
        lv = levels[i]
        acts = []
        for a in lv["actions"]:
            entry = {"name": a["name"], "pre": a["pre"], "add": a["add"]}
            mw = sorted(other for pair in lv["actMutex"]
                        for other in [sorted(pair)[1] if sorted(pair)[0] == a["name"] else None]
                        if other and (a["name"] in pair))
            if mw:
                entry["mutexWith"] = mw
            acts.append(entry)
        out["levels"].append({"propositions": lv["props"], "actions": acts})
    for i in mutex_levels:
        lv = levels[i]
        prev_am = levels[i - 1]["actMutex"] if i > 0 else {}
        for pair, vias in sorted(lv["propMutex"].items(), key=lambda kv: sorted(kv[0])):
            p, q = sorted(pair)
            why = []
            for x, y in vias:
                w = prev_am.get(frozenset((x, y)), "?")
                why.append(f"{x} X {y} [{w}]")
            out["mutexProps"].append({"level": i, "a": p, "b": q,
                                      "reason": "; ".join(why)})
    return out

# ---- Instance A (solvable)
OPS_A = g.make_logistics(["C1", "C2"], ["p1", "p2"])
levels_A, off_A = g.build_graph(OPS_A, ["At(t,C1)", "At(p1,C1)", "At(p2,C2)"])
print("### action-mutex counts per level (A):",
      [len(l["actMutex"]) for l in levels_A])
print("### prop-mutex counts per level (A):",
      [len(l["propMutex"]) for l in levels_A])

blk_e05 = block(levels_A, 3, [1], False,
                "E-05 display", "", "")
blk_e06 = block(levels_A, 3, [1, 2], False,
                "E-06 display", "", "")

# ---- Instance B (certificate)
OPS_B = g.make_logistics(["C1"], ["p1"])
levels_B, off_B = g.build_graph(OPS_B, ["At(t,C1)", "At(p1,C1)"])
print("### action-mutex counts per level (B):",
      [len(l["actMutex"]) for l in levels_B])
blk_cert = block(levels_B, 3, [1, 2], True, "Certificate display", "", "")

with open("blocks.json", "w") as f:
    json.dump({"e05": blk_e05, "e06": blk_e06, "cert": blk_cert}, f, indent=1)
print("wrote blocks.json")

# quick summaries for authoring
def summ(blk, which):
    print(f"--- {which} ---")
    for i, lv in enumerate(blk["levels"]):
        print(f"  level {i}: props={lv['propositions']}")
        print(f"    actions ({len(lv['actions'])}): {[a['name'] for a in lv['actions']]}")
    for m in blk["mutexProps"]:
        print(f"  mutex S{m['level']}: {m['a']} X {m['b']}")

summ(blk_e05, "e05 (mutex taste at S1)")
summ(blk_e06, "e06 (full marking S1+S2)")
summ(blk_cert, "certificate")
