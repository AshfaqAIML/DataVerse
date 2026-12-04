"""Rebalance the correct-option position in the Matplotlib Final exam.

Swaps the correct:true option line with the option line at the target
index within each question's options array. Feedback travels with its
option, so a swap is content-safe.
"""
import re

PATH = "/home/z/my-project/src/content/matplotlib/exam.ts"

# question id -> desired 0-based index of the correct option
TARGETS = {
    "mfx-1": 0,   # already 0
    "mfx-2": 1,
    "mfx-3": 2,
    "mfx-4": 3,
    "mfx-5": 0,   # already 0
    "mfx-6": 1,
    "mfx-7": 2,
    "mfx-8": 3,
    "mfx-9": 0,   # already 0
    "mfx-10": 2,  # already 2
    "mfx-11": 1,
    "mfx-12": 3,
    "mfx-13": 0,  # already 0
    "mfx-14": 2,
    "mfx-15": 1,
    "mfx-16": 3,
    "mfx-17": 0,  # already 0
    "mfx-18": 1,
    "mfx-19": 2,
    "mfx-20": 3,
}

src = open(PATH, encoding="utf-8").read()

# Split into question chunks keyed by id
qstarts = [(m.start(), m.group(1)) for m in re.finditer(r'id: "(mfx-\d+)"', src)]
qstarts.append((len(src), "END"))

changed = 0
out_parts = [src[: qstarts[0][0]]]
for (start, qid), (end, _) in zip(qstarts[:-1], qstarts[1:]):
    chunk = src[start:end]
    if qid in TARGETS:
        target = TARGETS[qid]
        # find the options array lines
        m = re.search(r"options: \[\n(.*?)\n      \],", chunk, re.S)
        if not m:
            print(f"WARN: options block not found for {qid}")
            out_parts.append(chunk)
            continue
        lines = m.group(1).split("\n")
        correct_idx = None
        for i, line in enumerate(lines):
            if "correct: true" in line:
                correct_idx = i
                break
        if correct_idx is None:
            print(f"WARN: no correct option in {qid}")
            out_parts.append(chunk)
            continue
        if correct_idx != target and target < len(lines):
            lines[correct_idx], lines[target] = lines[target], lines[correct_idx]
            newblock = "options: [\n" + "\n".join(lines) + "\n      ],"
            chunk = chunk[: m.start()] + newblock + chunk[m.end() :]
            changed += 1
            print(f"{qid}: correct moved {correct_idx} -> {target}")
        else:
            print(f"{qid}: already at {target}")
    out_parts.append(chunk)

open(PATH, "w", encoding="utf-8").write("".join(out_parts))
print("questions changed:", changed)

# verify distribution
src2 = open(PATH, encoding="utf-8").read()
positions = []
for m in re.finditer(r'id: "(mfx-\d+)"', src2):
    start = m.start()
    nxt = src2.find('id: "mfx-', start + 1)
    chunk = src2[start: nxt if nxt != -1 else len(src2)]
    om = re.search(r"options: \[(.*?)\]", chunk, re.S)
    idx = None
    for i, line in enumerate(om.group(1).split("\n")):
        if "correct: true" in line:
            idx = i
            break
    positions.append(idx)
print("final correct positions:", positions)
from collections import Counter

print("distribution:", dict(Counter(positions)))
