"""Probe: ttt from 1-mark positions (8 empties) - node counts by ordering."""
import random, time
INF = float("inf")
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]

def winner(b):
    for i,j,k in LINES:
        if b[i]==b[j]==b[k]!=".": return b[i]
    return None

PRIORITY = [4,0,2,6,8,1,3,5,7]

def moves(b, order, rng):
    e = [i for i in range(9) if b[i]=="."]
    if order=="random": rng.shuffle(e)
    elif order=="heuristic": e.sort(key=PRIORITY.index)
    return e

def search(b, order, rng, counter, alpha=-INF, beta=INF):
    counter[0]+=1
    w = winner(b)
    if w=="X": return 1
    if w=="O": return -1
    if "." not in b: return 0
    if b.count("X")==b.count("O"):
        v=-INF
        for i in moves(b,order,rng):
            v=max(v, search(b[:i]+"X"+b[i+1:],order,rng,counter,alpha,beta))
            alpha=max(alpha,v)
            if v>=beta: return v
        return v
    v=INF
    for i in moves(b,order,rng):
        v=min(v, search(b[:i]+"O"+b[i+1:],order,rng,counter,alpha,beta))
        beta=min(beta,v)
        if v<=alpha: return v
    return v

for pos in ["X........", "....X....", "..X......", "X...O....", "O...X....", ".X.O....."]:
    row=[pos]
    for order in ["natural","random","heuristic"]:
        rng=random.Random(42); c=[0]; t0=time.time()
        v=search(pos,order,rng,c)
        row.append(f"{v:+d}/{c[0]:,} ({time.time()-t0:.2f}s)")
    print("  ".join(row))
