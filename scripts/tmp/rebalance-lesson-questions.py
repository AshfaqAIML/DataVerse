"""Round 31 — rebalance correct-option positions in the Matplotlib course's
144 lesson assessments and 240 lesson-quiz questions.

Found by the Round 31 answer-key audit: 139/144 assessments and 224/240
lesson quizzes had the correct option FIRST (position 0) — a first-option
clicker passes ~95% without reading. The final exam was already balanced
in Round 30 (5/5/5/5). This script applies the same treatment to the
lesson-level questions: within each question's options array, the line
containing `correct: true` is swapped with the line at a target index.
Each option line is a self-contained { text, correct, feedback } object,
so feedback travels with its option — questions are NOT rewritten, only
reordered.

Targets are seeded-shuffled for exact per-part balance where the count
divides evenly (8 assessments per part -> 2/2/2/2; quizzes distributed as
evenly as their per-part counts allow).
"""
import re
import random
from collections import Counter

BASE = "/home/z/my-project/src/content/matplotlib/"
LETTERS = "ABCDEFGHIJKLMNOPQR"
rng = random.Random(3101)

# ---- pass 1: read every part file, find all question chunks ----
# chunk key: (file, question_id, kind) -> (start, end) in that file's text
files = {L: open(BASE + f"part-{L.lower()}.ts", encoding="utf-8").read() for L in LETTERS}

def find_questions(src, id_re):
    """Yield (qid, options_match_start, options_match_end) — the span of the
    options array lines for each question with a matching id."""
    out = []
    for m in re.finditer(id_re, src):
        qid = m.group(1)
        # the options array follows within this question object
        opts = re.compile(r"options: \[\n(.*?)\n *", re.S)
        om = opts.search(src, m.start())
        if om and om.start() < src.find("id:", m.start() + 1) if src.find("id:", m.start() + 1) != -1 else True:
            out.append((qid, om.start(), om.end()))
        elif om:
            out.append((qid, om.start(), om.end()))
    return out

# For each part: assessment ids "mp{L}-as-N" and quiz ids "mp-NN-qN"
plan = {}  # (letter, qid) -> target index
for L in LETTERS:
    src = files[L]
    # assessments: ids like mpd-as-3 (lowercase letter in file content)
    as_ids = re.findall(r'id: "(mp' + L.lower() + r'-as-\d+)"', src)
    # quizzes: ids like mp-15-q1 — restrict to THIS part's lessons by slug range
    # (ids are globally unique: mp-NN-qN appears once)
    quiz_ids = re.findall(r'id: "(mp-\d+-q\d+)"', src)
    # balance: 8 assessments per part -> [2,2,2,2]
    targets = [0]*2 + [1]*2 + [2]*2 + [3]*2
    rng.shuffle(targets)
    for qid, t in zip(as_ids, targets):
        plan[(L, qid)] = t
    # quizzes: as even as possible
    n = len(quiz_ids)
    base, extra = divmod(n, 4)
    targets = [0]*(base + (1 if extra > 0 else 0)) + [1]*(base + (1 if extra > 1 else 0)) \
            + [2]*(base + (1 if extra > 2 else 0)) + [3]*base
    rng.shuffle(targets)
    for qid, t in zip(quiz_ids, targets):
        plan[(L, qid)] = t

print(f"questions planned: {len(plan)} (assessments+quizzes)")

# ---- pass 2: apply swaps ----
def swap_options(src, qid, target):
    """Swap the correct:true option line with the line at target index."""
    m = re.search(r'id: "' + re.escape(qid) + r'"', src)
    if not m:
        print(f"WARN: id {qid} not found")
        return src, False
    # find the options block for this question (the NEXT one after the id)
    om = re.compile(r"options: \[\n(.*?)\n      \],", re.S).search(src, m.start())
    if not om:
        # quiz blocks are indented deeper
        om = re.compile(r"options: \[\n(.*?)\n          \],", re.S).search(src, m.start())
    if not om:
        print(f"WARN: options block not found for {qid}")
        return src, False
    lines = om.group(1).split("\n")
    correct_idx = None
    for i, line in enumerate(lines):
        if "correct: true" in line:
            correct_idx = i
            break
    if correct_idx is None:
        print(f"WARN: no correct option in {qid}")
        return src, False
    if correct_idx == target:
        return src, False
    if target >= len(lines):
        print(f"WARN: target {target} out of range for {qid} ({len(lines)} options)")
        return src, False
    lines[correct_idx], lines[target] = lines[target], lines[correct_idx]
    newblock = om.group(0).replace(om.group(1), "\n".join(lines))
    return src[: om.start()] + newblock + src[om.end():], True

changed = 0
for L in LETTERS:
    src = files[L]
    for (letter, qid), target in list(plan.items()):
        if letter != L:
            continue
        src, did = swap_options(src, qid, target)
        if did:
            changed += 1
    files[L] = src

for L in LETTERS:
    open(BASE + f"part-{L.lower()}.ts", "w", encoding="utf-8").write(files[L])
print(f"questions reordered: {changed}")

# ---- pass 3: verify by re-parsing the files ----
positions = []
for L in LETTERS:
    src = files[L]
    for qid in re.findall(r'id: "((?:mp[a-r]-as-|mp-\d+-q)\d+)"', src):
        m = re.search(r'id: "' + re.escape(qid) + r'"', src)
        om = re.compile(r"options: \[(.*?)\]", re.S).search(src, m.start())
        idx = None
        for i, line in enumerate(om.group(1).split("\n")):
            if "correct: true" in line:
                idx = i
                break
        positions.append(idx)
print("total questions:", len(positions))
print("distribution:", dict(Counter(positions)))
