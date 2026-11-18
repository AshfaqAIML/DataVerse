# b-b2 solution
TREE = {
    "a": [3, 8, 5],
    "b": [9, 5, 7],
    "c": [6, 2, 4],
}

def minimax(tree):
    best_move, best_value, leaves = None, None, 0
    for move, replies in tree.items():
        leaves += len(replies)
        value = min(replies)              # MIN replies optimally
        if best_value is None or value > best_value:
            best_move, best_value = move, value
    return best_value, best_move, leaves

value, move, leaves = minimax(TREE)
print(f"value: {value}")
print(f"best move: {move}")
print(f"leaves visited: {leaves}")
