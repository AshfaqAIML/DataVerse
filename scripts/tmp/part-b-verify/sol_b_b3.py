# b-b3 solution
# Eval(s) = 5*d(rooks) + 3*d(minors) + 1*d(pawns) + 0.5*d(mobility),
# each difference taken MAX minus MIN, MAX to move.

def eval_position(rooks, minors, pawns, mobility):
    return 5 * rooks + 3 * minors + 1 * pawns + 0.5 * mobility

A = dict(rooks=1, minors=0, pawns=-1, mobility=4)
B = dict(rooks=0, minors=2, pawns=0, mobility=-3)

print(f"A: {eval_position(**A):+.1f}")
print(f"B: {eval_position(**B):+.1f}")
print("better:", "A" if eval_position(**A) > eval_position(**B) else "B")
