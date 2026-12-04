import re

src = open("/home/z/my-project/src/content/matplotlib/exam.ts", encoding="utf-8").read()
qstarts = [(m.start(), m.group(1)) for m in re.finditer(r'id: "(mfx-\d+)"', src)]
qstarts.append((len(src), "END"))
positions = []
for (start, qid), (end, _) in zip(qstarts[:-1], qstarts[1:]):
    chunk = src[start:end]
    m = re.search(r"options: \[", chunk)
    if not m:
        positions.append((qid, None))
        continue
    block_start = m.end()
    block_end = chunk.find("],", block_start)
    idx = None
    for i, line in enumerate(chunk[block_start:block_end].split("\n")):
        if "correct: true" in line:
            idx = i
            break
    positions.append((qid, idx))

print(positions)
from collections import Counter

print("distribution:", dict(Counter(p for _, p in positions)))
assert all(p is not None for _, p in positions), "some question missing correct option"
assert len(positions) == 20
print("OK")
