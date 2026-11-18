print("=== b-04: tic-tac-toe counts: distinct legal positions + leaves (complete games) ===")
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
def winner(b):
    for i,j,k in LINES:
        if b[i] != '.' and b[i]==b[j]==b[k]: return b[i]
    return 'D' if '.' not in b else None
seen = set(); leaves = 0
def walk(b, to_move):
    global leaves
    seen.add(b)
    w = winner(b)
    if w is not None:
        leaves += 1
        return
    for i,c in enumerate(b):
        if c=='.':
            walk(b[:i]+to_move+b[i+1:], 'O' if to_move=='X' else 'X')
walk(".........", 'X')
print("  distinct reachable positions (as boards incl. terminal):", len(seen))
print("  leaves (complete games):", leaves)

print()
print("=== b-06 text claim: canonical tree with D's leaves reordered (2, 5, 14) ===")
INF = float("inf")
leaves_seen = []
def ab(idx, alpha, beta):
    if idx[0] == "leaf":
        leaves_seen.append(idx[1]); return idx[1]
    kind, kids = idx
    a, b = alpha, beta
    v = -INF if kind=="max" else INF
    for k in kids:
        cv = ab(k, a, b)
        if kind=="max":
            v = max(v,cv); a = max(a,v)
            if v >= b: return v
        else:
            v = min(v,cv); b = min(b,v)
            if v <= a: return v
    return v
tree = ("max", [("min",[("leaf",3),("leaf",12),("leaf",8)]),
                ("min",[("leaf",2),("leaf",4),("leaf",6)]),
                ("min",[("leaf",2),("leaf",5),("leaf",14)])])
leaves_seen.clear()
v = ab(tree, -INF, INF)
print("  root:", v, "leaves:", leaves_seen, "count:", len(leaves_seen))

print()
print("=== b-05 exercise e2: first child [5,9], second child [7,3,8] ===")
tree = ("max", [("min",[("leaf",5),("leaf",9)]),
                ("min",[("leaf",7),("leaf",3),("leaf",8)])])
leaves_seen.clear()
v = ab(tree, -INF, INF)
print("  root:", v, "leaves:", leaves_seen, "count:", len(leaves_seen))

print()
print("=== b-03 exercise e1: [6,9,4] [8,8] [3,7,5] ===")
print("  mins:", [min([6,9,4]), min([8,8]), min([3,7,5])], "root:", max(4,8,3))

print()
print("=== b-08 exercise e1: die as adversary: mins of each move's outcomes ===")
for m, lv in {"A":[6,3,0],"B":[9,0,3],"C":[4,6,3]}.items():
    print(f"  {m}: min = {min(lv)}")
print("  adversary-root:", max(min([6,3,0]), min([9,0,3]), min([4,6,3])))

print()
print("=== b-08 exercise e3: p = 1/2, 1/4, 1/4 over (8, 4, 12) ===")
from fractions import Fraction as F
print("  EV =", 8*F(1,2) + 4*F(1,4) + 12*F(1,4), "=", float(8*F(1,2) + 4*F(1,4) + 12*F(1,4)))

print()
print("=== assessment q3: [7,2,9] / [5,5,5] ===")
print("  mins:", min([7,2,9]), min([5,5,5]), "root:", max(min([7,2,9]), min([5,5,5])))
print()
print("=== assessment q4: 4^6 ===")
print("  4**6 =", 4**6)

print()
print("=== b-04 exercise e2 TOY2: mins 5,2,7 -> root 7, nodes 10 ===")
toy2 = ("max", [("min",[("leaf",5),("leaf",9)]),
                ("min",[("leaf",8),("leaf",2)]),
                ("min",[("leaf",7),("leaf",7)])])
n = [0]
def tv(node):
    n[0] += 1
    kind, kids = node
    if kind == "leaf": return kids
    vals = [tv(k) for k in kids]
    return max(vals) if kind=="max" else min(vals)
print("  value:", tv(toy2), "nodes:", n[0])

print()
print("=== b-07 exercise e2: 5*1 + 3*0 + 1*(-2) + 0.2*10 ===")
print("  ", 5*1 + 3*0 + 1*(-2) + 0.2*10)
