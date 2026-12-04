"""Round 31 — rebalance correct-option positions in the Matplotlib course's
144 lesson assessments and 240 lesson-quiz questions (SAFE v2).

The answer-key audit found 139/144 assessments and 224/240 quizzes with the
correct option at position 0 (a first-option clicker passes ~95%). The
final exam was balanced in Round 30 (5/5/5/5).

v1 of this script swapped LINES and corrupted questions whose options are
multi-line objects; it was fully reverted via git checkout. This v2 swaps
whole OPTION OBJECTS using a balanced-brace scanner (string-aware), so any
option formatting — single-line or multi-line — is handled: the object's
text moves with its feedback, separators stay in place, and nothing is
rewritten.

Targets: seeded shuffle, exact 2/2/2/2 per part for the 8 assessments,
as-even-as-possible per part for quizzes.
"""
import re
import random
from collections import Counter

BASE = "/home/z/my-project/src/content/matplotlib/"
LETTERS = "ABCDEFGHIJKLMNOPQR"
rng = random.Random(3102)


def scan_option_objects(src, open_bracket):
    """Return spans [(start, end_inclusive)] of the top-level {...} objects
    inside the array whose '[' is at open_bracket. String-aware."""
    i = open_bracket + 1
    depth = 0
    in_str = False
    esc = False
    spans = []
    obj_start = None
    while i < len(src):
        c = src[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        else:
            if c == '"':
                in_str = True
            elif c == "{":
                if depth == 0:
                    obj_start = i
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    spans.append((obj_start, i + 1))
            elif c == "]" and depth == 0:
                break
        i += 1
    return spans


def correct_index(src, spans):
    for idx, (a, b) in enumerate(spans):
        if re.search(r"correct:\s*true\b", src[a:b]):
            return idx
    return None


# ---- pass 1: plan targets per part ----
files = {L: open(BASE + f"part-{L.lower()}.ts", encoding="utf-8").read() for L in LETTERS}
plan = {}
for L in LETTERS:
    src = files[L]
    as_ids = re.findall(r'id: "(mp' + L.lower() + r'-as-\d+)"', src)
    quiz_ids = re.findall(r'id: "(mp-\d+-q\d+)"', src)
    targets = [0] * 2 + [1] * 2 + [2] * 2 + [3] * 2
    rng.shuffle(targets)
    assert len(as_ids) == 8, f"part {L}: {len(as_ids)} assessments"
    for qid, t in zip(as_ids, targets):
        plan[(L, qid)] = t
    n = len(quiz_ids)
    base, extra = divmod(n, 4)
    counts = [base + (1 if extra > k else 0) for k in range(4)]
    targets = [p for p, c in enumerate(counts) for _ in range(c)]
    rng.shuffle(targets)
    for qid, t in zip(quiz_ids, targets):
        plan[(L, qid)] = t

print(f"questions planned: {len(plan)}")

# ---- pass 2: apply object swaps ----
changed = 0
warn = 0
for L in LETTERS:
    src = files[L]
    for (letter, qid), target in plan.items():
        if letter != L:
            continue
        m = re.search(r'id: "' + re.escape(qid) + r'"', src)
        if not m:
            print(f"WARN: id {qid} not found in part {L}")
            warn += 1
            continue
        # the options array for this question: the NEXT 'options: [' after the id
        om = re.compile(r"options: \[").search(src, m.start())
        if not om or (om.start() - m.start()) > 4000:
            print(f"WARN: options array not near id {qid}")
            warn += 1
            continue
        spans = scan_option_objects(src, om.end() - 1)
        if len(spans) < 3:
            print(f"WARN: {qid} has {len(spans)} options")
            warn += 1
            continue
        ci = correct_index(src, spans)
        if ci is None:
            print(f"WARN: {qid} no correct option")
            warn += 1
            continue
        if ci == target or target >= len(spans):
            continue
        a_start, a_end = spans[ci]
        b_start, b_end = spans[target]
        obj_a = src[a_start:a_end]
        obj_b = src[b_start:b_end]
        # swap object texts; the earlier span gets b's text, later gets a's
        if a_start < b_start:
            src = src[:a_start] + obj_b + src[a_end:b_start] + obj_a + src[b_end:]
        else:
            src = src[:b_start] + obj_a + src[b_end:a_start] + obj_b + src[a_end:]
        changed += 1
    files[L] = src

for L in LETTERS:
    open(BASE + f"part-{L.lower()}.ts", "w", encoding="utf-8").write(files[L])
print(f"questions reordered: {changed}, warnings: {warn}")
