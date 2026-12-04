# Fix the five mangled "[m." deletion lines in part-r.ts
path = "/home/z/my-project/src/content/matplotlib/part-r.ts"
src = open(path, encoding="utf-8").read()

fixes = [
    (
        'print("box medians:", .get_ydata()[0] for m in boxes["medians"]])',
        'print("box medians:", [m.get_ydata()[0] for m in boxes["medians"]])',
    ),
    (
        'meds = .get_ydata()[0] for m in boxes["medians"]]',
        'meds = [m.get_ydata()[0] for m in boxes["medians"]]',
    ),
    (
        'drawn = .get_ydata()[0] for m in boxes["medians"]]',
        'drawn = [m.get_ydata()[0] for m in boxes["medians"]]',
    ),
    (
        'box_meds = .get_ydata()[0] for m in boxes["medians"]]',
        'box_meds = [m.get_ydata()[0] for m in boxes["medians"]]',
    ),
]

total = 0
for old, new in fixes:
    n = src.count(old)
    src = src.replace(old, new)
    total += n
    print(f"pattern fixed {n}x: {old[:50]}")

open(path, "w", encoding="utf-8").write(src)
print("total fixes:", total)

# verify
src2 = open(path, encoding="utf-8").read()
bad = [
    (i, l)
    for i, l in enumerate(src2.split("\n"), 1)
    if ".get_ydata()" in l and "m.get_ydata" not in l and "ln.get_ydata" not in l
]
print("remaining mangled:", bad)
