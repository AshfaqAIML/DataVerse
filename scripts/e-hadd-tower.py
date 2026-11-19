"""h-max / h-add for the tower goal {on(C,B), on(B,A)} from the Sussman start."""

def make_move(x, y, z):
    pre = {f"on({x},{y})", f"clear({x})", f"clear({z})"}
    add = {f"on({x},{z})", f"clear({y})"} - {"clear(Table)"}
    delete = {f"on({x},{y})", f"clear({z})"} - {"clear(Table)"}
    return (f"move({x},{y},{z})", pre, add, delete)

SURFACES = ["A", "B", "C", "Table"]
OPS = {}
for x in ["A", "B", "C"]:
    for y in SURFACES:
        for z in SURFACES:
            if z != x and z != y:
                o = make_move(x, y, z)
                OPS[o[0]] = o

START = {"on(C,A)", "on(A,Table)", "on(B,Table)",
         "clear(C)", "clear(B)", "clear(Table)"}
GOAL = {"on(C,B)", "on(B,A)"}
INF = float("inf")
FACTS = ([f"on({a},{b})" for a in "ABC" for b in ["A", "B", "C", "Table"]]
         + [f"clear({c})" for c in ["A", "B", "C", "Table"]])
hmax = {p: (0 if p in START else INF) for p in FACTS}
hadd = dict(hmax)

changed = True
while changed:
    changed = False
    for name, (n, pre, add, dele) in OPS.items():
        if all(hmax[q] < INF for q in pre):
            c = 1 + max(hmax[q] for q in pre)
            for p in add:
                if c < hmax[p]:
                    hmax[p] = c
                    changed = True
        if all(hadd[q] < INF for q in pre):
            c = 1 + sum(hadd[q] for q in pre)
            for p in add:
                if c < hadd[p]:
                    hadd[p] = c
                    changed = True

print("goal {on(C,B), on(B,A)}: h-max =", max(hmax[p] for p in GOAL),
      "- h-add =", sum(hadd[p] for p in GOAL))
print("per fact:")
for p in sorted(GOAL):
    print(f"  {p}: h-max {hmax[p]}  h-add {hadd[p]}")
print("  clear(A): h-add", hadd["clear(A)"])
