"""The STRIPS operator calculus, applied one action at a time."""

BLOCKS = ["A", "B", "C"]

def operators():
    """The four blocks-world operator templates, grounded over 3 blocks."""
    ops = []
    for x in BLOCKS:
        ops.append((f"pickup({x})",
                    {f"OnT({x})", f"Clear({x})", "ArmEmpty"},
                    {f"Holding({x})"},
                    {f"OnT({x})", f"Clear({x})", "ArmEmpty"}))
        ops.append((f"putdown({x})",
                    {f"Holding({x})"},
                    {f"OnT({x})", f"Clear({x})", "ArmEmpty"},
                    {f"Holding({x})"}))
        for y in BLOCKS:
            if x != y:
                ops.append((f"stack({x},{y})",
                            {f"Holding({x})", f"Clear({y})"},
                            {f"On({x},{y})", "ArmEmpty", f"Clear({x})"},
                            {f"Holding({x})", f"Clear({y})"}))
                ops.append((f"unstack({x},{y})",
                            {f"On({x},{y})", f"Clear({x})", "ArmEmpty"},
                            {f"Holding({x})", f"Clear({y})"},
                            {f"On({x},{y})", f"Clear({x})", "ArmEmpty"}))
    return ops

OPS = operators()

def next_state(s, name):
    """STRIPS semantics: the operator's preconditions, then delete, then add."""
    for n, pre, add, dlt in OPS:
        if n == name:
            if not pre <= s:
                return None                     # precondition failure
            return frozenset((s - dlt) | add)
    raise KeyError(name)

def show(s):
    return "{" + ", ".join(sorted(s)) + "}"

INIT = frozenset({"On(A,C)", "OnT(B)", "OnT(C)", "Clear(A)", "Clear(B)", "ArmEmpty"})
GOAL = {"On(A,B)", "On(B,C)"}

print("start:", show(INIT))
print("pickup(B) ->", show(next_state(INIT, "pickup(B)")))
print("pickup(A) ->", next_state(INIT, "pickup(A)"), "(A is not on the table)")

PLAN = ["unstack(A,C)", "putdown(A)", "pickup(B)",
        "stack(B,C)", "pickup(A)", "stack(A,B)"]
s = INIT
for step, a in enumerate(PLAN, 1):
    s = next_state(s, a)
    print(f"{step}. {a:<14} -> {show(s)}")
print("goal achieved:", GOAL <= s)
