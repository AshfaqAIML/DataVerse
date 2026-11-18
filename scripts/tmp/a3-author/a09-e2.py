LAND = [3, 5, 8, 6, 4, 9, 7, 2]

pos = 0
path = [LAND[pos]]
while True:
    left = LAND[pos - 1] if pos > 0 else -1
    right = LAND[pos + 1] if pos < len(LAND) - 1 else -1
    if right > LAND[pos] and right >= left:
        pos += 1
    elif left > LAND[pos]:
        pos -= 1
    else:
        break
    path.append(LAND[pos])
print(" -> ".join(map(str, path)))
print("stopped at value", path[-1])
