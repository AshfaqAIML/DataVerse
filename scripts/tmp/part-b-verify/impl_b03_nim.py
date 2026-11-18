from functools import lru_cache

# Retrograde nim: heaps (a, b, c), normal play -- whoever takes the
# last object wins, so the player facing (0, 0, 0) has no move and loses.

@lru_cache(maxsize=None)
def mover_wins(a, b, c):
    if a == b == c == 0:
        return False                       # stuck: mover loses
    heaps = [a, b, c]
    for i in range(3):
        for take in range(1, heaps[i] + 1):
            nxt = list(heaps)
            nxt[i] -= take
            if not mover_wins(*nxt):
                return True                # opponent faces a loss: move there
    return False

losing = sorted(
    (a, b, c)
    for a in range(6) for b in range(6) for c in range(6)
    if (a, b, c) != (0, 0, 0) and not mover_wins(a, b, c)
)
print(f"losing heap triples (a, b, c) with sizes <= 5: {len(losing)} of {6 ** 3 - 1}")
print("in canonical sorted form:")
for a, b, c in sorted(set(tuple(sorted(p)) for p in losing)):
    print(f"  ({a}, {b}, {c})")

agree = all(
    mover_wins(a, b, c) == ((a ^ b ^ c) != 0)
    for a in range(6) for b in range(6) for c in range(6)
)
print(f"mover_wins(a, b, c) == (a XOR b XOR c != 0) everywhere: {agree}")

heaps = (3, 4, 5)
print(f"\n{heaps}: XOR = {3 ^ 4 ^ 5} -> mover",
      "wins" if mover_wins(*heaps) else "loses")
print("winning moves (the ones leaving XOR 0):")
for i, h in enumerate(heaps):
    for take in range(1, h + 1):
        nxt = list(heaps)
        nxt[i] -= take
        if not mover_wins(*nxt):
            print(f"  heap {i + 1}: {h} -> {h - take}   (take {take})")
