"""Reachable-position count + b-01 region verification."""
from ttt_core import winner, moves, terminal, pretty

# --- 1. reachable positions from the empty board (BFS over the state graph)
seen = {"........."}
frontier = ["........."]
while frontier:
    b = frontier.pop()
    if terminal(b):
        continue
    to_move = "X" if b.count("X") == b.count("O") else "O"
    for i in moves(b):
        t = b[:i] + to_move + b[i+1:]
        if t not in seen:
            seen.add(t)
            frontier.append(t)
print(f"distinct reachable positions (any terminal incl.): {len(seen)}")

# --- 2. the b-01 endgame region: X X O . X . . O O   (X to move)
def value(b, player):
    """+1 X wins, -1 O wins, 0 draw, from X's perspective."""
    w = winner(b)
    if w == "X": return +1
    if w == "O": return -1
    if "." not in b: return 0
    if player == "X":
        return max(value(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    return min(value(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

region_root = "XXO.X..OO"
print("\nb-01 region root:")
print(pretty(region_root))
print(f"value for X to move: {value(region_root, 'X'):+d}")
for i in moves(region_root):
    child = region_root[:i]+"X"+region_root[i+1:]
    print(f"  X plays {i} -> value {value(child, 'O'):+d}   board {child}")

# enumerate the reachable region (distinct boards)
seen2 = {region_root}
frontier = [region_root]
while frontier:
    b = frontier.pop()
    if terminal(b): continue
    to_move = "X" if b.count("X") == b.count("O") else "O"
    for i in moves(b):
        t = b[:i]+to_move+b[i+1:]
        if t not in seen2:
            seen2.add(t); frontier.append(t)
print(f"distinct boards in the region: {len(seen2)}")
for b in sorted(seen2):
    w = winner(b)
    tag = f"{w} wins" if w else ("draw" if "." not in b else "open")
    print(f"  {b}  {tag}")
