LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]

def outcome(board):
    for i, j, k in LINES:
        if board[i] != "." and board[i] == board[j] == board[k]:
            return board[i]
    return "D" if "." not in board else None

def minimax(board, to_move):
    result = outcome(board)
    if result == "X": return 1
    if result == "O": return -1
    if result == "D": return 0
    replies = [minimax(board[:i] + to_move + board[i+1:],
                       "O" if to_move == "X" else "X")
               for i, c in enumerate(board) if c == "."]
    return max(replies) if to_move == "X" else min(replies)

POSITION = "XOXOX...O"
for TO_MOVE in ("X", "O"):
    print(f"{POSITION[:3]} / {POSITION[3:6]} / {POSITION[6:]}  ({TO_MOVE} to move)")
    print(f"value for X: {minimax(POSITION, TO_MOVE):+d}")
