import random
random.seed(4)

CA, CB, TA, TB = 3, 17, 3, 17    # yesterday's belief about both doors (pseudo-counts)
for day, c, t in [('Mon', 52, 63), ('Tue', 61, 70), ('Wed', 70, 84)]:
    CA += c; CB += 400 - c; TA += t; TB += 400 - t
    wins = 0
    for _ in range(2000):
        wins += random.betavariate(TA, TB) > random.betavariate(CA, CB)
    print(f'{day}: control Beta({CA},{CB}), test Beta({TA},{TB}) -> P(test better) {wins / 2000:.1%}')
