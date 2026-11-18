heaps = (5, 6, 3)
total = heaps[0] ^ heaps[1] ^ heaps[2]
print(total)
print("WINS" if total != 0 else "LOSES")
