# Count the incremental-formulation states of 8-queens: any k queens in the
# first k columns (k = 0..8), no two attacking. (AIMA cites 2,057.)
def ok(seq):
    for i in range(len(seq)):
        for j in range(i + 1, len(seq)):
            if seq[i] == seq[j] or abs(seq[i] - seq[j]) == abs(i - j):
                return False
    return True

count = 0
def extend(seq):
    global count
    count += 1                      # seq itself is a legal partial state
    if len(seq) == 8:
        return
    for row in range(8):
        cand = seq + (row,)
        if ok(cand):
            extend(cand)

extend(())
print("incremental-formulation states (k queens in first k columns):", count)
print("complete-state formulation states:", 8 ** 8)
