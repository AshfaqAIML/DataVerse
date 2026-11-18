# b-a1 solution
from fractions import Fraction

MOVES = {
    "A": [(6, 1, 2), (0, 1, 3), (3, 1, 6)],   # (value, numerator, denominator)
    "B": [(2, 1, 2), (6, 1, 3), (0, 1, 6)],
}

def expectimax(moves):
    best_move, best_ev = None, None
    for move, outcomes in moves.items():
        ev = sum(Fraction(v * num, den) for v, num, den in outcomes)
        print(f"  {move}: EV = {ev} = {float(ev)}")
        if best_ev is None or ev > best_ev:
            best_move, best_ev = move, ev
    return best_ev, best_move

value, move = expectimax(MOVES)
print(f"value: {float(value)}")
print(f"best move: {move}")
