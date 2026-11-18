"""Sanity: compare probe search vs b-04 style counter on X........"""
INF = float("inf")
LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
def winner(b):
    for i,j,k in LINES:
        if b[i]==b[j]==b[k]!=".": return b[i]
    return None

# b-04 style
def value_x(b, counter):
    counter[0]+=1
    w=winner(b)
    if w=="X": return 1
    if w=="O": return -1
    if "." not in b: return 0
    if b.count("X")==b.count("O"):
        return max(value_x(b[:i]+"X"+b[i+1:],counter) for i in range(9) if b[i]==".")
    return min(value_x(b[:i]+"O"+b[i+1:],counter) for i in range(9) if b[i]==".")

c=[0]
v=value_x("X........",c)
print("b-04 style: value", v, "nodes", c[0])
