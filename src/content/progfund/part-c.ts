/**
 * PART C — ALGORITHMS (Module 3 of Programming Fundamentals)
 *
 * Lessons c-01 … c-09 follow the registry's binding course plan:
 *   Chapter 3.1 — Searching
 *     c-01  Linear Search                [code,   25 min]
 *     c-02  Binary Search                [code,   35 min]
 *   Chapter 3.2 — Sorting
 *     c-03  Selection and Insertion Sort [code,   35 min]
 *     c-04  Merge Sort                   [code,   35 min]
 *     c-05  Quicksort and Built-ins      [worked-example, 30 min]
 *     c-06  Sorting in Practice          [code,   25 min]
 *   Chapter 3.3 — Recursion
 *     c-07  Recursive Functions          [code,   30 min]
 *     c-08  Recursion on Data            [code,   30 min]
 *     c-09  Recursion vs Iteration       [concept, 30 min]
 *
 * Every python block in this file was executed for real with
 * python3 3.12 and its output pasted verbatim (verified before
 * commit by the course output verifier). No wall-clock timings
 * appear anywhere: cost is demonstrated with counted comparisons,
 * which are honest on every machine at once.
 */
import type { Part } from "@/lib/course/types";

export const PART_C: Part = {
  letter: "C",
  title: "Algorithms",
  tagline: "Searching, sorting, and recursion — the classics, implemented by you.",
  description:
    "The canonical algorithms, built by hand and measured by counted comparisons: linear search and its honest cost, binary search and its halving magic (with the off-by-one demons met head-on), four sorts from the quadratic pair through divide-and-conquer to the built-in you will actually use, real-world sorting of records by multiple criteria — and then recursion, first as functions that call themselves, then as the natural shape for walking nested data, and finally as a deliberate choice against iteration.",
  lessons: [
    // ------------------------------------------------------------- c-01
    {
      slug: "c-01",
      title: "Linear Search",
      minutes: 25,
      summary:
        "Implement the obvious solution and know exactly what it costs — the baseline every faster algorithm must beat, and often the right answer.",
      kind: "coding",
      objectives: [
        "Implement linear search from scratch, returning the index or a not-found sentinel",
        "Count its comparisons and predict the worst case and the average for n items",
        "Explain when linear search is the RIGHT choice: unsorted data, small data, one-off lookups",
        "Use `in`, `.index()`, and a hand-rolled loop as the same family, knowing which question each answers",
      ],
      why: "Before meeting clever algorithms you need the honest baseline: check every item until you find the target. It sounds like a straw man, but linear search is what `target in items` does on every Python list, every day, in every program you will ever write — and knowing its cost is how you recognize the moment it becomes the bottleneck worth fixing. Data teams lose whole afternoons to searches that scan millions of rows per request; this lesson makes that cost visible, counted, and then decidable.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Part B's cost vocabulary — lesson b-01 (list operations and their costs) and lesson b-07 (Counting Operations). From A1: loops, enumerate, tuples.",
        },
        {
          kind: "heading",
          text: "Checking every aisle",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The shelf-by-shelf hunt",
          text: "You are looking for one specific brand in a supermarket with no map. The honest strategy: start at the first shelf, look, move on. You find it — or you finish every shelf and know it is not there. Nothing clever happened, and that is the strength: no preparation was needed, no ordering of the shelves, no map to maintain. The whole cost is the walk itself.",
        },
        {
          kind: "text",
          text: "**Linear search** (also called sequential search) examines items one at a time, in order, until it finds the target or runs out of items. Here it is with a comparison counter — because b-07 taught us that counting, not timing, is the honest way to feel an algorithm's cost:",
        },
        {
          kind: "code",
          title: "Linear search, counted",
          lang: "python",
          code: `def linear_search(items, target):
    comparisons = 0
    for i, item in enumerate(items):
        comparisons += 1
        if item == target:
            return i, comparisons
    return -1, comparisons

ids = [104, 208, 112, 319, 250, 77]
print(linear_search(ids, 250))
print(linear_search(ids, 999))`,
          output: `(4, 5)
(-1, 6)`,
          outputNote: "Real executed session — python3 3.12. The tuple is (index, comparisons).",
          explain: [
            "Found case: 250 sits at index 4, and it took 5 comparisons — the target's position plus one.",
            "Not-found case: -1 (the conventional 'no such element' sentinel) after 6 comparisons — every item checked.",
            "The counter turns intuition into arithmetic: cost is proportional to how far into the list the answer sits.",
          ],
        },
        {
          kind: "heading",
          text: "The cost, in Part B's vocabulary",
        },
        {
          kind: "table",
          title: "Linear search's three cases",
          headers: ["Case", "Comparisons", "In Big-O"],
          rows: [
            ["Best: target first", "1", "O(1) — luck, not design"],
            ["Average: target middle-ish", "≈ n/2", "O(n) — constants dropped (b-07)"],
            ["Worst: target last or absent", "n", "O(n) — the guarantee you plan around"],
          ],
          caption: "One honest sentence: linear search is O(n) — the whole list is the worst-case price of no preparation.",
        },
        {
          kind: "text",
          text: "Notice what linear search does NOT require: no sortedness, no index, no structure. That is its license. Binary search (next lesson) halves the cost but demands the list be sorted — and sorting costs more than one search (the whole c-03..c-06 story). The engineering question is never 'which is faster?' in the abstract; it is 'how many searches am I doing, and can I pay the sort once and amortize it?'",
        },
        {
          kind: "heading",
          text: "You already use it: the family in Python",
        },
        {
          kind: "text",
          text: "Python's own membership and lookup operations on lists are linear searches wearing built-in clothes — same cost family, different questions answered:",
        },
        {
          kind: "table",
          title: "The linear-search family",
          headers: ["You write", "It answers", "Cost"],
          rows: [
            ["`target in items`", "Is it there? (True/False)", "O(n) worst"],
            ["`items.index(target)`", "Where is it? (or ValueError)", "O(n) worst"],
            ["`items.count(target)`", "How many?", "Always n — never stops early"],
            ["Your loop (this lesson)", "Where, plus any extra you want counted", "O(n) worst — and you own the logic"],
          ],
          caption: "Four spellings, one walk. The built-ins are faster per step (they live in C) — same CLASS, cheaper constant.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "When linear is simply right",
          text: "Unsorted data you search once or twice. Small lists (a hundred items check in microseconds). Lists so short that setup costs dominate. Checking a condition more complex than equality (find the first row where revenue > cost). In these situations reaching for a fancier structure is not optimization — it is jewelry. Write the loop; count it; move on.",
        },
        {
          kind: "heading",
          text: "Step by step: baseline first, always",
        },
        {
          kind: "steps",
          title: "The working habit",
          items: [
            "Write the linear version first. It is five lines, obviously correct, and gives you a reference answer.",
            "Count its work on your real data size (a counter, like the demo — never a stopwatch).",
            "Multiply: comparisons per search × searches per day. A million-item list scanned a thousand times a day is a billion comparisons — now you have a case to fix.",
            "Only then reach for the faster structure — and only if the precondition is affordable (sortedness for binary search; one O(n) build for the hash table of b-05).",
            "Keep the linear version in a test: the fast version must agree with it on tricky inputs (a discipline c-02 will use immediately).",
          ],
        },
      ],
      terms: [
        { term: "linear search", definition: "Examining items one at a time in order until the target is found or the list is exhausted. No preparation required; O(n) worst case." },
        { term: "sentinel value", definition: "A conventional out-of-range answer meaning 'not found' — here -1, the index no real element can have." },
        { term: "best / average / worst case", definition: "The three costs of an algorithm on lucky, typical, and adversarial inputs. Guarantees are quoted on the worst case." },
        { term: "baseline", definition: "The simple, obviously-correct version you write first, measure against, and keep as a test oracle for fancier versions." },
      ],
      mistakes: [
        {
          mistake: "Returning True/False when the caller needs WHERE the item is.",
          why: "`in` and index-returning search answer different questions; retrofitting position later means searching again.",
          fix: "Decide the question first: existence (`in`), position (index or -1), or position plus data (return the record). Match the return to the question.",
        },
        {
          mistake: "Stopping the loop at the first miss and reporting 'not found'.",
          why: "Linear search finds nothing only after the LAST item; an early miss proves nothing about the rest.",
          fix: "Not-found is proven by exhaustion: the loop must complete (or every unchecked item must be provably impossible).",
        },
        {
          mistake: "Optimizing before counting.",
          why: "Replacing an O(n) scan with a fancy structure on a 50-item list optimizes microseconds while adding maintenance — and on data searched once, even the sort is waste.",
          fix: "Baseline, count, multiply by frequency — and let the arithmetic, not the aesthetics, decide (b-07's discipline).",
        },
        {
          mistake: "Forgetting `.count()` never stops early.",
          why: "Counting ALL occurrences requires seeing every item — unlike `in` and `.index()`, there is no early exit.",
          fix: "Know which family member you called: existence and first-position can exit early; totals cannot.",
        },
      ],
      takeaways: [
        "Linear search: check every item until found or exhausted — no preconditions, O(n) worst case.",
        "Count comparisons, never stopwatches: best 1, average n/2, worst n — and the worst case is the guarantee.",
        "`in`, `.index()`, `.count()`, and your loop are one family; each answers a different question at the same class of cost.",
        "The linear version is the baseline you keep: write it first, measure against it, test the fast version with it.",
        "Whether to go faster is arithmetic — comparisons × frequency — not fashion.",
      ],
      quiz: [
        {
          id: "c-01-q1",
          prompt: "A 6-item list is searched linearly for a value that is NOT present. How many comparisons happen, and what does the function return in this lesson's convention?",
          options: [
            { text: "Somewhere between 1 and 6; returns None", correct: false, feedback: "Not-found cannot exit early — absence is proven only by exhaustion; and this lesson's sentinel is -1." },
            { text: "6 comparisons; returns -1", correct: true, feedback: "Exactly the verified run: every item checked, then the -1 sentinel." },
            { text: "0 comparisons; raises an error", correct: false, feedback: "It must look before it can know; and our design returns -1 rather than raising." },
            { text: "3 comparisons on average; returns False", correct: false, feedback: "Averages belong to found-target cases; absence always costs the full walk." },
          ],
          explanation: "Absence is proven by exhaustion: n comparisons, then the sentinel. The not-found run in this lesson printed exactly (-1, 6).",
        },
        {
          id: "c-01-q2",
          prompt: "Which Python expression is the SAME cost family as your hand-rolled linear search?",
          options: [
            { text: "`key in some_dict`", correct: false, feedback: "Dictionary membership is a hash jump — b-05's O(1) average, a different (better) class." },
            { text: "`target in some_list`", correct: true, feedback: "List membership is a linear scan in C — same class (O(n)), cheaper constant. Same family as .index() too." },
            { text: "`max(numbers)`", correct: false, feedback: "max is also a linear pass — true — but it is not a SEARCH: it answers a different question and always scans everything. The closest family member answers existence." },
            { text: "`sorted(items)`", correct: false, feedback: "Sorting is O(n log n) — far more work than any single search." },
          ],
          explanation: "`in` on a list IS linear search — the built-in spelling. Same walk, same worst case; you trade a little speed per step for zero code.",
        },
        {
          id: "c-01-q3",
          prompt: "When is linear search the RIGHT choice, not a lazy one?",
          options: [
            { text: "Never — O(n) is always worse than O(log n)", correct: false, feedback: "Class tables hide price tags: binary search requires a SORTED list, and sorting costs O(n log n) — more than one scan." },
            { text: "Unsorted data searched rarely, small lists, or one-off lookups — anywhere the preparation a faster algorithm demands would cost more than it saves", correct: true, feedback: "Exactly the engineering judgment: no precondition, five lines, O(n) — and the arithmetic of frequency decides when that is good enough." },
            { text: "Only when the data is sorted", correct: false, feedback: "Sorted data is precisely where binary search becomes an option worth paying for." },
            { text: "Only inside functions, never at module level", correct: false, feedback: "Location in the file is irrelevant to cost; frequency and size are everything." },
          ],
          explanation: "Faster searches buy their speed with preconditions (sortedness, hashing). When data is unsorted, small, or searched once, the precondition costs more than the speedup — and linear is the honest choice.",
        },
      ],
    },

    // ------------------------------------------------------------- c-02
    {
      slug: "c-02",
      title: "Binary Search",
      minutes: 35,
      summary:
        "Halve the problem every step — sorted data's superpower, implemented with the off-by-one demons met, named, and tested.",
      kind: "coding",
      objectives: [
        "Explain the precondition of binary search and why violating it silently returns wrong answers",
        "Implement the lo/hi/mid loop with the three-way comparison, tracing each step",
        "Derive the step count from the halving: 1,000 items in ≤10 steps, a million in ≤20",
        "Recognize, produce, and fix the two classic bugs — the wrong loop condition and the wrong boundary move",
      ],
      why: "One million sorted records, found in at most twenty comparisons — binary search is the algorithm that makes scale feel free, and it powers everything from database indexes to Git's own internals. It is also the algorithm most often written WRONG: its two boundary updates hide off-by-one demons that do not crash — they quietly return 'not found' for items that exist. This lesson teaches the loop with every step traced, then meets the demons deliberately, so you can recognize them in your own code and in code you review.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson c-01 (linear search as the baseline) and b-08 (the O(log n) class — work that grows with the number of doublings). Integer division `//` from A1.",
        },
        {
          kind: "heading",
          text: "The phone book",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "How you actually use a phone book",
          text: "Nobody reads a phone book cover to cover to find 'Tanaka'. You open it in the middle: everything left of your thumb comes before T, everything right comes after. One glance, half the book eliminated. Open the remaining half's middle — again half gone. Ten glances and you have found one name among a thousand, because each glance halves what remains. That is the entire algorithm: the phone book is sorted, and sortedness lets you discard half the world per step.",
        },
        {
          kind: "heading",
          text: "The precondition, stated with force",
        },
        {
          kind: "text",
          text: "Binary search requires the list to be **sorted**. Not 'mostly', not 'nearly' — sorted. The algorithm's every decision is `items[mid] < target`: it trusts the ordering to mean something. On unsorted data it does not crash; it confidently eliminates the half containing the answer and reports -1. A wrong answer wearing a correct-looking suit is the most dangerous kind of bug, and this one has embarrassed real companies in real shipped libraries. The sort is the ticket; the search is the ride.",
        },
        {
          kind: "heading",
          text: "The loop, traced",
        },
        {
          kind: "text",
          text: "The machinery keeps two fences, `lo` and `hi` — the indices the answer must lie between — and probes their middle. Verified, step by step:",
        },
        {
          kind: "code",
          title: "Binary search with a printed trace — every step visible",
          lang: "python",
          code: `def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    steps = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        mid_value = items[mid]
        steps += 1
        print(f"  step {steps}: lo={lo} hi={hi} mid={mid} value={mid_value}")
        if mid_value == target:
            return mid, steps
        if mid_value < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1, steps

prices = [4, 9, 15, 21, 28, 36, 44, 51, 63, 70]
index, steps = binary_search(prices, 44)
print("found at", index, "in", steps, "steps")`,
          output: `  step 1: lo=0 hi=9 mid=4 value=28
  step 2: lo=5 hi=9 mid=7 value=51
  step 3: lo=5 hi=6 mid=5 value=36
  step 4: lo=6 hi=6 mid=6 value=44
found at 6 in 4 steps`,
          outputNote: "Real executed session — python3 3.12, exactly this code.",
          explain: [
            "Step 1: the middle of 0..9 is 4; prices[4] = 28 < 44, so the answer must live right of 28 — `lo` jumps to 5. Half the list gone.",
            "Step 2: middle of 5..9 is 7; 51 > 44 — answer left of 51; `hi` drops to 6.",
            "Step 3: middle of 5..6 is 5; 36 < 44 — `lo` to 6. Two candidates left.",
            "Step 4: lo == hi == 6 — the fences meet; prices[6] = 44. Found, in 4 steps. Linear search's worst case would have been 10.",
            "The fences only ever tighten (`lo` rises past mid; `hi` falls past mid) — that is what guarantees progress and termination.",
          ],
        },
        {
          kind: "heading",
          text: "The arithmetic of halving",
        },
        {
          kind: "text",
          text: "Each step halves the candidates, so the steps count the doublings — b-08's logarithm signature, now with a face. n items need at most ⌈log₂(n+1)⌉ steps:",
        },
        {
          kind: "table",
          title: "Steps vs items — the halving table",
          headers: ["Items", "Linear worst (comparisons)", "Binary worst (steps)"],
          rows: [
            ["10", "10", "4"],
            ["100", "100", "7"],
            ["1,000", "1,000", "10"],
            ["1,000,000", "1,000,000", "20"],
            ["1,000,000,000", "1,000,000,000", "30"],
          ],
          caption: "A billion items, thirty steps. The left column grows with the data; the right column grows with the number of times you can double 10 before reaching it.",
        },
        {
          kind: "code",
          title: "The same table's arithmetic, executed on 100 items",
          lang: "python",
          code: `def linear_count(items, target):
    comparisons = 0
    for item in items:
        comparisons += 1
        if item == target:
            return comparisons
    return comparisons

def binary_count(items, target):
    lo, hi = 0, len(items) - 1
    comparisons = 0
    while lo <= hi:
        mid = (lo + hi) // 2
        comparisons += 1
        if items[mid] == target:
            return comparisons
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return comparisons

data = list(range(100))
print("linear, worst case:", linear_count(data, 99))
print("binary, same case:", binary_count(data, 99))`,
          output: `linear, worst case: 100
binary, same case: 7`,
          outputNote: "Real executed session — python3 3.12. Counters, not stopwatches: honest on every machine.",
          explain: [
            "Same list (0..99), same target (99, the last item — linear's worst case).",
            "100 comparisons versus 7 — the classes showing through: O(n) against O(log n).",
            "And the standing caveat from c-01: data had to BE sorted for the 7 to be honest. The sort is the hidden ticket price.",
          ],
        },
        {
          kind: "heading",
          text: "The off-by-one demons",
        },
        {
          kind: "text",
          text: "Binary search's two boundary lines hide the classic bugs — and the bugs do not crash; they lie. Meet demon one: the loop condition `lo < hi` instead of `lo <= hi`, which never examines the case where the fences have met on the answer:",
        },
        {
          kind: "code",
          title: "Demon one: the fence the loop never checks",
          lang: "python",
          code: `def binary_search_buggy(items, target):
    lo, hi = 0, len(items) - 1
    while lo < hi:                  # BUG: stops before checking lo == hi
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return -1

prices = [4, 9, 15, 21, 28, 36, 44, 51, 63, 70]
print(binary_search_buggy(prices, 70))
print(binary_search_buggy(prices, 4))`,
          output: `-1
0`,
          outputNote: "Real executed session — python3 3.12. The demon's signature: 70 EXISTS at index 9, yet the answer is -1.",
          explain: [
            "70 is the LAST item. The fences tighten to lo = hi = 9 — and the loop condition `lo < hi` is already false, so the loop exits without ever comparing items[9].",
            "4 (the FIRST item) still works — the bug hides in one corner only, which is what makes it survive casual testing.",
            "The fix: 'while lo <= hi' — keep going while ANY candidate remains, fences touching included.",
          ],
        },
        {
          kind: "text",
          text: "Demon two lives in the boundary moves: writing `hi = mid` instead of `hi = mid - 1` (with the `<=` loop) leaves the probed item in play forever, and the loop can spin without progress. The cure for both demons is the same habit: the fences must always SHRINK past the probe, and the loop must run while any candidate remains. Then test the four corners — first item, last item, missing-below, missing-above — because corners are where demons live:",
        },
        {
          kind: "code",
          title: "The four-corner test, ready for any binary search",
          lang: "python",
          code: `prices = [4, 9, 15, 21, 28, 36, 44, 51, 63, 70]

def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

corners = [prices[0], prices[-1], prices[3], 1, 999]
expected = [0, 9, 3, -1, -1]
for target, want in zip(corners, expected):
    got = binary_search(prices, target)
    print(target, "->", got, "OK" if got == want else "BUG!")`,
          output: `4 -> 0 OK
70 -> 9 OK
21 -> 3 OK
1 -> -1 OK
999 -> -1 OK`,
          outputNote: "Real executed session — python3 3.12. The buggy version above fails corner 70 immediately — that is the test's job.",
          explain: [
            "First item, last item, a middle item, and two absences (one below, one above) — five probes that catch the classic demons.",
            "This is c-01's 'keep the baseline as oracle' discipline: linear search itself is the simplest oracle — the two must agree on every case.",
          ],
        },
        {
          kind: "visual",
          title: "One probe, half the world gone",
          ascii: `  sorted: [4, 9, 15, 21, 28, 36, 44, 51, 63, 70]   target 44
  ─────────────────────────────────────────────────────
  step 1: lo=0 hi=9      probe mid=4 (28)   28 < 44 → go right
          [ 4  9 15 21 28│36 44 51 63 70]
           └── discarded ─┘└── survivors ──┘
  step 2: lo=5 hi=9      probe mid=7 (51)   51 > 44 → go left
                                        [36 44│51 63 70]
  step 3: lo=5 hi=6      probe mid=5 (36)   36 < 44 → go right
                                        [36│44]
  step 4: lo=6 hi=6      probe mid=6 (44)   FOUND (4 steps)`,
          caption: "10 → 5 → 2 → 1 candidates. Every probe buys half the remaining world — the phone book, mechanized.",
        },
        {
          kind: "heading",
          text: "Step by step: your own, tested",
        },
        {
          kind: "steps",
          title: "Build it without the demons",
          items: [
            "Start from the traced version: fences lo = 0, hi = len - 1; loop `while lo <= hi`; probe mid = (lo + hi) // 2.",
            "Three-way branch: equal → return; less → lo = mid + 1; greater → hi = mid - 1. Both moves go PAST mid — no survivor includes the probe.",
            "Run the trace on paper for a 10-item list, target = last item. If your loop exits before comparing it, you have demon one — fix the condition.",
            "Write the four-corner test (first, last, middle, absent-below, absent-above) and run it against your version.",
            "Cross-check against linear search on a few dozen random cases — the two must agree everywhere (c-01's oracle discipline).",
            "Only then trust it. A binary search that has never eaten its own corners is a stranger.",
          ],
        },
      ],
      terms: [
        { term: "binary search", definition: "Search by probing the middle of the remaining range and discarding the half the answer cannot be in. Requires sorted data; O(log n) steps." },
        { term: "precondition", definition: "A requirement an algorithm's correctness depends on — here, sortedness. Violating it does not necessarily crash; it silently lies." },
        { term: "fences (lo / hi)", definition: "The inclusive index bounds the answer must lie between. Each probe moves one fence PAST the middle, guaranteeing progress." },
        { term: "off-by-one error", definition: "A boundary bug — here, the wrong loop condition (< versus <=) or a fence that fails to move past mid. Signature: silent wrong answers at the corners." },
        { term: "four-corner test", definition: "First item, last item, middle item, absence below, absence above — the five probes that catch binary search's classic demons." },
      ],
      mistakes: [
        {
          mistake: "Running binary search on unsorted data.",
          why: "Every comparison trusts the ordering; on unsorted input the algorithm discards the half containing the answer and returns -1 with a straight face.",
          fix: "The precondition is part of the algorithm: sort first (and know the sort's cost), or keep the data sorted by construction — or use linear search if the search is rare.",
        },
        {
          mistake: "`while lo < hi` — never checking the fence-meeting case.",
          why: "When the fences meet ON the answer, the loop exits first; the last item and its neighbors report not-found. No crash, pure lie.",
          fix: "`while lo <= hi` — loop while any candidate remains — then prove it with the four-corner test (last item first: it is the demon's favorite hiding place).",
        },
        {
          mistake: "`hi = mid` instead of `hi = mid - 1` (with the <= loop).",
          why: "The probed item stays inside the fences; when the fences collapse onto it, the loop can repeat the same probe forever — an infinite loop, not an answer.",
          fix: "Both moves go past the probe: lo = mid + 1 and hi = mid - 1. The range must shrink every iteration.",
        },
        {
          mistake: "Testing only with easy middle targets.",
          why: "The demons live at the boundaries — exactly the cases casual tests skip.",
          fix: "The four-corner test, always: first, last, a middle, absence below, absence above — checked against the linear oracle.",
        },
      ],
      takeaways: [
        "Binary search halves the candidates per probe: sorted data finds a million-item answer in ≤20 steps — O(log n), the doublings class.",
        "Sortedness is the precondition; violating it silently returns wrong answers — the most dangerous bug costume there is.",
        "The loop is three lines with two demon lines: `while lo <= hi`, and both fences move PAST mid. Corners are where the demons live.",
        "The four-corner test (first, last, middle, absent both sides) — plus the linear-search oracle — is the acceptance ceremony.",
        "Sort once, search many times: the ticket price amortizes exactly when search frequency is high.",
      ],
      quiz: [
        {
          id: "c-02-q1",
          prompt: "Binary search returns -1 for a value that IS in the list — the last item. The likeliest cause is…",
          options: [
            { text: "The list is sorted, which confuses the algorithm", correct: false, feedback: "Sorted is the requirement, not the problem." },
            { text: "The loop condition is `lo < hi`: when the fences meet ON the last item, the loop exits without probing it", correct: true, feedback: "Demon one, exactly: the never-checked fence. The four-corner test catches it on the 'last item' probe immediately." },
            { text: "Integer division rounds the wrong way", correct: false, feedback: "(lo + hi) // 2 rounds down, which is safe for both fence moves as taught." },
            { text: "The target is at an even index", correct: false, feedback: "Parity has nothing to do with it — positions at the CORNERS do." },
          ],
          explanation: "The < versus <= demon skips the lo == hi case — the answer can be sitting at the meeting point, unprobed. Fix the condition; test the corners.",
        },
        {
          id: "c-02-q2",
          prompt: "Roughly how many steps does binary search need at worst on a sorted list of 1,000,000 items?",
          options: [
            { text: "1,000,000 — one per item", correct: false, feedback: "That is linear search's worst case." },
            { text: "500,000 — half the list", correct: false, feedback: "The halving does far better than half." },
            { text: "About 20 — each step halves the candidates, and 2^20 ≈ 1,048,576", correct: true, feedback: "The doublings arithmetic: a million collapses to one in twenty halvings. O(log n) made concrete." },
            { text: "It depends on the machine's speed", correct: false, feedback: "Step COUNT is machine-independent — that is why we count steps, not seconds." },
          ],
          explanation: "Steps count doublings, not items: log₂(1,000,000) ≈ 20. The verified 100-item run took 7 steps — the same arithmetic, one table row up.",
        },
        {
          id: "c-02-q3",
          prompt: "Your data arrives unsorted, and you will search it twice. What is the honest engineering choice?",
          options: [
            { text: "Binary search anyway — it is faster, so the answer arrives sooner", correct: false, feedback: "On unsorted data it does not arrive sooner — it arrives WRONG. The precondition is not optional." },
            { text: "Linear search twice: sorting costs O(n log n) — more than the two O(n) scans it would serve", correct: true, feedback: "Exactly c-01's arithmetic: the sort is a ticket priced at n log n; two scans cost 2n. With rare searches the ticket is not worth buying." },
            { text: "Sort, then binary search, then unsort", correct: false, feedback: "The unsort adds a third pass to justify a ticket that was never worth its price." },
            { text: "It cannot be decided without timing the machine", correct: false, feedback: "Classes decide it for all machines at once: n log n > 2n for every n above a small threshold." },
          ],
          explanation: "Sort-once-search-many pays off at high frequency. Twice is not high frequency: 2n beats n log n, and no stopwatch is needed to say so.",
        },
      ],
    },

    // ------------------------------------------------------------- c-03
    {
      slug: "c-03",
      title: "Selection and Insertion Sort",
      minutes: 35,
      summary:
        "Build two simple sorts and feel their quadratic cost — the algorithms every faster sort is measured against.",
      kind: "coding",
      objectives: [
        "Implement selection sort and insertion sort from scratch, tracing every pass",
        "Count each one's comparisons and derive the n(n-1)/2 pattern — the O(n²) class made concrete",
        "Explain the two sorts' different characters: fewer swaps versus early exit on nearly-sorted data",
        "Say honestly when a simple sort is good enough — and when the quadratic wall arrives",
      ],
      why: "Sorting is the classic algorithm problem because its cost is felt immediately: real data work sorts constantly, and the gap between n² and n log n is the gap between a dashboard that loads and one that times out. Before meeting the fast sorts you build the two honest simple ones — not as museum pieces, but because they are genuinely right for small and nearly-sorted data, because their traced passes teach the loop-thinking every algorithm uses, and because feeling 4,950 comparisons at n = 100 makes merge sort's ~600 feel like what it is: a breakthrough.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons c-01 and c-02 (linear search — both sorts are searches wearing work clothes), b-07 (Counting Operations) and b-08 (the complexity classes). Swapping via tuple assignment from A1.",
        },
        {
          kind: "heading",
          text: "Two ways to sort a handful",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The two card players",
          text: "Given a hand of cards to order, people naturally become one of two sorts. The SELECTOR scans the whole hand for the smallest card, puts it first, and repeats on the rest — methodical, fixed pace, every card examined every pass. The INSERTER holds the first card, takes the next, and slides it left into its place among the already-ordered cards — one card at a time grows a sorted front. Both finish with the same order; their differences are all in the moves between.",
        },
        {
          kind: "heading",
          text: "Selection sort: champion the minimum",
        },
        {
          kind: "text",
          text: "**Selection sort** divides the list into a sorted front and an unsorted back. Each pass scans the unsorted back for its smallest item and swaps that item into place at the boundary. Watch every pass on five scores, traced for real:",
        },
        {
          kind: "code",
          title: "Selection sort, pass by pass",
          lang: "python",
          code: `def selection_sort(items):
    for i in range(len(items)):
        smallest = i
        for j in range(i + 1, len(items)):
            if items[j] < items[smallest]:
                smallest = j
        items[i], items[smallest] = items[smallest], items[i]
        print(f"after pass {i + 1}: {items}")
    return items

scores = [23, 17, 91, 12, 60]
selection_sort(scores)`,
          output: `after pass 1: [12, 17, 91, 23, 60]
after pass 2: [12, 17, 91, 23, 60]
after pass 3: [12, 17, 23, 91, 60]
after pass 4: [12, 17, 23, 60, 91]
after pass 5: [12, 17, 23, 60, 91]`,
          outputNote: "Real executed session — python3 3.12. Note the sort is IN PLACE (a-02's mutation): the caller's list is rewritten.",
          explain: [
            "Pass 1 scans indices 1..4, finds 12 smallest, swaps it to the front: [12, 17, 91, 23, 60].",
            "Pass 2's scan finds 17 already smallest — the 'swap' is an item with itself (pass 2's line looks unchanged).",
            "Passes 3 and 4 place 23 and 60; pass 5 scans an empty back range and touches nothing. Sorted.",
            "Every pass does the FULL scan regardless of what it finds — selection sort never takes a hint.",
          ],
        },
        {
          kind: "heading",
          text: "Insertion sort: grow the sorted front",
        },
        {
          kind: "text",
          text: "**Insertion sort** keeps the front of the list sorted at all times. Each step takes the next unsorted item (the **key**) and slides it left into its correct place among the ordered cards before it:",
        },
        {
          kind: "code",
          title: "Insertion sort, card by card",
          lang: "python",
          code: `def insertion_sort(items):
    for i in range(1, len(items)):
        key = items[i]
        j = i - 1
        while j >= 0 and items[j] > key:
            items[j + 1] = items[j]
            j -= 1
        items[j + 1] = key
        print(f"after placing {key}: {items}")
    return items

cards = [7, 2, 9, 4]
insertion_sort(cards)`,
          output: `after placing 2: [2, 7, 9, 4]
after placing 9: [2, 7, 9, 4]
after placing 4: [2, 4, 7, 9]`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "Placing 2: 7 shifts right, 2 takes the front. The first two cards are now a sorted front.",
            "Placing 9: nothing before it is larger — zero shifts, one comparison. Insertion sort DOES take hints.",
            "Placing 4: 9 and 7 each shift right; 4 lands between 2 and 7. Done — four cards, three placements.",
          ],
        },
        {
          kind: "heading",
          text: "The quadratic wall, counted",
        },
        {
          kind: "text",
          text: "Both sorts walk every pair — n(n-1)/2 comparisons in the pattern b-07 taught. Here is selection sort's comparison count, growing exactly as the quadratic class promises:",
        },
        {
          kind: "code",
          title: "Counting the passes: the n(n-1)/2 pattern, verified",
          lang: "python",
          code: `def count_selection(n):
    comparisons = 0
    for i in range(n):
        for j in range(i + 1, n):
            comparisons += 1
    return comparisons

for n in (5, 10, 50, 100):
    print(n, "->", count_selection(n), "comparisons")`,
          output: `5 -> 10 comparisons
10 -> 45 comparisons
50 -> 1225 comparisons
100 -> 4950 comparisons`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "Each x10 in size multiplies the work by ~x100: 5→10 doubles... no — QUADRUPLES (10→45); 10→50 is ×27; 50→100 is ×4. The exponent is the story: O(n²).",
            "At n = 100: 4,950 comparisons for a sort a human could do by eye. At n = 10,000: ~50,000,000 — the wall.",
            "This is the count both simple sorts pay in their worst cases — the number merge sort is about to crush.",
          ],
        },
        {
          kind: "table",
          title: "The two simple sorts, compared honestly",
          headers: ["Property", "Selection sort", "Insertion sort"],
          rows: [
            ["Comparisons (worst)", "n(n-1)/2 — always, regardless of input", "n(n-1)/2 — but ONLY on reversed input"],
            ["Best case", "Still n(n-1)/2 — never takes hints", "n - 1 comparisons on already-sorted data — takes every hint"],
            ["Swaps / writes", "At most n - 1 — the fewest of any sort", "Up to n²/2 shifts — the writes are the work"],
            ["Character", "Methodical: full scan, minimal movement", "Adaptive: nearly-sorted data finishes nearly instantly"],
            ["Right place", "Tiny lists where writes are precious", "Small or NEARLY-SORTED data — its superpower"],
          ],
          caption: "Same class, different characters. Insertion sort's best case is why it survives inside real systems (c-05 shows where).",
        },
        {
          kind: "visual",
          title: "One pass of each, side by side",
          ascii: `  SELECTION — scan the back, swap the champion forward
  back: 17 91 [23] 60   smallest found: 17 (already at edge)
  [ 12 │ 17 91 23 60 ]→ pass ends; boundary moves one right
        sorted│unsorted      one swap max per pass

  INSERTION — take the next card, slide it left into place
  sorted: [2 7 9]   next card: 4
  [2 7 9│4] → [2 7 _ 9] → [2 _ 7 9] → [2 4 7 9]
   key=4    shift 9    shift 7      place the key
   the sorted front grows by one; shifts only while larger`,
          caption: "Selection looks outward (find the best, move it in); insertion looks leftward (bring the new card to its place). Two characters, one quadratic class.",
        },
        {
          kind: "heading",
          text: "Step by step: feel the wall yourself",
        },
        {
          kind: "steps",
          title: "From five cards to the wall",
          items: [
            "Run the traced selection sort on 5 items; read every pass. Then the traced insertion sort; read every placement.",
            "Add a counter to each (b-07's discipline) and run both on the same shuffled 20-item list. Compare counts — and explain the difference from the table's 'character' rows.",
            "Now run insertion sort on an ALREADY-SORTED 20-item list. The counter collapses to 19 — the best case, live.",
            "And selection sort on that same sorted list: no change — the full 190. The methodical character, live.",
            "Scale to n = 100, then 1,000, with counters only (no traces — the printout would be a book). Watch the quadratic shape: ×100 items → ×10,000 work.",
            "Write the one-sentence verdict: at what n does this stop being acceptable in your own work? That number — not a fashion — is when you reach for c-04.",
          ],
        },
      ],
      terms: [
        { term: "selection sort", definition: "Each pass scans the unsorted back for its minimum and swaps it to the sorted front's boundary. Always n(n-1)/2 comparisons; at most n-1 swaps." },
        { term: "insertion sort", definition: "Grows a sorted front by sliding each new item (the key) left into its place. Worst n(n-1)/2 comparisons; best n-1 on already-sorted input." },
        { term: "key", definition: "In insertion sort, the item currently being placed — held aside while larger items shift right to open its slot." },
        { term: "in-place sort", definition: "A sort that rearranges the caller's list itself (mutation, a-02) rather than building a new container." },
        { term: "adaptive", definition: "An algorithm whose cost improves on partially-ordered input — insertion sort's best case is the definition." },
      ],
      mistakes: [
        {
          mistake: "In selection sort, swapping inside the inner loop the moment a smaller item is seen.",
          why: "It still sorts (after a fashion) but explodes the swap count — the design's virtue is ONE swap per pass, after the full scan.",
          fix: "The inner loop only RECORDS the smallest index; the single swap happens after the scan completes.",
        },
        {
          mistake: "In insertion sort, overwriting the key's slot before saving the key.",
          why: "`items[j + 1] = items[j]` shifts rightwards and clobbers as it goes; lose the key and it is gone.",
          fix: "Save the key first (`key = items[i]`), shift with the while loop, then write the key into the opened slot — the traced version's exact order.",
        },
        {
          mistake: "Assuming both simple sorts are always wasteful.",
          why: "Insertion sort on nearly-sorted data is close to linear — often the fastest choice for small or almost-ordered inputs, and it runs inside industrial sorts for exactly that reason (c-05).",
          fix: "Judge by input character: tiny → any; nearly-sorted → insertion; large → the c-04/c-05 league.",
        },
        {
          mistake: "Reporting a stopwatch time as 'the cost'.",
          why: "Wall-clock numbers vary by machine and mood; the honest currency of this course is counted comparisons — reproducible everywhere.",
          fix: "Counters in the loops (b-07), then the class arithmetic: n(n-1)/2, O(n²).",
        },
      ],
      takeaways: [
        "Selection sort: full scan per pass, one swap per pass, never takes hints — n(n-1)/2 comparisons always.",
        "Insertion sort: grow the sorted front, slide each key left — adaptive, near-linear on nearly-sorted data.",
        "Both live in the quadratic class: ×10 items → ×100 work. At n = 100 that is 4,950 comparisons; at n = 10,000 it is 50 million — the wall.",
        "Both sort IN PLACE: the caller's list is mutated (a-02's move, announced).",
        "Simple sorts are not shameful: small and nearly-sorted data are their honest home — the wall is where c-04 begins.",
      ],
      quiz: [
        {
          id: "c-03-q1",
          prompt: "Selection sort runs on an ALREADY-SORTED 20-item list. How many comparisons does it make?",
          options: [
            { text: "19 — it notices nothing needs moving", correct: false, feedback: "That is insertion sort's best case; selection sort never takes hints." },
            { text: "190 — the full n(n-1)/2, same as on any input: the scan happens regardless of what it finds", correct: true, feedback: "The methodical character: every pass scans the entire back whether or not everything is already in place." },
            { text: "0 — sorted input means no work", correct: false, feedback: "Selection sort has no way to NOTICE sortedness; it must scan to be sure." },
            { text: "20 log 20 — it adapts partially", correct: false, feedback: "No adaptivity here: that number belongs to the next lesson's league." },
          ],
          explanation: "Selection sort's scans are unconditional: n(n-1)/2 on every input — the price of its simplicity, counted.",
        },
        {
          id: "c-03-q2",
          prompt: "Insertion sort on the same sorted 20-item list makes only 19 comparisons. Why the difference from selection sort's 190?",
          options: [
            { text: "Insertion sort cheats by checking sortedness first", correct: false, feedback: "No pre-check exists — the difference is structural, not a shortcut bolted on." },
            { text: "Each new key compares once against its left neighbor, finds it smaller, and stops immediately — the while loop's condition fails on the first try, every time", correct: true, feedback: "Exactly: adaptivity by design. On sorted input each placement is one comparison and zero shifts — n-1 total." },
            { text: "It skips every other element", correct: false, feedback: "Every card is placed; skipping would produce unsorted output." },
            { text: "Lucky input, unlucky measurement", correct: false, feedback: "Not luck — a guaranteed best case, reproducible on every run (the lesson ran it live)." },
          ],
          explanation: "The while loop exits when the left neighbor is not larger — on sorted data, immediately. One comparison per card: near-linear, the property that keeps insertion sort employed inside bigger algorithms.",
        },
        {
          id: "c-03-q3",
          prompt: "Your data is 40 rows long and nearly sorted (a user just edited two rows). Which sort is the honest choice?",
          options: [
            { text: "Merge sort — the best class wins", correct: false, feedback: "At n = 40 the class is irrelevant: counts like 780 vs ~240 are microseconds either way, and merge sort allocates new lists to do it." },
            { text: "Insertion sort — 40 items, nearly sorted: its adaptive best case is close to one comparison per row", correct: true, feedback: "Exactly its honest home: small and nearly-ordered. The edit touched two rows; insertion sort places two keys and verifies the rest." },
            { text: "Selection sort — fewest swaps", correct: false, feedback: "Its minimal swaps are real, but it pays the full 780 comparisons to get them — on nearly-sorted data, wasteful." },
            { text: "No sort — rearrange the two rows by hand", correct: false, feedback: "Hand-fixing data structures is how pipelines rot; the sort costs three lines and is always right." },
          ],
          explanation: "Input character chooses the algorithm: small + nearly-sorted → insertion sort, close to linear. The big sorts earn their keep at scale, not at 40 rows.",
        },
      ],
    },

    // ------------------------------------------------------------- c-04
    {
      slug: "c-04",
      title: "Merge Sort",
      minutes: 35,
      summary:
        "Meet divide-and-conquer and the n log n breakthrough — sort by merging, the algorithm that scales.",
      kind: "coding",
      objectives: [
        "Explain divide-and-conquer: split until trivial, solve the pieces, merge the results",
        "Implement the merge of two sorted lists, tracing the two-finger walk",
        "Trace merge sort's recursion tree and count its levels: log n of them, n work each",
        "State merge sort's guarantees — n log n always, stable, at the price of extra memory",
      ],
      why: "The quadratic wall from c-03 is real: 10,000 items means ~50 million comparisons. Merge sort breaks the wall with one idea — a sorted list of one item is free, and merging two sorted lists costs one pass — composed through divide-and-conquer into guaranteed n log n. That single class drop is the difference between seconds and hours at scale, it is the backbone of every serious sorting system (databases, languages' built-ins, external sorts bigger than memory), and it is your first structure whose RECURSION is the algorithm — the exact shape Module 3's second half formalizes.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson c-03 (the simple sorts and the 4,950-counted wall), b-08 (the n log n class in the table of five), and A1's recursion-free confidence — this lesson BUILDS the recursion gently; c-07 makes it formal.",
        },
        {
          kind: "heading",
          text: "Two sorted piles",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The two-finger merge",
          text: "Two stacks of exam papers, each already alphabetized. To merge them into one alphabetized stack: point a finger at the top of each, take whichever name comes first, set it on the output pile, advance that finger. When one stack runs out, slide the rest of the other stack on top — it is already sorted. One pass, two fingers, and the sortedness of the parts becomes the sortedness of the whole.",
        },
        {
          kind: "heading",
          text: "The merge, executed",
        },
        {
          kind: "text",
          text: "The whole algorithm's engine is this one function. Two indexes (`i` into left, `j` into right — the fingers), take the smaller front item, then sweep the remainders:",
        },
        {
          kind: "code",
          title: "Merging two sorted lists — the two-finger walk",
          lang: "python",
          code: `def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out

print(merge([12, 23, 91], [17, 60]))`,
          output: `[12, 17, 23, 60, 91]`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "Fingers: 12 vs 17 → take 12; 23 vs 17 → take 17; 23 vs 60 → take 23; 91 vs 60 → take 60; left list exhausted → extend with [91].",
            "Note the `<=`: on ties the LEFT item goes first — that single character is what makes merge sort STABLE (c-06 explains why that matters).",
            "Cost: every item is appended exactly once — one pass, linear in the total. Sortedness of parts, purchased wholesale.",
          ],
        },
        {
          kind: "heading",
          text: "Divide, then conquer",
        },
        {
          kind: "text",
          text: "**Merge sort** needs sorted halves — and its own trick supplies them: sort a half the same way, recursively, until the pieces are single items (a list of one IS sorted — the **base case**). Watch the whole machinery on five items, each merge printed as it happens, indentation showing depth:",
        },
        {
          kind: "code",
          title: "Merge sort, every merge visible",
          lang: "python",
          code: `def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out

def merge_sort(items, depth=0):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left = merge_sort(items[:mid], depth + 1)
    right = merge_sort(items[mid:], depth + 1)
    merged = merge(left, right)
    print("  " * depth + f"merge {left} + {right} -> {merged}")
    return merged

print(merge_sort([23, 12, 91, 17, 60]))`,
          output: `  merge [23] + [12] -> [12, 23]
    merge [17] + [60] -> [17, 60]
  merge [91] + [17, 60] -> [17, 60, 91]
merge [12, 23] + [17, 60, 91] -> [12, 17, 23, 60, 91]
[12, 17, 23, 60, 91]`,
          outputNote: "Real executed session — python3 3.12. Indentation mirrors recursion depth — the call stack (a-03) growing and shrinking.",
          explain: [
            "The split is unglamorous — halves by the middle — and the sortedness is built entirely in the merges.",
            "Read bottom-up in the left column: singletons pair into twos, twos merge into threes and fours, and the final merge assembles all five.",
            "Every level of the tree touches n items total; there are log₂ n levels — the n log n arithmetic, arriving next as a count.",
          ],
        },
        {
          kind: "visual",
          title: "The recursion tree on 8 items",
          ascii: `  SPLIT (free)                        MERGE (the work)
  ┌───────────────────┐              ┌───────────────────┐
  │ [38 27 43 3 9 82 10 1]           │  8 sorted items    │
  │  split→ split→ split→            │      ▲ final merge: n
  │ [38][27][43][3][9][82][10][1]    │  ┌───┴────┐
  │   each: sorted (base case)       │  4+4 → two n/2 merges
  │                                  │  ┌─┴─┐  ┌─┴─┐
  │                                  │  2+2 2+2 → four n/4
  └───────────────────┘              └───────────────────┘
  levels of merging: log₂ 8 = 3        work per level: n items
  total: n × log n  →  O(n log n)      (b-08's table row, alive)`,
          caption: "Splitting costs nothing but copies; ALL the sorting happens in the merges. log n levels × n work per level = the breakthrough.",
        },
        {
          kind: "heading",
          text: "The breakthrough, counted",
        },
        {
          kind: "text",
          text: "c-03 counted 4,950 comparisons for a simple sort at n = 100. Here is merge sort on the same-sized problem, worst-case input (reversed), counted for real:",
        },
        {
          kind: "code",
          title: "Merge sort's counted comparisons on reversed 100 items",
          lang: "python",
          code: `comparisons = 0

def merge(left, right):
    global comparisons
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        comparisons += 1
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    out.extend(left[i:])
    out.extend(right[j:])
    return out

def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))

worst = list(range(100, 0, -1))
ordered = merge_sort(worst)
print(ordered[:5], "...")
print("merge-sort comparisons (reversed 100):", comparisons)`,
          output: `[1, 2, 3, 4, 5] ...
merge-sort comparisons (reversed 100): 356`,
          outputNote: "Real executed session — python3 3.12. Reversed input is the simple sorts' worst case; for merge sort it is just Tuesday.",
          explain: [
            "356 versus 4,950 — the same hundred items, the same worst-case input, a 14× gap that WIDENS with n (the classes diverge).",
            "The guarantee is the headline: reversed, shuffled, or sorted — merge sort's count stays in the same narrow band. No lucky input required, no unlucky one feared.",
            "At n = 1,000,000 the gap is ~50 billion versus ~20 million: the wall, demolished.",
          ],
        },
        {
          kind: "table",
          title: "Merge sort's ledger, honestly kept",
          headers: ["Property", "Merge sort", "Meaning"],
          rows: [
            ["Comparisons", "n log n — always, every input", "The guarantee: no worst-case surprise, unlike quicksort (c-05)"],
            ["Stability", "Stable (ties keep their order)", "Safe for the multi-key sorting of c-06"],
            ["Memory", "Builds new lists — O(n) extra", "The price of the guarantee; c-03's sorts needed none"],
            ["Parallelism", "Halves are independent", "Why giant external sorts (bigger than RAM) are merge sorts"],
          ],
          caption: "Guaranteed fast, stable, and calm — bought with extra memory. Engineering is the honest bookkeeping of prices.",
        },
        {
          kind: "heading",
          text: "Step by step: build it as the tree says",
        },
        {
          kind: "steps",
          title: "The recursion, assembled in order",
          items: [
            "Write merge() alone and test it on paper pairs: ([1, 3], [2]), ([], [5]), ([2, 2], [2]). The empty-list case matters — the while loop skips it and extend sweeps.",
            "Write merge_sort with the base case first: length ≤ 1 returns the list as-is. Read that line aloud — it is the load-bearing sentence.",
            "The split: mid = len // 2; recurse on items[:mid] and items[mid:]. Add the depth-print trace and run on 5 items — the lesson's own output should greet you.",
            "Count comparisons on reversed 100 (the counter version) — expect a number near 356, never near 4,950.",
            "Break the base case on purpose (length < 1) and watch infinite recursion arrive — RecursionError is c-07's subject, met here as a preview: the base case is what stops the fall.",
            "Cross-check against sorted() on random inputs — the oracle discipline from c-02, now for sorting.",
          ],
        },
      ],
      terms: [
        { term: "divide and conquer", definition: "Solve by splitting into independent subproblems, solving those (often recursively), and combining the results. Splitting is cheap; the combine is where merge sort does its work." },
        { term: "merge", definition: "Combine two sorted lists into one sorted list in a single pass: compare fronts, take the smaller, sweep remainders. Linear in total length." },
        { term: "base case", definition: "The size at which the recursion stops and answers directly — a list of one item is already sorted. Without it, the fall never ends." },
        { term: "recursion tree", definition: "The picture of a divide-and-conquer run: splits fanning down to base cases, merges fanning back up. Depth log n; width n per level." },
        { term: "stable sort", definition: "A sort that preserves the original relative order of equal keys — merge sort's <= merge guarantees it, and c-06 depends on it." },
      ],
      mistakes: [
        {
          mistake: "Forgetting the remainders — merging only while both lists are non-empty.",
          why: "When one list exhausts, the other's tail is already sorted and belongs on the output; dropping it loses items silently.",
          fix: "The two extends after the loop: out.extend(left[i:]); out.extend(right[j:]). Exactly one runs on real data — the empty one contributes nothing.",
        },
        {
          mistake: "Sorting the halves with a different sort 'to keep it simple' — halves of halves.",
          why: "The design's power is the recursion all the way to singletons; stopping early re-imports the quadratic cost for the bottom levels.",
          fix: "Recurse to the base case (or, in tuned systems, to small-enough chunks handed to insertion sort — c-05 shows real built-ins doing exactly that).",
        },
        {
          mistake: "Using < instead of <= in the merge.",
          why: "Ties then take from the RIGHT list, breaking stability — equal keys come out in the wrong original order, which c-06's multi-key sorts will expose.",
          fix: "`left[i] <= right[j]` — on ties, the left item (the one that came first in the input) goes first. One character of discipline.",
        },
        {
          mistake: "Believing merge sort sorts the caller's list in place.",
          why: "merge_sort RETURNS a new sorted list; the caller's original is untouched (a pure function, a-02's finest kind).",
          fix: "Bind the result: `ordered = merge_sort(items)`. If you need the name to change, rebind it explicitly — know that you did.",
        },
      ],
      takeaways: [
        "Merge = one linear pass over two sorted lists (two fingers, then sweep the tail) — the engine of the whole sort.",
        "Divide-and-conquer: split to singletons (base case: one item is sorted), merge back up — log n levels, n work per level.",
        "Guaranteed n log n on every input: 356 counted comparisons at n = 100 versus the simple sorts' 4,950 — and the gap widens with size.",
        "Stable (the <= merge) and calm — at the honest price of O(n) extra memory for the merged lists.",
        "This recursion IS the algorithm — the structure c-07 formalizes, and the shape behind every serious sorting system at scale.",
      ],
      quiz: [
        {
          id: "c-04-q1",
          prompt: "Where does merge sort's sortedness actually come from?",
          options: [
            { text: "The split — halving at the middle orders the data", correct: false, feedback: "The split is index arithmetic; it moves no data toward order." },
            { text: "The base case and the merge: singletons are sorted by definition, and every merge combines sorted parts into a larger sorted whole", correct: true, feedback: "Exactly: the recursion bottoms out in free sortedness, and merge — the only place comparisons happen — grows it upward." },
            { text: "The recursion depth — deeper calls sort more", correct: false, feedback: "Depth is the cost structure, not the source of order." },
            { text: "Python's sorted() inside the base case", correct: false, feedback: "The base case returns the singleton as-is; no help is called." },
          ],
          explanation: "Split free, merge working: sortedness enters at the base case and is compounded by each merge — divide-and-conquer in one sentence.",
        },
        {
          id: "c-04-q2",
          prompt: "Why is merge sort's cost n log n rather than n²?",
          options: [
            { text: "Because the merge uses two fingers, halving the comparisons", correct: false, feedback: "The merge is linear, not halved — the win is in how many merges happen per level, not per merge." },
            { text: "There are only log n LEVELS of merging (each split halves the problem), and each level touches all n items exactly once — n work × log n levels", correct: true, feedback: "The recursion tree's arithmetic: depth log n, width n per level. Compare c-03's nested loops: n passes × n-deep scans." },
            { text: "Because it skips already-sorted runs", correct: false, feedback: "That is adaptivity — insertion sort's (and Timsort's) trick; plain merge sort does not skip anything." },
            { text: "Because it runs in parallel on modern CPUs", correct: false, feedback: "The class holds on one humble single core — hardware never changes a class." },
          ],
          explanation: "log n levels, n per level. The same total work, arranged as a tree instead of a square — the whole breakthrough in one picture.",
        },
        {
          id: "c-04-q3",
          prompt: "What does the `<=` in the merge's comparison buy?",
          options: [
            { text: "Speed — <= is one machine instruction cheaper", correct: false, feedback: "No measurable speed difference; that is not what it is for." },
            { text: "Stability: on equal keys the LEFT item goes to the output first, preserving the original order of ties — the property c-06's multi-key sorting depends on", correct: true, feedback: "One character of discipline with downstream consequences: stable sorting composes into multi-criteria sorts (sort by A, then by B, and B's ties keep A's order)." },
            { text: "Correctness — < would fail to sort", correct: false, feedback: "With < the list still ends up sorted — but ties come out reordered. A silent contract violation, not a crash." },
            { text: "Memory efficiency", correct: false, feedback: "Memory use is identical either way." },
          ],
          explanation: "The tie-handling character decides stability. `<=` keeps left-first on ties, making merge sort a stable sort — a property worth more than it looks (c-06).",
        },
      ],
    },

    // ------------------------------------------------------------- c-05
    {
      slug: "c-05",
      title: "Quicksort and Built-ins",
      minutes: 30,
      summary:
        "Understand quicksort's gamble — brilliant averages, a worst case to respect — and why the working answer is the built-in sort.",
      kind: "coding",
      objectives: [
        "Explain the partition move: one pivot, everything smaller left, everything larger right, pivot permanently placed",
        "Trace a partition pass and name the invariant it maintains",
        "Explain quicksort's gamble: O(n log n) average, O(n²) worst, and what input triggers the worst case for a last-element pivot",
        "Say what Python's sorted() is (Timsort), what it guarantees, and why hand-rolled sorts lose in production",
      ],
      why: "Quicksort is the most-quoted algorithm in interviews and the most misunderstood in practice: a brilliant average-case sort whose worst case is the same quadratic wall you just escaped — and which real data (already-sorted input!) can trigger. Meeting it honestly teaches the deepest lesson of this module: average-case promises and worst-case guarantees are different contracts. And then the pragmatic landing: Python's sorted() is Timsort — merge sort's guarantees married to insertion sort's adaptivity — engineered for years and waiting for you in one call. Knowing when to use the built-in IS the professional skill.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons c-03 (the quadratic wall), c-04 (divide-and-conquer and the recursion tree), and b-08 (average versus worst case in the classes table).",
        },
        {
          kind: "heading",
          text: "Choosing a referee",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Line up by the referee",
          text: "A coach sorts a squad by height without measuring anyone: pick one player as the REFEREE. Everyone shorter lines up on the referee's left; everyone taller on the right; the referee stands between them — placed, forever, exactly one position from each end guaranteed... at least one: everyone-else-shorter. Now sort each side the same way. Each referee is placed for good the moment they step in.",
        },
        {
          kind: "heading",
          text: "The partition: one item placed forever",
        },
        {
          kind: "text",
          text: "**Quicksort**'s engine is **partition**: choose a **pivot** (this course uses the last item), sweep the rest, and rearrange so that everything ≤ pivot sits left of it and everything > sits right. The pivot lands at its FINAL sorted position — the only item anywhere guaranteed its place. Traced for real:",
        },
        {
          kind: "code",
          title: "Partition — the pivot's permanent home",
          lang: "python",
          code: `def partition(items, lo, hi):
    pivot = items[hi]
    i = lo - 1
    for j in range(lo, hi):
        if items[j] <= pivot:
            i += 1
            items[i], items[j] = items[j], items[i]
    items[i + 1], items[hi] = items[hi], items[i + 1]
    return i + 1

data = [23, 17, 91, 12, 60]
p = partition(data, 0, len(data) - 1)
print("pivot landed at index", p)
print(data)`,
          output: `pivot landed at index 3
[23, 17, 12, 60, 91]`,
          outputNote: "Real executed session — python3 3.12. In-place rearrangement — the caller's list mutated.",
          explain: [
            "Pivot = 60 (the last item). The sweep moves every item ≤ 60 toward the front: 23, 17, 12 end up (in that order) before it.",
            "60 lands at index 3 — its FINAL sorted position. Look at the result: left of 60 everything is smaller, right of it (91) larger. Nothing is sorted yet except the pivot — and everything is on the correct SIDE.",
            "The invariant the loop maintains: after each j, positions ≤ i hold items ≤ pivot, and positions between i and j hold items > pivot. The swap is the boundary moving.",
          ],
        },
        {
          kind: "text",
          text: "Quicksort then recurses on the two SIDES (the pivot is finished and stays put). In code, the loop `qs(lo, p - 1)` and `qs(p + 1, hi)` — the same divide-and-conquer skeleton as merge sort, with the work moved to BEFORE the recursion instead of after it.",
        },
        {
          kind: "heading",
          text: "The gamble, counted",
        },
        {
          kind: "text",
          text: "Everything depends on the pivot's landing: a middle-ish split gives merge sort's tree (n log n); a split at the edge gives one-sided recursion — n levels of n-decreasing scans, the quadratic wall again. And for a last-element pivot, one particular everyday input is maximally unlucky — input that is ALREADY SORTED:",
        },
        {
          kind: "code",
          title: "The same algorithm, two futures — counted",
          lang: "python",
          code: `def quick_count(items):
    comparisons = 0
    def qs(a):
        nonlocal comparisons
        if len(a) <= 1:
            return a
        pivot = a[-1]
        comparisons += len(a) - 1
        left = [x for x in a[:-1] if x <= pivot]
        right = [x for x in a[:-1] if x > pivot]
        return qs(left) + [pivot] + qs(right)
    return qs(items), comparisons

ordered = list(range(20))
shuffled = [19, 3, 11, 0, 16, 8, 5, 14, 2, 18, 7, 12, 1, 17, 10, 4, 13, 6, 15, 9]
print(quick_count(ordered))
print(quick_count(shuffled))`,
          output: `([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], 190)
([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], 57)`,
          outputNote: "Real executed session — python3 3.12. Same twenty items, same code: 190 versus 57 comparisons — a 3.3× gap that widens with n.",
          explain: [
            "Ordered input: every pivot (the last item of each stretch) is its stretch's MAXIMUM — the edge split every time. 19 + 18 + ... + 1 = 190 comparisons: n(n-1)/2, the c-03 wall.",
            "Shuffled input: pivots land middle-ish, the tree stays bushy — 57 comparisons, close to n log n ≈ 20 × 4.3 ≈ 86, actually beating it (random luck on exact splits).",
            "The gamble in one line: quicksort is brilliant when the data is mixed and wall-flower when the data is sorted — the exact input business pipelines produce daily.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The contract distinction this lesson exists for",
          text: "Quicksort's average is excellent and its worst is quadratic — a promise with an asterisk. Merge sort's guarantee has no asterisk. When someone quotes 'quicksort is faster', the honest reply is: on average, in practice, with a randomized or well-chosen pivot — all engineering, not contract. Production systems either engineer the pivot (random choice, median-of-three) or walk away to guaranteed algorithms.",
        },
        {
          kind: "heading",
          text: "The working answer: sorted()",
        },
        {
          kind: "text",
          text: "Python's built-in `sorted()` (and `list.sort()`) is **Timsort** — a hybrid of merge sort and insertion sort that keeps merge sort's n log n GUARANTEE while exploiting insertion sort's adaptivity: it detects already-sorted runs in real data (which is full of them) and merges those, falling back to insertion sort for small stretches. Stable, in-place for .sort(), battle-tested for two decades. The honest professional hierarchy:",
        },
        {
          kind: "table",
          title: "Which sort do you actually use?",
          headers: ["Situation", "Reach for", "Why"],
          rows: [
            ["Any production sorting", "`sorted(items)` / `items.sort()`", "Guaranteed n log n, stable, adaptive, maintained by thousands of engineers"],
            ["Learning, or a coding exercise that says 'implement a sort'", "This module's hand-rolled versions", "Understanding what the built-in does and why it is trustworthy"],
            ["Nearly-sorted small data inside your own algorithm", "Insertion sort (c-03)", "Its adaptive best case — which is exactly the role it plays INSIDE Timsort"],
            ["Data bigger than memory (external sorting)", "Merge-based, chunked", "Merge sort's sequential passes and independent halves are the design that scales to disk"],
          ],
          caption: "Hand-rolled sorts are for learning and for interviews. Production pays the built-in — a judgment this course states openly instead of pretending otherwise.",
        },
        {
          kind: "visual",
          title: "Two pivots, two trees",
          ascii: `  LUCKY PIVOT (middle-ish)          UNLUCKY PIVOT (edge)
  ┌────────────────────┐           ┌────────────────────┐
  │      [20 items]    │           │      [20 items]    │
  │    ┌────┴────┐     │           │        pivot = max │
  │  [10]       [9]    │           │      ┌──┴───┐      │
  │ ┌──┴─┐    ┌─┴─┐    │           │    [18]    []       │
  │[5]  [4] [4] [4]    │           │    ┌─┴─┐             │
  └────────────────────┘           │  [17] []  ... ×19    │
   bushy: log n levels             └────────────────────┘
   → n log n (57 counted)           ladder: n levels
                                    → n²/2 (190 counted)`,
          caption: "Same code, two shapes. The pivot's landing IS the tree's shape — quicksort's whole gamble in one drawing.",
        },
        {
          kind: "heading",
          text: "Step by step: feel the gamble, then use the built-in",
        },
        {
          kind: "steps",
          title: "The honest drill",
          items: [
            "Run the partition trace on paper for [23, 17, 91, 12, 60]: write the invariant's state after every j. The machine's output (pivot at 3) is your answer key.",
            "Run the counted quicksort on ordered then shuffled 20 — then on ordered 40. Watch the unlucky case quadruple while the lucky case barely doubles.",
            "Now add the classic engineering fix: choose the pivot RANDOMLY (random.choice(a)) and run on ordered 20 ten times. The counts scatter into the healthy range — the gamble, managed.",
            "Benchmark nothing by stopwatch — counters only (b-07's rule). The classes are the argument.",
            "Finally, replace the whole exercise with `sorted(ordered)` — one call, guaranteed, stable. Read its documentation line: 'Timsort... performs well on many kinds of real-world data.'",
            "Write the one-sentence verdict for your own work: hand-rolled to learn, built-in to ship.",
          ],
        },
      ],
      terms: [
        { term: "quick sort", definition: "Divide-and-conquer via partition: a pivot is placed in its final position each round, sides recurse. Brilliant n log n average; quadratic worst on unlucky pivots." },
        { term: "pivot", definition: "The item a partition places permanently. Its landing index decides the split's balance — and therefore the recursion tree's shape." },
        { term: "partition", definition: "The rearranging sweep: everything ≤ pivot left, everything > right, pivot at its final index. Maintains its invariant with every swap." },
        { term: "in-place", definition: "Rearranging within the original list, O(1) extra memory — quicksort's advantage over merge sort's allocations (this course's version simplifies to new lists for clarity)." },
        { term: "Timsort", definition: "Python's built-in sort: merge sort's guarantee + insertion sort's adaptivity, exploiting real data's pre-sorted runs. Stable, n log n worst, sub-n log n on friendly data." },
      ],
      mistakes: [
        {
          mistake: "Quoting 'quicksort is O(n log n)' full stop.",
          why: "That is the AVERAGE, not the contract: the worst case is O(n²), and sorted input triggers it for a last-element pivot — the counted 190 vs 57 demo is the receipt.",
          fix: "Say the honest sentence: n log n average, quadratic worst, mitigated by pivot engineering (random or median-of-three). Contracts keep averages honest.",
        },
        {
          mistake: "Hand-rolling a sort in production code 'for speed'.",
          why: "A hand-rolled sort competes with Timsort — two decades of engineering, adaptivity, and a guarantee. Yours is slower in C terms and riskier in boundary terms (c-02's demons live in sorts too).",
          fix: "Use sorted() / .sort(). Hand-roll to learn (this module) or when an exercise demands it — and say which world you are in.",
        },
        {
          mistake: "Choosing the pivot as the first or last element on user data.",
          why: "Real data arrives pre-sorted or reverse-sorted more than chance suggests — exactly the inputs that make edge pivots maximal (or minimal) and the tree a ladder.",
          fix: "Random pivot, or median-of-three (first/middle/last), or accept a guaranteed algorithm (merge sort, heapsort) instead of engineering luck.",
        },
        {
          mistake: "Forgetting that this course's quicksort builds new lists per recursion.",
          why: "The classic in-place quicksort rearranges with O(log n) extra memory — that is its edge over merge sort; the teaching version trades that away for readability.",
          fix: "Know which version you are reading: the teaching version (clarity, allocation) versus the classic (in-place sweeps). The concepts — pivot, partition, gamble — are identical.",
        },
      ],
      takeaways: [
        "Partition places ONE item forever — the pivot — with everything smaller left and larger right. The invariant is the boundary's discipline.",
        "Quicksort's shape is the pivot's landing: middle-ish → bushy tree → n log n; edge → ladder → n²/2. Same code, both futures (190 vs 57, counted).",
        "Sorted input is quicksort's poison for an edge pivot — the everyday input business pipelines produce daily.",
        "The contract distinction: average-case promises (quicksort) versus guarantees (merge sort, Timsort). Production runs on guarantees or engineered luck.",
        "The working answer is sorted(): Timsort — guaranteed, stable, adaptive. Hand-rolled sorts are for learning; built-ins are for shipping.",
      ],
      quiz: [
        {
          id: "c-05-q1",
          prompt: "After one partition of [23, 17, 91, 12, 60] with pivot = last element, the verified result was [23, 17, 12, 60, 91] with the pivot at index 3. What is now guaranteed?",
          options: [
            { text: "The whole list is sorted except 91", correct: false, feedback: "Nothing is sorted except the pivot itself — order WITHIN each side is untouched." },
            { text: "Exactly one item — the pivot, 60 — is in its final sorted position, with everything ≤ it on the left and everything > on the right", correct: true, feedback: "The partition contract: one item permanently placed, both sides on the correct side. Recursion finishes the story." },
            { text: "The left side is sorted", correct: false, feedback: "23, 17, 12 happen to be the smaller items but NOT in sorted order — sides are separated, not sorted." },
            { text: "The list is half sorted", correct: false, feedback: "Quicksort does not sort halves; it places pivots. 'Half' is merge sort's story." },
          ],
          explanation: "Partition's guarantee is placement + separation: one pivot home forever, sides merely on the correct side. That single guaranteed placement per round is quicksort's whole engine.",
        },
        {
          id: "c-05-q2",
          prompt: "Why does ALREADY-SORTED input bring this course's quicksort to its knees?",
          options: [
            { text: "Sorted data cannot be compared", correct: false, feedback: "Comparisons work on any data; the cost structure is what changes." },
            { text: "The last element of a sorted stretch is its maximum, so every split is edge-of-range — a ladder of n levels, n(n-1)/2 comparisons total (the counted 190)", correct: true, feedback: "The worst pivot choice meets the worst possible input: maximal pivots, one-sided splits, the quadratic wall rebuilt from luck." },
            { text: "Sorted input makes the partition loop skip elements", correct: false, feedback: "The sweep examines every non-pivot item regardless of order; nothing is skipped." },
            { text: "Python detects sorted input and switches to a slow path", correct: false, feedback: "Nothing so theatrical — the arithmetic of edge splits is explanation enough." },
          ],
          explanation: "Sorted input + last-element pivot = maximal pivot every round = one-sided recursion = n(n-1)/2. The demo's 190 versus 57 is the whole lesson counted.",
        },
        {
          id: "c-05-q3",
          prompt: "Your teammate proposes replacing the project's sorted() calls with their hand-written quicksort 'for speed'. The strongest honest objection?",
          options: [
            { text: "Custom sorts are forbidden by Python's license", correct: false, feedback: "Nothing forbids them; the objection must be engineering, not law." },
            { text: "sorted() is Timsort: guaranteed n log n, stable, adaptive to real data's sorted runs — while the hand-rolled quicksort risks its quadratic worst case on everyday inputs, with zero measured speedup to show", correct: true, feedback: "The professional hierarchy in one sentence: guarantees, stability, adaptivity, and maintenance versus an unmeasured belief. If speed were truly the question, a benchmark would settle it (the module project does exactly that)." },
            { text: "Hand-written sorts are always slower", correct: false, feedback: "Not ALWAYS — and that overclaim is what makes the objection weak. The strong objection is about guarantees and evidence." },
            { text: "There is no objection — quicksort is famously the fastest", correct: false, feedback: "'Famously fast' is an average with an asterisk; production runs on contracts and measurements." },
          ],
          explanation: "The strongest objection cites the contract (guarantee, stability, adaptivity) and demands the missing evidence — the exact standard this course holds every claim to.",
        },
      ],
    },

    // ------------------------------------------------------------- c-06
    {
      slug: "c-06",
      title: "Sorting in Practice",
      minutes: 25,
      summary:
        "Sort real records by multiple criteria with stable sorts — key functions, tie-breaking tuples, and the composed-sorting pattern that runs reporting.",
      kind: "coding",
      objectives: [
        "Sort lists of records (dicts, tuples) with key= functions, forward and reverse",
        "Sort by multiple criteria using key tuples, including mixed directions (year descending, score descending)",
        "Explain and demonstrate stability: equal keys keep their prior order — and exploit it with composed single-key sorts",
        "Choose honestly between key tuples and composed sorts for multi-criteria ordering",
      ],
      why: "Real data is records — station names with ridership, students with year and score, transactions with date and amount — and the questions are multi-criteria: top stations, best per year, most recent largest transactions. The whole reporting layer of data work is 'sort this by that, then by that'. Python's key= interface (plus the stability c-04 built and guaranteed) makes every one of these a one-liner — once you know the three patterns this lesson teaches. This is the sorting lesson you will use every single working day.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson c-04 (merge sort and STABILITY — the property this lesson exploits), c-05 (why you use sorted()), and A1's tuples plus lambdas (re-anchored below where used).",
        },
        {
          kind: "heading",
          text: "The shelf by the door",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Sorting the shoe rack",
          text: "Sort a pile of shoes: by color, then by size within each color, then left-foot before right within each size. Nobody does this as one mysterious mega-criterion — you sort by the LAST key first, and each earlier sort preserves what the later ones decided (equal shoes keep their shelf). Stable sorting composes criteria like coats of lacquer: each layer dries without disturbing the last. Python lets you skip the layers too — one key that states all criteria at once.",
        },
        {
          kind: "heading",
          text: "Pattern one: key= — sort records by any field",
        },
        {
          kind: "text",
          text: "`sorted(items, key=…)` never compares the records themselves — it computes a **key** for each (a number, a string, a tuple — anything comparable) and sorts by that key. The `key` receives one record and returns its sort value; a `lambda` (A1 re-anchor: a one-line unnamed function) states it inline:",
        },
        {
          kind: "code",
          title: "Records sorted by a field — the daily one-liner",
          lang: "python",
          code: `stations = [
    {"name": "Umeda", "riders": 410000},
    {"name": "Kyoto", "riders": 152000},
    {"name": "Shibuya", "riders": 2240000},
    {"name": "Namba", "riders": 265000},
]
by_riders = sorted(stations, key=lambda s: s["riders"], reverse=True)
for s in by_riders:
    print(s["riders"], s["name"])`,
          output: `2240000 Shibuya
410000 Umeda
265000 Namba
152000 Kyoto`,
          outputNote: "Real executed session — python3 3.12. sorted() never touches the original list (c-04's purity) — by_riders is a new list of the SAME dicts.",
          explain: [
            "`key=lambda s: s['riders']` — for each station dict, the sort value is its riders number.",
            "`reverse=True` flips the order — largest first. The keys are still compared ascending; reverse is one honest flag.",
            "The records themselves move; the dicts are shared (a-01): the new list holds the same objects, ordered.",
          ],
        },
        {
          kind: "heading",
          text: "Pattern two: key tuples — multiple criteria at once",
        },
        {
          kind: "text",
          text: "Tuples compare element by element — (3, 91) beats (3, 84) on the first tie, and (3, 91) beats (2, 99) because the FIRST element decides. That makes a key TUPLE a multi-criterion sort in one expression. For mixed directions (year high first, then score high), negate the numbers you want descending:",
        },
        {
          kind: "code",
          title: "Year descending, then score descending — one key tuple",
          lang: "python",
          code: `students = [
    ("Aiko", 3, 91),
    ("Ben", 3, 84),
    ("Cleo", 2, 99),
    ("Dan", 2, 91),
]
by_year_then_score = sorted(students, key=lambda s: (-s[1], -s[2]))
print(by_year_then_score)`,
          output: `[('Aiko', 3, 91), ('Ben', 3, 84), ('Cleo', 2, 99), ('Dan', 2, 91)]`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "The key for Aiko is (-3, -91), for Cleo (-2, -99). Third-years (-3 < -2) all sort before second-years: year descending via negation.",
            "Within year 3: Aiko (-91) before Ben (-84) — score descending on the tie.",
            "Within year 2: Cleo before Dan — same rule. Two criteria, one key, one sort.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The negation trick and its honest limit",
          text: "Negating numbers flips their direction for free. Strings cannot be negated — for mixed directions on text, use pattern three (composed sorts) or the two-pass idiom: sort by the secondary key first, then by the primary key with a stable sort.",
        },
        {
          kind: "heading",
          text: "Pattern three: stability, composed",
        },
        {
          kind: "text",
          text: "c-04 guaranteed it; now it works for a living. sorted() is STABLE: records with EQUAL keys keep their current relative order. So you can compose criteria by sorting repeatedly — last criterion first — and each pass respects everything the previous passes decided:",
        },
        {
          kind: "code",
          title: "Stability, demonstrated and exploited",
          lang: "python",
          code: `rows = [("A", 2), ("B", 1), ("C", 2), ("D", 1)]
by_second = sorted(rows, key=lambda r: r[1])
print(by_second)`,
          output: `[('B', 1), ('D', 1), ('A', 2), ('C', 2)]`,
          outputNote: "Real executed session — python3 3.12. The B-before-D and A-before-C orders are stability made visible.",
          explain: [
            "All four keys were compared; the 1s came before the 2s — but WHOSE 1 first? B's, because B stood before D in the original list.",
            "Equal keys, original order preserved — that is the whole of stability, and Timsort guarantees it always.",
            "The exploit: sort by a secondary key first, then a primary key — the primary sort's stability preserves the secondary's decisions on every tie.",
          ],
        },
        {
          kind: "table",
          title: "The three patterns, when to use which",
          headers: ["Pattern", "Use it when", "Example shape"],
          rows: [
            ["Single key, optional reverse", "One criterion, any direction", "`sorted(rows, key=lambda r: r['date'], reverse=True)`"],
            ["Key tuple (negate for descending numbers)", "Multiple criteria, all numeric (or all same-direction)", "`key=lambda s: (-s['year'], -s['score'])`"],
            ["Composed stable sorts (last criterion first)", "Mixed directions on strings, or criteria too complex for one expression", "sort by name, then by date — date's ties keep name's order"],
          ],
          caption: "One criterion: key=. Numeric multi-criteria: key tuple. Anything else: compose stable sorts, weakest sort first.",
        },
        {
          kind: "heading",
          text: "Step by step: a real report, three lines",
        },
        {
          kind: "steps",
          title: "Top students per year, then overall",
          items: [
            "Take your records as a list of dicts or tuples (any shape — the key function adapts).",
            "One criterion: top by a single field with key= and reverse=True. Run it; read it aloud — does the order answer the question asked?",
            "Two numeric criteria: build the key tuple, negating each descending field. Verify ties break the way you intended (Aiko before Ben, in the demo).",
            "Mixed text directions: compose — sort by the secondary key first, then the primary; confirm the tie order survived (the two-pass stability drill).",
            "Sanity-check edges by hand: ties on every criterion, single record, empty list. sorted([]) is [] — but say so out loud once.",
            "And remember what you did NOT write: no comparison functions, no loops, no quicksort. Three lines of intent, one guaranteed engine.",
          ],
        },
      ],
      terms: [
        { term: "key function", definition: "A function receiving one record and returning its sort value. sorted() never compares records — only their computed keys." },
        { term: "key tuple", definition: "A multi-criterion sort value: tuples compare element by element, first element first — several criteria in one key." },
        { term: "stability (in sorting)", definition: "Equal keys keep their pre-sort relative order. Timsort guarantees it; it is what makes composed sorts and tie-preservation work." },
        { term: "composed sorting", definition: "Multiple stable sorts in sequence, last criterion first: each sort preserves what previous sorts decided on ties." },
        { term: "reverse=True", definition: "The flag flipping a sort's direction — equivalent to comparing keys descending; combines freely with key=." },
      ],
      mistakes: [
        {
          mistake: "Sorting records without key= (relying on default comparisons).",
          why: "Dicts do not compare at all (TypeError); tuples compare field by field — which may or may not be the criterion you meant, and cannot mix directions.",
          fix: "State the criterion explicitly with key=. The reader (and you, next month) should see WHAT is being sorted by.",
        },
        {
          mistake: "Trying to negate a string in a key tuple for descending text order.",
          why: "-name raises TypeError; negation is a numeric trick only.",
          fix: "For descending text: reverse the sort's direction across ALL criteria (if they all descend) or compose stable sorts — secondary key first, then primary with reverse=True.",
        },
        {
          mistake: "Assuming ties come out in arbitrary order and sorting around it 'just in case'.",
          why: "Python's sort is guaranteed stable — ties keep their prior order. Not knowing that leads to redundant tie-breaker fields and confused composed sorts.",
          fix: "Trust the guarantee and exploit it: composed sorts are the clean answer to mixed-direction multi-criteria ordering.",
        },
        {
          mistake: "Calling items.sort() on shared data and wondering why another view changed.",
          why: ".sort() is in-place mutation (a-02): every name for the list sees the new order.",
          fix: "sorted(items) for a new list, order where you need it; items.sort() only when the new order is the new truth everywhere.",
        },
      ],
      takeaways: [
        "key= states the criterion: sorted() compares computed keys, never the records — one field, any record shape, reverse= for direction.",
        "Key tuples give multi-criteria sorting in one expression; negate numbers for descending (text needs another route).",
        "Stability is a guarantee, not a hope: equal keys keep their prior order — so composed sorts (last criterion first) compose criteria like lacquer layers.",
        "Three patterns cover the reporting world: single key, key tuple, composed stable sorts. Choose by the criteria's shapes, not habit.",
        "This is the everyday face of the whole sorting module: the engine is c-04/c-05's; the working interface is three lines of intent.",
      ],
      quiz: [
        {
          id: "c-06-q1",
          prompt: "`sorted(stations, key=lambda s: s[\"riders\"], reverse=True)` — what does the key function actually do?",
          options: [
            { text: "Filters the stations before sorting", correct: false, feedback: "Keys never filter; every record gets a key and a position." },
            { text: "Computes each record's sort value (its riders number); sorted() orders the records by those values, descending", correct: true, feedback: "Exactly: the lambda answers 'sort by WHAT'; reverse= answers 'which way'. Records themselves are never compared to each other." },
            { text: "Mutates each station dict in place", correct: false, feedback: "The records are untouched — only their positions in the new list change." },
            { text: "Reverse-sorts the riders numbers and reattaches them", correct: false, feedback: "Nothing is reattached: the ORIGINAL dicts appear, reordered, in a new list." },
          ],
          explanation: "key = 'sort by this value per record'. The comparison happens between computed keys; the records ride along.",
        },
        {
          id: "c-06-q2",
          prompt: "You need students sorted by year DESCENDING, then score DESCENDING within the year. The verified key was `lambda s: (-s[1], -s[2])`. Why the minus signs?",
          options: [
            { text: "They convert the values to integers", correct: false, feedback: "The values are already integers; conversion is not the purpose." },
            { text: "Tuples compare ascending by default; negating both fields turns 'ascending on the negated value' into 'descending on the original' — for numbers only", correct: true, feedback: "The trick in one line: -91 < -84 makes Aiko's higher score sort FIRST. Numbers only — text cannot be negated (compose stable sorts instead)." },
            { text: "Minus signs are required by lambda syntax", correct: false, feedback: "Lambdas have no such requirement; the signs are pure sort-direction engineering." },
            { text: "They reverse the tuple's field order", correct: false, feedback: "Field order inside the tuple decides criterion priority; signs decide direction." },
          ],
          explanation: "Ascending-on-negated = descending-on-original. Two minus signs, two criteria flipped, one key tuple — the numeric multi-criteria pattern.",
        },
        {
          id: "c-06-q3",
          prompt: "After `sorted([(\"A\", 2), (\"B\", 1), (\"C\", 2), (\"D\", 1)], key=lambda r: r[1])`, the verified output was [('B', 1), ('D', 1), ('A', 2), ('C', 2)]. Why did B land before D?",
          options: [
            { text: "Random tie-breaking that happened to go B's way", correct: false, feedback: "Nothing is random — stability is a documented guarantee of Timsort." },
            { text: "B's tuple is 'smaller' than D's", correct: false, feedback: "Their KEYS are equal (both 1); the tuples were never compared to each other at all." },
            { text: "Stability: B stood before D in the input, and equal keys preserve their prior relative order", correct: true, feedback: "Exactly the guarantee c-04 built and this lesson exploits — ties keep their shelf, which is what makes composed multi-key sorts possible." },
            { text: "The lambda favored letters earlier in the alphabet", correct: false, feedback: "The key was the second element only; the letters never entered the comparison." },
          ],
          explanation: "Stable sort = ties remember where they came from. B before D and A before C are the original orders, preserved through the sort.",
        },
      ],
    },

    // ------------------------------------------------------------- c-07
    {
      slug: "c-07",
      title: "Recursive Functions",
      minutes: 30,
      summary:
        "Write functions that call themselves and always terminate — the base case discipline, met with the machine's own safety net.",
      kind: "coding",
      objectives: [
        "Identify the two mandatory parts of every recursion: the base case and the recursive step",
        "Trace a recursive call fully — calls stacking up, returns unwinding — using a-03's call stack",
        "Explain why the base case is the load-bearing line and what its absence produces (a real RecursionError)",
        "Apply the three-question checklist that guarantees a recursion terminates",
      ],
      why: "Recursion is the technique that makes nested data, divide-and-conquer algorithms, and a hundred interview questions tractable — and it is also where programs fall down a staircase forever when the base case is wrong. The good news: you already own the mental model. A recursive function is just a function whose call stack (a-03) grows before it shrinks — frames stacking up mid-flight, then unwinding in reverse. This lesson formalizes the two-part discipline every recursion must have, traces it honestly, and meets the machine's own complaint when the discipline slips.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson a-03 (The Call Stack — frames push on call, pop on return; this lesson leans on it directly), and c-04, where merge sort already used recursion in passing. From A1: functions, returns.",
        },
        {
          kind: "heading",
          text: "The nested boxes",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The boxes within boxes",
          text: "A gift arrives in a box; inside, a smaller box; inside that, a smaller one — until the smallest box holds the actual gift. To find the gift, open the box you hold: if it is the smallest, take the gift (done); otherwise, you now hold a smaller box — the SAME task, one level down. Nobody plans the whole unboxing in advance; each level trusts the levels below. And crucially: the nesting ENDS — the innermost box is the gift, not another box.",
        },
        {
          kind: "heading",
          text: "The two-part contract",
        },
        {
          kind: "text",
          text: "Every terminating recursion has exactly two parts, and both are load-bearing. The **base case**: the input size at which the function answers directly, no further calls. The **recursive step**: the function calls itself on a STRICTLY SMALLER piece of the problem, then assembles its answer from what comes back. Factorial — the product 4! = 4 × 3 × 2 × 1, with 0! defined as 1 — is the canonical shape:",
        },
        {
          kind: "code",
          title: "fact(4), fully traced — calls down, returns up",
          lang: "python",
          code: `def fact(n, depth=0):
    print("  " * depth + f"fact({n})")
    if n <= 1:
        print("  " * depth + "base case: return 1")
        return 1
    result = n * fact(n - 1, depth + 1)
    print("  " * depth + f"fact({n}) returning {result}")
    return result

print(fact(4))`,
          output: `fact(4)
  fact(3)
    fact(2)
      fact(1)
      base case: return 1
    fact(2) returning 2
  fact(3) returning 6
fact(4) returning 24
24`,
          outputNote: "Real executed session — python3 3.12. Indentation is the call stack's depth, live: four frames stack, then unwind in reverse order.",
          explain: [
            "The falling half: fact(4) calls fact(3) calls fact(2) calls fact(1) — four frames on the stack (a-03's trays), each waiting at its return address.",
            "The base case: fact(1) answers directly — no further calls. The fall stops here, and only here.",
            "The unwinding half: each paused frame resumes with its sub-answer and multiplies — 1→2→6→24, in reverse order of the calls.",
            "Every recursive function ever written is this shape: calls down to a base case, answers assembled back up.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The three-question termination checklist",
          text: "Before trusting any recursion, ask: (1) What is the base case — the input that is answered directly? (2) Does EVERY recursive call move strictly closer to it (smaller n, shorter list, shallower nesting)? (3) Can the base case actually be REACHED — no input skips past it? Three yeses means the function terminates. One no means it does not, and Python will tell you loudly.",
        },
        {
          kind: "heading",
          text: "What 'loudly' means: the machine's safety net",
        },
        {
          kind: "text",
          text: "Without a base case, the calls stack forever — but the machine's memory for frames is finite, and Python refuses to fall forever. The result is not a crash of your program's logic but a named error, and this is its genuine face:",
        },
        {
          kind: "code",
          title: "The fall that never ends — and the net that catches it",
          lang: "python",
          code: `def no_base(n):
    return no_base(n + 1)

no_base(0)`,
          expectError: "RecursionError: maximum recursion depth exceeded",
          outputNote:
            "Real executed session — python3 3.12: the traceback shows hundreds of identical frames ('[Previous line repeated 996 more times]') before the final line. Colors stripped for print.",
          explain: [
            "No base case: nothing ever answers directly, so every call just calls again — the stack grows until the interpreter's depth limit (about 1,000 frames by default) stops it.",
            "Read the message as a diagnosis: 'maximum recursion depth exceeded' is Python saying 'either your recursion is infinite, or your problem is too deep for the default limit'.",
            "The fix is never 'raise the limit': it is the checklist — find the missing base case, or the step that fails to shrink.",
          ],
        },
        {
          kind: "heading",
          text: "The same discipline, second verse: summing to n",
        },
        {
          kind: "text",
          text: "Factorial multiplies; the countdown sum adds — same two parts, different assembly. Read it once with your own eyes, then predict fact's shape for it:",
        },
        {
          kind: "code",
          title: "The countdown sum, base case first",
          lang: "python",
          code: `def sum_to(n):
    if n == 0:          # base case: an empty sum is 0
        return 0
    return n + sum_to(n - 1)   # recursive step: n closer to 0

print(sum_to(10))`,
          output: `55`,
          outputNote: "Real executed session — python3 3.12. The same trace shape as fact(4): ten frames down to sum_to(0), then 1+2+...+10 assembled on the way up.",
          explain: [
            "Base case: sum_to(0) returns 0 — the sum of nothing, stated directly.",
            "Step: sum_to(10) = 10 + sum_to(9) — each call's input is strictly smaller.",
            "Assembly: addition instead of multiplication; everything else is the pattern you traced.",
            "Checklist: base case at 0 ✓, every call subtracts 1 ✓, 0 reachable from any non-negative n ✓ — terminates.",
          ],
        },
        {
          kind: "visual",
          title: "One recursion, two journeys",
          ascii: `  THE FALL (calls)                  THE UNWIND (returns)
  fact(4)                           fact(4) returning 24 ─┐
   └─ fact(3)                       fact(3) returning 6  │ each frame
       └─ fact(2)                   fact(2) returning 2  │ resumes with
           └─ fact(1)               base: return 1       │ its sub-answer
               └─ BASE CASE         (the gift found)     │ in hand
  stack: 4 frames deep              stack: shrinks as
  (a-03's trays, live)              each frame pops`,
          caption: "Calls stack on the way down; returns pop on the way up. The base case is where the direction turns — the one line the whole function stands on.",
        },
        {
          kind: "heading",
          text: "Step by step: write your first recursion safely",
        },
        {
          kind: "steps",
          title: "The two-part drill",
          items: [
            "Write the base case FIRST, as an if at the top: 'when the input is this small, the answer is just ___'. Say it aloud.",
            "Write the recursive step assuming the function already works for smaller inputs (the 'leap of faith' — justified, because the base case anchors the chain).",
            "Trace by hand on the smallest interesting input (n = 3): draw the frames, the fall, the turn, the unwind — a-04's discipline wearing recursion's clothes.",
            "Run the traced version with depth prints (this lesson's own fact) and compare against your paper.",
            "Apply the three-question checklist; then break the base case on purpose once and watch RecursionError — so you recognize the net when you meet it for real.",
            "Add a test: the base case value, one small case you computed by hand, and (when it exists) a closed-form check — sum_to(10) == 10 * 11 // 2.",
          ],
        },
      ],
      terms: [
        { term: "recursion", definition: "A function solving a problem by calling itself on a smaller instance and assembling the answer from the returned result." },
        { term: "base case", definition: "The input answered directly, with no further calls — the innermost box holding the gift. The recursion's load-bearing line." },
        { term: "recursive step", definition: "The self-call on strictly smaller input, plus the assembly of this call's answer from the sub-answer." },
        { term: "unwinding", definition: "The return journey: paused frames resuming in reverse order, each assembling its answer from the level below." },
        { term: "RecursionError", definition: "Python's safety net: the frame stack exceeded the depth limit (~1,000), meaning the recursion never reached its base case." },
      ],
      mistakes: [
        {
          mistake: "Forgetting the base case entirely.",
          why: "Every call spawns another; the stack grows until Python's depth limit raises RecursionError — the traced no_base demo, live.",
          fix: "Base case first, always — written as the function's first if, before any self-call exists.",
        },
        {
          mistake: "A recursive step that does not shrink: `return fact(n)` or `sum_to(n + 1)`.",
          why: "The calls move AWAY from the base case; termination's second question fails and the staircase has no bottom.",
          fix: "Every self-call's argument must be strictly closer to the base case: n - 1, a shorter list, a shallower structure.",
        },
        {
          mistake: "A base case that can be skipped past: `if n == 1` reached by calls stepping by 2 from an even n.",
          why: "The input sequence 8, 6, 4, 2, 0 never equals 1 — the condition never fires although the calls DO shrink.",
          fix: "Checklist question three: can the base case actually be hit? Use ranges (n <= 1) rather than bare equality when inputs can leap over values.",
        },
        {
          mistake: "Trying to fix infinite recursion by raising the recursion limit.",
          why: "sys.setrecursionlimit only buys frames — an infinite fall is infinite; you trade an error now for a crash later (stack memory is real).",
          fix: "Fix the logic: base case present, reachable, and every step shrinking. Raise the limit only for genuinely deep-but-finite problems, after measurement.",
        },
      ],
      takeaways: [
        "Two parts, both load-bearing: a base case answered directly, and a step calling itself on strictly smaller input.",
        "Calls fall, returns unwind — the call stack (a-03) growing then shrinking; the base case is where the direction turns.",
        "The three-question checklist proves termination: base case? every step smaller? base case reachable?",
        "RecursionError is a diagnosis, not a catastrophe: the recursion never found its floor — fix the two parts, not the limit.",
        "Trust the pattern: write the base case, assume the smaller case works, assemble — the leap of faith, anchored.",
      ],
      quiz: [
        {
          id: "c-07-q1",
          prompt: "In the traced fact(4), why does the FIRST printed 'returning' line belong to fact(2), not fact(4)?",
          options: [
            { text: "Because fact(2) is alphabetically first", correct: false, feedback: "Alphabets have nothing to do with call stacks." },
            { text: "Because the calls stack first (falling to the base case) and only then unwind: fact(2) is the first frame to RESUME — its callee, fact(1), already returned", correct: true, feedback: "Exactly: the fall runs fact(4)→fact(3)→fact(2)→fact(1); the turn happens at the base case; then fact(2) resumes first, and fact(4) resumes last." },
            { text: "Because fact(4) runs in a separate process", correct: false, feedback: "One process, one stack — all four frames are in it." },
            { text: "Random scheduling by the interpreter", correct: false, feedback: "Nothing is random; the unwind order is the exact reverse of the call order, by the stack's design." },
          ],
          explanation: "LIFO unwinding: the last frame pushed is the first to resume after its callee returns... no — each frame resumes when ITS callee returns, so the deepest caller resumes first. The stack's order is deterministic and readable.",
        },
        {
          id: "c-07-q2",
          prompt: "`def spam(n): return spam(n + 1)` — what happens when spam(0) runs, and what is the proper fix?",
          options: [
            { text: "It returns None immediately — Python detects the self-call and skips it", correct: false, feedback: "Python happily executes self-calls; nothing is detected or skipped." },
            { text: "RecursionError: no base case exists, and the step grows AWAY from any imaginable one — the fix is a base case plus a shrinking step (spam(n - 1))", correct: true, feedback: "Both parts missing in one line: nothing answers directly, and n + 1 moves away from every floor. The checklist's questions one and two both fail." },
            { text: "It loops forever printing nothing — no error", correct: false, feedback: "Close, but the machine's net stops it: the frame stack is finite and Python raises RecursionError at the limit." },
            { text: "It works: n grows until it wraps around to 0", correct: false, feedback: "Python integers are arbitrary-precision — no wraparound, no rescue." },
          ],
          explanation: "A self-call with no base case and a growing argument is the infinite fall; RecursionError is the net. The fix is the two-part contract, not the limit.",
        },
        {
          id: "c-07-q3",
          prompt: "The three-question termination checklist asks, in order: base case exists? every call shrinks? base case reachable? Which failure does `if n == 1: ...` with calls stepping `n - 2` from n = 8 demonstrate?",
          options: [
            { text: "Question one: no base case exists", correct: false, feedback: "A base case DOES exist (n == 1) — the failure is subtler." },
            { text: "Question three: the calls shrink (8, 6, 4, 2, 0) but skip PAST the base case — it exists, it is approached, and it is never hit", correct: true, feedback: "The sneakiest failure: shrinking steps that leap over the floor. Range conditions (n <= 1) or step-aligned bases are the cure." },
            { text: "Question two: the calls do not shrink", correct: false, feedback: "n - 2 shrinks steadily — that is what makes missing the base case so quiet." },
            { text: "No failure — the recursion terminates", correct: false, feedback: "Trace it: 8, 6, 4, 2, 0, -2, ... The equality never fires; the fall continues past zero forever." },
          ],
          explanation: "Termination needs the base case REACHED, not merely written. Stepping that leaps over the floor (== 1 missed by even steps) fails question three with no error until the net catches it.",
        },
      ],
    },

    // ------------------------------------------------------------- c-08
    {
      slug: "c-08",
      title: "Recursion on Data",
      minutes: 30,
      summary:
        "Walk nested data — the shape recursion was born for: unknown depth, self-similar structure, one function for every floor.",
      kind: "coding",
      objectives: [
        "Explain why nested structures (lists of lists) are naturally recursive data",
        "Write a recursive walker: base case for leaves, step for containers, and count or total a nested structure",
        "Trace a nested walk through two levels of nesting, naming each frame's job",
        "Recognize the JSON-shaped data of real pipelines as this exact shape",
      ],
      why: "The data of real pipelines is nested: a JSON log with arrays inside objects inside arrays; a config tree; a bill-of-materials with subassemblies inside subassemblies. Loops walk ONE level — to go deeper you would need loops inside loops inside loops, one per level, written in advance for a depth you cannot know. Recursion walks ALL levels with one function, because the data's shape and the function's shape match: a nested list IS a list whose items may be more nested lists. This is the lesson where recursion stops being an exercise and becomes the right tool — and where c-07's two-part contract meets real work.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson c-07 (the two-part contract and the traced call stack), a-01/a-02 (objects, mutation — walkers here are pure readers), and A1's isinstance for type checks (re-anchored below).",
        },
        {
          kind: "heading",
          text: "The building wing",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Counting the rooms in a building wing",
          text: "Count every room in a wing without a map: start at the wing's front door. If you are standing in a ROOM, count it — one. If you are standing in a HALLWAY, walk through every door in it and count what lies beyond each. Hallways open into more hallways — nobody told you how many levels deep the wing goes, and nobody needs to: the rule is the same at every scale. The count is done when every door has been opened.",
        },
        {
          kind: "heading",
          text: "Recursive data, recursive walker",
        },
        {
          kind: "text",
          text: "Formally: a **nested list** is a list whose items are either plain values (**leaves**) or more nested lists (**branches**). The definition contains itself — 'a list that may contain lists' — and self-referential data wants a self-referential function. The walker's two parts map exactly: a leaf is the base case (count it), a branch is the recursive step (walk each item). One `isinstance` check (A1 re-anchor: ask an object what type it is) separates them:",
        },
        {
          kind: "code",
          title: "Counting the leaves of a nested structure",
          lang: "python",
          code: `def count_leaves(node):
    if isinstance(node, list):
        return sum(count_leaves(child) for child in node)
    return 1

reading_log = [
    "DataBook",
    ["ch1", "ch2", ["footnotes", "tables"]],
    ["ch3"],
]
print(count_leaves(reading_log))`,
          output: `6`,
          outputNote: "Real executed session — python3 3.12. The six leaves: DataBook, ch1, ch2, footnotes, tables, ch3.",
          explain: [
            "The outer call receives a LIST (branch): its answer is the sum of walking each of its three items.",
            "Item 1 ('DataBook') is a leaf: base case, returns 1. Item 3 (['ch3']) is a branch: walks to its own leaf. Item 2 is a branch containing a deeper branch.",
            "Every list, at any depth, gets the same treatment — one function, every floor, no matter how deep the building goes.",
            "The base case returns 1 per leaf; every branch assembles by summation. Two parts, both visible in four lines.",
          ],
        },
        {
          kind: "heading",
          text: "The same skeleton, totalling instead of counting",
        },
        {
          kind: "text",
          text: "Counting treats every leaf as 1. Totaling treats every leaf as its VALUE — the only line that changes is the base case's return:",
        },
        {
          kind: "code",
          title: "Summing arbitrarily nested numbers",
          lang: "python",
          code: `def deep_total(node):
    if isinstance(node, list):
        return sum(deep_total(child) for child in node)
    return node

survey = [12, [5, 9], 3, [[8]]]
print(deep_total(survey))`,
          output: `37`,
          outputNote: "Real executed session — python3 3.12. 12 + (5 + 9) + 3 + ((8)) = 37, assembled branch by branch on the unwind.",
          explain: [
            "Base case: a leaf IS its own value — return the node itself.",
            "Branch case unchanged: sum of walking the children. The skeleton is a template: change the base case to count, to total, to find the max, to collect names.",
            "The [[8]] tail — a list in a list in the list — costs nothing extra: the rule handles depth without being told about it.",
          ],
        },
        {
          kind: "visual",
          title: "The tree the walker climbs",
          ascii: `  survey = [12, [5, 9], 3, [[8]]]

  branch ──────────────────────────────▶ 37 (the unwind)
   ├── leaf 12 ──── 12
   ├── branch ─────── 14
   │    ├── leaf 5 ──  5
   │    └── leaf 9 ──  9
   ├── leaf 3 ──── 3
   └── branch ─────── 8
        └── branch ── 8
             └── leaf 8

  leaves answer directly (base case); branches ask their
  children and assemble (recursive step). Depth is free.`,
          caption: "Nested data is a tree, and the walker's call stack mirrors its shape exactly: one frame per branch, one answer per leaf.",
        },
        {
          kind: "heading",
          text: "Where this meets real data: JSON",
        },
        {
          kind: "text",
          text: "The log files, API responses and config files of working pipelines arrive as **JSON** — and once parsed, JSON is exactly this shape: objects (dictionaries) whose values may be lists, whose items may be more objects, to unknown depth. A JSON event log's 'count all events at every level of nesting' is count_leaves with an extra case for dicts; a 'sum the durations wherever they appear' is deep_total in production clothes. When a loop-with-known-depth cannot be written because the depth is in the DATA, recursion is not a cleverness — it is the only tool shaped right.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The honest boundary: cycles",
          text: "This walker assumes a TREE — no branch contains itself (directly or through a loop). Real data occasionally contains circular references; a naive recursion on a cycle walks forever (RecursionError again). Cycle-safe walkers mark visited containers — an advanced pattern, and now you know the boundary exists.",
        },
        {
          kind: "heading",
          text: "Step by step: build a walker of your own",
        },
        {
          kind: "steps",
          title: "The four-line template",
          items: [
            "Identify the LEAF type (numbers? strings? records?) and the BRANCH type (lists? dicts? both?).",
            "Write the base case: what does one leaf contribute — 1 to count, its value to total, itself to collect?",
            "Write the branch case: walk every child, assemble with the right operation — sum for numbers, max for extremes, list-concatenation for collecting.",
            "Trace on a two-level structure by hand: each branch's frame, each leaf's answer, the assembly on the unwind (c-07's discipline).",
            "Test the edges: a bare leaf (the function must handle a non-list input), an empty list (sum of nothing = 0 — the honest base case for empty branches), a deep single chain.",
            "Only then point it at real JSON-shaped data — with a cycle-check if the data's provenance is unknown.",
          ],
        },
      ],
      terms: [
        { term: "nested list", definition: "A list whose items may be values or further nested lists — self-referential data, a tree in list clothing." },
        { term: "leaf", definition: "The walker's base case: a non-container value, answered directly (counted, totalled, collected)." },
        { term: "branch", definition: "A container inside the structure: the recursive step walks each child and assembles their answers." },
        { term: "walker", definition: "A recursive function traversing a nested structure — one rule, every depth. The template: leaf case + branch case + assembly." },
        { term: "JSON", definition: "The data interchange format of web pipelines; parsed, it is nested lists/dicts — the exact shape recursive walkers are built for." },
      ],
      mistakes: [
        {
          mistake: "Writing nested for-loops, one level per nesting depth.",
          why: "Loop depth must be known in advance — but nesting depth lives in the data. Three-level data breaks a two-level loop; ten-level data breaks everyone's.",
          fix: "One recursive walker replaces every loop-of-loops: the rule is written once and applies at every depth.",
        },
        {
          mistake: "Forgetting the leaf case and calling len() or sum() on plain values.",
          why: "The branch case's operations assume containers; applied to a leaf they raise TypeError — the recursion's contract is violated at the base.",
          fix: "The isinstance check FIRST, every time: leaf and branch are different jobs, and the check is the fork in the road.",
        },
        {
          mistake: "Returning None from one branch of the walker (an if without a return).",
          why: "sum() over a mixture of numbers and None raises TypeError on the unwind — far from the missing return, which is the hard version of this bug to trace.",
          fix: "Every path through the walker returns a value; the assembly (sum) demands it. Check both sides of the isinstance fork.",
        },
        {
          mistake: "Assuming the data is a tree (no cycles).",
          why: "A branch that contains itself (through a loop) makes the walker recurse forever — RecursionError on data that 'looks fine'.",
          fix: "Know the provenance: JSON from a parser is acyclic by specification; hand-built structures are not. For unknown data, track visited containers by id().",
        },
      ],
      takeaways: [
        "Nested lists are recursive data: branches contain more branches, leaves are the base case — and recursive data wants a recursive walker.",
        "The four-line template: isinstance fork → leaf answers directly, branch walks children and assembles.",
        "Counting, totalling, collecting, max-finding are the same skeleton with different base-case returns and different assemblies.",
        "Depth is free: the walker handles one level and eleven levels with the same code — the advantage loops can never match.",
        "Parsed JSON is exactly this shape: the pipelines' favorite format is recursion's home ground.",
      ],
      quiz: [
        {
          id: "c-08-q1",
          prompt: "Why does count_leaves handle a list nested eleven levels deep without any change?",
          options: [
            { text: "It counts the nesting depth first and allocates loops", correct: false, feedback: "It never counts depth; depth handling is a byproduct of the shape, not a feature measured in advance." },
            { text: "The rule is written once for ONE level ('a branch walks its children'), and each child that is itself a branch gets the same rule — depth is just the rule applied repeatedly by the call stack", correct: true, feedback: "Exactly: recursion's shape matches the data's shape. The walker knows one level; the stack supplies the repetition." },
            { text: "Python automatically flattens nested lists during iteration", correct: false, feedback: "Nothing is flattened — for-in yields the inner lists as items, which is precisely why the walker must recognize them." },
            { text: "Because sum() works on any depth", correct: false, feedback: "sum() adds numbers; the walker's own recursion is what reaches the leaves." },
          ],
          explanation: "One-level rule + self-application = arbitrary depth. The call stack walks as deep as the data goes — the shape-match that makes recursion the right tool.",
        },
        {
          id: "c-08-q2",
          prompt: "To change count_leaves (counts every leaf as 1) into deep_total (sums leaf values), what changes?",
          options: [
            { text: "The branch case must loop deeper", correct: false, feedback: "The branch case is identical — walk children, sum their answers." },
            { text: "Only the base case: return the leaf's VALUE instead of 1 — the assembly (sum) and the fork (isinstance) stay the same", correct: true, feedback: "The template's insight: leaves decide WHAT is computed, branches decide HOW it combines. Two different questions, both answered once." },
            { text: "Both functions need a depth parameter", correct: false, feedback: "Depth is implicit in the call stack; no parameter tracks it (the tracing PRINTS use one, but the logic does not need it)." },
            { text: "deep_total needs a while loop instead of sum()", correct: false, feedback: "sum() over the walked children is exactly right — the generator walks, sum assembles." },
          ],
          explanation: "Base case = what each leaf contributes; branch case = how contributions combine. Swap the leaf's return and the same skeleton totals, maxes, or collects.",
        },
        {
          id: "c-08-q3",
          prompt: "An API returns parsed JSON: an object whose 'items' field is a list of objects, some having their own 'items' lists (unknown depth). You must sum a 'revenue' field found at any level. Which design fits?",
          options: [
            { text: "A fixed pair of nested for-loops — two levels covers most records", correct: false, feedback: "'Most records' is not a contract: the first three-level record crashes or silently skips revenue. Depth lives in the data." },
            { text: "A recursive walker: dicts and lists are branches (walk values/items), a 'revenue' key is a leaf to total — one rule, every depth", correct: true, feedback: "Exactly the lesson's template in production clothes: isinstance fork (dict/list/number), base case for the value sought, sum assembly." },
            { text: "Convert the JSON to a string and count occurrences of 'revenue'", correct: false, feedback: "Counting mentions is not summing values — and string surgery on structured data loses types and structure." },
            { text: "It cannot be done without knowing the maximum depth in advance", correct: false, feedback: "That limitation belongs to loops, not to recursion — the walker is exactly the answer to unknown depth." },
          ],
          explanation: "Self-similar data, self-similar function: branch on containers, leaf on the value, assemble with sum. Depth — known or unknown — stops mattering.",
        },
      ],
    },

    // ------------------------------------------------------------- c-09
    {
      slug: "c-09",
      title: "Recursion vs Iteration",
      minutes: 30,
      summary:
        "Convert between recursive and iterative forms deliberately — the explicit-stack pattern, and the honest decision table for which to write.",
      kind: "concept",
      objectives: [
        "Convert a simple linear recursion to a loop, and a loop on nested data to an explicit-stack walk",
        "Explain what the explicit stack does: moving the call stack's bookkeeping into your own list",
        "State the trade-offs honestly: frame cost and depth limits versus code shape and fit",
        "Choose deliberately per problem: naturally recursive data and divide-and-conquer → recursion; long linear chains → iteration",
      ],
      why: "Every recursion can be rewritten as a loop plus an explicit stack — and knowing that transform is what makes the choice a CHOICE rather than a habit. Deep linear recursions (a hundred thousand items) hit Python's frame limit while an iterative twin sails past; walking gnarly nested data iteratively requires bookkeeping that a recursion gets for free from the call stack. This closing lesson of the module gives you both conversions, the trade-off table, and the deliberate question every professional asks before writing either: is this problem's SHAPE linear or recursive?",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons c-07 (the two-part contract), c-08 (walkers on nested data), a-03 (the call stack — the thing this lesson makes explicit), and b-03 (stacks: LIFO, append and pop).",
        },
        {
          kind: "heading",
          text: "The winding road and the straight one",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Two ways to walk a maze",
          text: "One explorer follows the maze's shape: at every junction, trust the smaller maze beyond it (recursion — the plan is the maze's own structure). Another explorer flattens the maze into a checklist: carry a stack of unvisited junctions, pop one, walk it, push whatever it opens (iteration — the structure is in your notebook, not in your route). Both explore everything once; they differ in WHO keeps the bookkeeping: the machine's call stack, or your own list.",
        },
        {
          kind: "heading",
          text: "Conversion one: linear recursion → loop",
        },
        {
          kind: "text",
          text: "A linear recursion like c-07's countdown sum converts mechanically: the parameter's journey (n down to 0) becomes the loop counter; the base case becomes the loop's exit; the assembly (the running addition) becomes an accumulator. The two twins, run together for real:",
        },
        {
          kind: "code",
          title: "The countdown sum, recursive and iterative — one answer",
          lang: "python",
          code: `def sum_to_recur(n):
    if n == 0:
        return 0
    return n + sum_to_recur(n - 1)

def sum_to_iter(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total

print(sum_to_recur(10), sum_to_iter(10))`,
          output: `55 55`,
          outputNote: "Real executed session — python3 3.12. Identical answers — but the recursive version spends ten frames to get here; the iterative, one loop.",
          explain: [
            "Recursive: n frames stack (10 down to 0), answers assembled on the unwind.",
            "Iterative: one frame, one accumulator, n passes of the loop. Same arithmetic, different bookkeeping.",
            "Scale to n = 100,000 and the difference becomes fate: the recursive twin hits Python's ~1,000-frame limit (c-07's net); the loop does not blink.",
            "Any recursion whose calls form a straight CHAIN (each frame waiting on exactly one child) can become a loop — the chain is the loop, wearing a stack.",
          ],
        },
        {
          kind: "heading",
          text: "Conversion two: nested-data walker → explicit stack",
        },
        {
          kind: "text",
          text: "The other direction is subtler and more useful: c-08's deep_total re-written with the call stack's bookkeeping moved into your OWN list (b-03's stack, employed). Instead of the machine stacking frames, a `pending` list holds what remains to visit:",
        },
        {
          kind: "code",
          title: "The same walk, explicit stack edition",
          lang: "python",
          code: `def deep_total_stack(node):
    total = 0
    pending = [node]
    while pending:
        current = pending.pop()
        if isinstance(current, list):
            pending.extend(current)
        else:
            total += current
    return total

survey = [12, [5, 9], 3, [[8]]]
print(deep_total_stack(survey))`,
          output: `37`,
          outputNote: "Real executed session — python3 3.12. Same 37 as c-08's recursive walker — different engine, same destination.",
          explain: [
            "`pending` starts holding the whole structure. Each pop takes one item: a branch pushes its children back onto the stack; a leaf adds to the total.",
            "The loop ends when pending is empty — every leaf seen exactly once, no matter the depth.",
            "What the recursion got from the call stack (remembering what remains), this version gets from the list — the bookkeeping made visible and owned.",
            "Note the trade in honesty: no depth limit, but you have lost the elegant mirror — and (here) the order of visiting changed (LIFO pop). For totals, order does not matter; for ordered processing, it does.",
          ],
        },
        {
          kind: "heading",
          text: "The decision table",
        },
        {
          kind: "table",
          title: "Which form to write — the honest ledger",
          headers: ["Question about the problem", "Points to", "Why"],
          rows: [
            ["Is the data self-similar (nested, tree-shaped)?", "Recursion", "The function's shape mirrors the data's shape; loops need depth known in advance (c-08)"],
            ["Is the work divide-and-conquer (split, solve, combine)?", "Recursion", "The recursion tree IS the algorithm's structure (c-04, c-05)"],
            ["Is the process a long straight chain (every step waiting on one next)?", "Iteration", "A chain is a loop wearing a stack: no frames to pay, no depth limit to fear"],
            ["Is the depth potentially huge (100k+ levels)?", "Iteration (or an explicit stack)", "Python's ~1,000-frame default limit is fate for deep recursion — and raising it is not a fix (c-07)"],
            ["Does the problem need backtracking (undo the last choice)?", "Recursion (or explicit stack)", "The stack's LIFO order IS the undo discipline (b-03's stack, generalized)"],
          ],
          caption: "Shape decides. Not elegance, not fashion: the problem's own geometry, read honestly.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The professional's one-sentence rule",
          text: "Write the form that matches the problem's shape — recursive data and divide-and-conquer want recursion; linear processes want loops — and when a recursion is deep and linear, convert it (the two conversions in this lesson) instead of raising limits. You now own both directions of the transform; choice without both is just habit.",
        },
        {
          kind: "heading",
          text: "Step by step: convert, then compare",
        },
        {
          kind: "steps",
          title: "Both directions, once each",
          items: [
            "Take c-07's sum_to_recur and convert it to a loop (the accumulator pattern). Run both on n = 10; confirm 55 and 55.",
            "Now run both on n = 2000. The recursive one meets c-07's net (RecursionError) — the honest demonstration of the frame limit; the loop returns 2001000.",
            "Take c-08's deep_total and convert it to the explicit-stack version (this lesson's code). Confirm both return 37 on the same survey data.",
            "Modify the explicit-stack version to visit in the ORIGINAL order (hint: pop from the other end — a queue, b-04's discipline — or push children reversed). Depth-first versus breadth-first, felt in one edit.",
            "For each of these five problems, say the shape and the form you would write: walking a JSON tree; summing 1..n; merge sorting; checking every item of a flat list; escaping a maze with backtracking.",
            "Write your one-sentence rule in your own words — the sentence you will actually remember under deadline pressure.",
          ],
        },
      ],
      terms: [
        { term: "iteration", definition: "Repetition with a loop: one frame, state held in variables (counters, accumulators). No depth limit; the shape of linear processes." },
        { term: "explicit stack", definition: "The iterative equivalent of the call stack: your own list holding 'what remains to visit' — pop to process, push children. The walker's bookkeeping, owned." },
        { term: "accumulator", definition: "The loop variable that carries the running answer (total += item) — the iterative form of the recursion's assemble-on-unwind." },
        { term: "depth limit", definition: "Python's ~1,000-frame ceiling on the call stack. Deep linear recursions hit it; loops never do; raising it is a patch, not a fix." },
        { term: "shape (of a problem)", definition: "The problem's geometry: self-similar/tree-like or straight-line. Shape — not elegance — is the honest decider between recursion and iteration." },
      ],
      mistakes: [
        {
          mistake: "Choosing recursion for a long linear chain because it reads elegantly.",
          why: "Elegance is not a shape. A 100,000-step chain costs 100,000 frames and meets the depth limit — the loop does the same job in one frame.",
          fix: "Ask the shape question first: linear → loop. If a linear recursion already exists, convert it (this lesson's pattern one).",
        },
        {
          mistake: "Raising the recursion limit to make a deep recursion 'work'.",
          why: "sys.setrecursionlimit buys frames until the process's real stack memory runs out — trading a clean RecursionError for a segfault.",
          fix: "Convert to iteration (or explicit stack). Raise the limit only for measured, genuinely finite depths, with a comment saying why.",
        },
        {
          mistake: "Writing the explicit-stack walker and assuming visiting order matches the recursion's.",
          why: "pop() takes the LAST pushed (depth-first, often reversed among siblings); the recursion's generator walked children in order — subtle differences that matter for ordered outputs.",
          fix: "Know your visiting order: reversed pushes or a dequeue-from-front (b-04's queue) preserve original order; state which one the code needs.",
        },
        {
          mistake: "Treating the choice as ideological ('real programmers write loops').",
          why: "Dogma produces wrong-shaped code: iterative tree-walkers drowning in manual bookkeeping, or recursive loops hitting frame limits — both worse than the fitting form.",
          fix: "Both forms, both conversions, one honest question: what is the problem's shape? (The decision table, internalized.)",
        },
      ],
      takeaways: [
        "Every recursion has an iterative twin; owning both conversions makes the choice deliberate.",
        "Linear recursion → loop: parameter journey becomes the counter, base case the exit, unwind-assembly the accumulator.",
        "Nested-data walker → explicit stack: your own pending list replaces the machine's frames — no depth limit, visible bookkeeping.",
        "Python's ~1,000-frame limit is fate for deep linear recursion; loops never hit it; raising the limit is a patch, not a fix.",
        "Shape decides: recursive data and divide-and-conquer want recursion; long straight chains want loops — everything else is preference with reasons attached.",
      ],
      quiz: [
        {
          id: "c-09-q1",
          prompt: "sum_to_recur(2000) raises RecursionError while the iterative twin returns 2001000. What is the essential difference at work?",
          options: [
            { text: "The recursive version has a bug the iterative one lacks", correct: false, feedback: "Both are correct — the difference is resource shape, not logic: 2,000 stacked frames versus one frame and a counter." },
            { text: "The recursion pays one frame per step and hits Python's ~1,000-frame depth limit; the loop keeps its state in variables and needs no frames at all", correct: true, feedback: "Exactly the trade: the call stack is finite memory; a loop's state is two variables. For long linear chains, shape decides fate." },
            { text: "Recursion is always slower than iteration", correct: false, feedback: "Speed is a constant-factor matter here — the issue is the frame CEILING, a hard limit, not pace." },
            { text: "sum_to_recur cannot handle even numbers above 1024", correct: false, feedback: "The limit is about depth, not parity — any n near 1,000 trips it regardless of evenness." },
          ],
          explanation: "Frames are the currency: 2,000 of them exceed the limit; a loop spends one. Deep-and-linear → iterate (or convert).",
        },
        {
          id: "c-09-q2",
          prompt: "In deep_total_stack, what does the `pending` list actually replace?",
          options: [
            { text: "The total accumulator", correct: false, feedback: "The total still lives in a plain variable; pending holds a different job entirely." },
            { text: "The call stack: the recursive version's machine-managed 'what remains to process' becomes a list you own and inspect", correct: true, feedback: "Exactly — the bookkeeping made visible. Frames remembered the un-walked children; your list does, with no depth ceiling and full visibility." },
            { text: "The isinstance check", correct: false, feedback: "The fork survives: the check decides what to do with each popped item." },
            { text: "The base case", correct: false, feedback: "The base case survives too — it is the leaf branch of the if inside the loop." },
          ],
          explanation: "Explicit stack = the call stack's job (remembering pending work) moved into your own list. The rest of the recursion's anatomy — fork, leaf case, assembly — survives intact.",
        },
        {
          id: "c-09-q3",
          prompt: "Which problem should be written recursively, by shape?",
          options: [
            { text: "Summing the numbers 1 to 1,000,000", correct: false, feedback: "A straight chain a million long — the loop's home ground; the recursion would hit the frame ceiling a thousand times over." },
            { text: "Walking a comment tree where every comment may hold replies, which hold replies — depth unknown, structure self-similar", correct: true, feedback: "Tree-shaped data of unknown depth: the walker's shape mirrors it (c-08) — one rule, every floor. The explicit stack is the iterative twin when needed." },
            { text: "Checking whether any item in a flat list is negative", correct: false, feedback: "Flat, linear, bounded: one loop, one flag. Recursion adds frames without adding fit." },
            { text: "Reading every line of a file", correct: false, feedback: "Linear again — the file's shape is a line, then the rest of the file; a loop reads it in one frame." },
          ],
          explanation: "Shape decides: unknown-depth trees want the recursive walker; flat and linear processes want loops. Both answers, decided by geometry — the module's closing discipline.",
        },
      ],
    },
  ],
  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "c-b1",
      tier: "beginner",
      title: "Match the tool to the job",
      prompt:
        "For each scenario, name the right algorithm from this module and the one-line reason: (1) a 12-item grocery list, checked once for 'milk'; (2) a sorted price list of 10,000 items, searched on every page load; (3) a 40-row nearly-sorted table a user just edited; (4) a 2,000,000-row unsorted dataset that must be fully ordered for a report; (5) a comment tree of unknown depth that must be counted. Choices: linear search / binary search / insertion sort / Timsort (sorted()) / recursive walker.",
      hint: "Ask each time: how big, how often, and what SHAPE (flat, sorted, nested)? The module's decision tables answer all five.",
      solution: `(1) 12-item once-off → LINEAR SEARCH: no precondition, five
    lines, O(n) on n = 12 is nothing. Preparation would cost more
    than it saves.
(2) Sorted 10,000, searched constantly → BINARY SEARCH: the sorted
    precondition is ALREADY paid; every check is ~14 steps versus
    up to 10,000.
(3) 40 rows, nearly sorted → INSERTION SORT: adaptive — close to
    one comparison per row on nearly-sorted data (c-03's table).
(4) 2M rows, full order → SORTED() (Timsort): guaranteed n log n,
    stable, adaptive — the only honest answer at scale (c-05).
(5) Unknown-depth tree → RECURSIVE WALKER: the shape mirrors the
    data; loops cannot be written for unknown depth (c-08).`,
      concepts: ["algorithm selection", "shape", "frequency"],
    },
    {
      id: "c-b2",
      tier: "beginner",
      title: "Predict the stable sort",
      prompt:
        "Predict the exact printed list BEFORE running. The key sorts by the second element only — so what decides the order of the two 1s, and of the two 2s? Then run it and reconcile against your prediction.",
      hint: "c-06: Python's sorted() is stable — equal keys keep their original relative order. Who came first in the input?",
      starter: `rows = [("A", 2), ("B", 1), ("C", 2), ("D", 1)]
print(sorted(rows, key=lambda r: r[1]))`,
      solution: `[('B', 1), ('D', 1), ('A', 2), ('C', 2)]

The keys are B:1, D:1, A:2, C:2. The 1s sort before the 2s — and
WITHIN the ties, the original order survives: B stood before D, A
before C. That is stability (c-06, verified live): equal keys keep
their prior shelf.

The follow-up worth answering: with an UNSTABLE sort, the ties
could come out in any order — and composed multi-key sorts would
then break, because each layer would scramble the layer before it.`,
      expectedOutput: `[('B', 1), ('D', 1), ('A', 2), ('C', 2)]`,
      concepts: ["stability", "predict-output", "key="],
    },
    {
      id: "c-b3",
      tier: "beginner",
      title: "Exorcise the demon",
      prompt:
        "This binary search fails its corners: 70 (the LAST item) returns -1 even though it is in the list. Find the one-token bug in the loop condition, fix it, and make all three prints correct: 9, 0, -1. Then say which of c-02's named demons this was.",
      hint: "The loop condition decides whether the fences-meeting case is ever probed. c-02 named it demon one.",
      starter: `def binary_search(items, target):
    lo, hi = 0, len(items) - 1
    while lo < hi:              # <-- the demon lives here
        mid = (lo + hi) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

prices = [4, 9, 15, 21, 28, 36, 44, 51, 63, 70]
print(binary_search(prices, 70))
print(binary_search(prices, 4))
print(binary_search(prices, 999))`,
      solution: `Demon one: the never-checked fence. 'while lo < hi' exits
before probing the case where the fences have met ON the answer —
and the last item is exactly that case (the search for 70 tightens
to lo = hi = 9 and quits without comparing prices[9]).

The fix: 'while lo <= hi' — keep going while ANY candidate remains,
fences touching included.

Fixed output (verified):
9
0
-1

70 found at the last index; 4 at the first; 999 honestly absent.
The four-corner test (c-02) catches this demon on its very first
probe — which is why it exists.`,
      expectedOutput: `9
0
-1`,
      concepts: ["binary search", "off-by-one", "debug", "four-corner test"],
    },
    // ----- intermediate (application) -----
    {
      id: "c-i1",
      tier: "intermediate",
      title: "First mismatch, counted",
      prompt:
        "Data pipelines diff rows by finding the FIRST index where two sequences differ. Implement `first_mismatch(a, b)` returning that index, or -1 when the overlapping part is identical — using zip to walk the two sequences in step (A1 re-anchor: zip pairs corresponding items). The three prints must match exactly: 3, -1, 0. As a comment, state the complexity class and what happens when one sequence is longer than the other beyond the shared prefix.",
      hint: "enumerate over zip gives you index and both values in one walk. The third case: the very first pair already differs.",
      starter: `def first_mismatch(a, b):
    # walk the pairs in step; return the index of the first difference
    pass

print(first_mismatch("aabbcc", "aabcce"))
print(first_mismatch([1, 2], [1, 2]))
print(first_mismatch([7, 1], [9, 1]))`,
      solution: `def first_mismatch(a, b):
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            return i
    return -1

print(first_mismatch("aabbcc", "aabcce"))
print(first_mismatch([1, 2], [1, 2]))
print(first_mismatch([7, 1], [9, 1]))

Verified output:
3
-1
0

Complexity: O(min(len(a), len(b))) — one comparison per shared
position, early exit at the first difference (linear search's
early-exit character, c-01, applied to two sequences).

The honest edge: zip stops at the SHORTER sequence, so a difference
that exists only in the extra tail of a longer sequence is invisible
to this function — it returns -1 while the sequences are not
actually equal. Production diffs compare lengths too: return
min-length as the mismatch position when one runs out and the other
does not. Say the limitation; ship the version your contract needs.`,
      expectedOutput: `3
-1
0`,
      concepts: ["zip", "early exit", "linear scan", "edge honesty"],
    },
    {
      id: "c-i2",
      tier: "intermediate",
      title: "Extrapolate the quadratic",
      prompt:
        "The nested-loop pattern from c-03 makes exactly n(n-1)/2 comparisons. Complete `pair_comparisons(n)` with that closed form, run it for 5, 100, and 10,000, and then answer as comments: (1) how many comparisons at n = 1,000,000? (2) how many TIMES more work is 10,000 than 100? (3) merge sort does ~n log2(n) comparisons — roughly how many at n = 10,000, and what is the ratio between the two sorts there?",
      hint: "n(n-1)/2 with integer division // keeps it exact. For (3): log2(10000) ≈ 13.3 — the ratio is the whole story of c-04.",
      starter: `def pair_comparisons(n):
    return 0  # TODO: n(n-1)/2, integer division

for n in (5, 100, 10000):
    print(n, "->", pair_comparisons(n))

# (1) at n = 1,000,000:
# (2) 10,000 vs 100 — the multiplier:
# (3) merge sort at n = 10,000 (~n log2 n) and the ratio:`,
      solution: `def pair_comparisons(n):
    return n * (n - 1) // 2

for n in (5, 100, 10000):
    print(n, "->", pair_comparisons(n))

Verified output:
5 -> 10
100 -> 4950
10000 -> 49995000

(1) At n = 1,000,000: 1,000,000 × 999,999 / 2 = 499,999,500,000
    comparisons — half a trillion, from one nested loop.
(2) 10,000 is 100× the items of 100, but the work is
    49,995,000 / 4,950 ≈ 10,100× — the squaring, exactly as the
    class promises: ×100 items → ×10,000 work (c-03's wall).
(3) Merge sort at n = 10,000: 10,000 × log2(10,000) ≈ 10,000 ×
    13.3 ≈ 133,000 comparisons — versus 49,995,000. The ratio is
    ~375×: the two classes (n² vs n log n) at one real size, which
    is the entire point of c-04.`,
      expectedOutput: `5 -> 10
100 -> 4950
10000 -> 49995000`,
      concepts: ["closed form", "quadratic class", "extrapolation"],
    },
    {
      id: "c-i3",
      tier: "intermediate",
      title: "Case analysis: the autocomplete box",
      prompt:
        "A product's search box must show the top-10 matching products as the user types. The catalog: 50,000 products, already sorted by sales rank (a stable ordering the product team cares about). On each keystroke, the code must find all products whose name starts with the typed prefix — currently done by scanning all 50,000 with startswith (a linear pass per keystroke). Write the case analysis: (1) what class is the current cost per keystroke, and per 10-keystroke query? (2) what structure from Part B would answer 'is this name in the set' in O(1) average — and why is that NOT enough for prefix matching? (3) what does the already-sorted-by-sales property of the catalog allow that most catalogs cannot (name the algorithm and its precondition)?",
      hint: "Count honestly: 50,000 startswith checks per keystroke. For (2): hash tables jump to exact keys, not ranges of prefixes. For (3): sorted data is a ticket — which ride from this module needs that ticket, and what does sorting by sales first preserve?",
      solution: `(1) 50,000 prefix checks per keystroke, × ~10 keystrokes per
    query = ~500,000 comparisons per query — O(n) per keystroke,
    O(10n) per query. At thousands of concurrent users, that is
    millions of scans per second: the bottleneck, counted.

(2) A hash table (dict/set, Part B's b-05) answers exact-key
    membership in O(1) average — but a PREFIX is not a key: the
    user types 'sha' and needs shawl, shaver, shampoo... The hash
    function lands on ONE bucket; the neighbors around it have no
    relationship to prefixes. Exact-match speed does not buy
    range/prefix queries.

(3) The catalog is ALREADY SORTED (by sales rank — and note the
    stability point: sorting by name with a stable sort would
    preserve the sales order within equal names). Sortedness is
    binary search's ticket (c-02): find the FIRST product starting
    with the prefix in O(log n) (~16 steps for 50,000), then walk
    forward while the prefix matches — the block of matches is
    CONTIGUOUS in a sorted list. Cost per keystroke: ~16 + (number
    of matches shown, capped at 10) — from 50,000 comparisons to
    about 26. The data's shape was the answer all along.`,
      concepts: ["case analysis", "prefix queries", "binary search precondition", "contiguity"],
    },
    // ----- advanced (transfer / design) -----
    {
      id: "c-a1",
      tier: "advanced",
      title: "Design review: sort once or scan forever",
      prompt:
        "A nightly job receives a 1,000,000-row unsorted file and runs 1,000 linear searches against it (one per customer email) before discarding it. A teammate proposes: 'keep the linear searches, but run them in parallel.' Write the review: count the current daily cost; propose the alternative the module taught (name the algorithm, its precondition, and the total cost including the sort); state the expected speedup by class arithmetic; and give the one condition under which the teammate's parallel proposal would actually be the right call.",
      hint: "1,000 searches × up to 1,000,000 comparisons. The alternative: one sort (which class?) + 1,000 binary searches (~20 steps each). Parallelism divides by a constant (the core count); the sort divides by a class — different kinds of win. When is the file's shape or lifetime the deciding factor?",
      solution: `CURRENT COST, counted:
  1,000 linear searches × up to 1,000,000 comparisons = up to
  1,000,000,000 comparisons per night — a billion, every night,
  for 1,000 emails.

THE ALTERNATIVE the module taught:
  1. Sort once: sorted() on 1,000,000 rows — Timsort, ~n log n ≈
     1,000,000 × 20 = 20,000,000 comparisons (once).
  2. Then 1,000 binary searches × ~20 steps = 20,000 comparisons.
  Total ≈ 20,020,000 versus ~1,000,000,000 — a ~50× reduction,
  every night, from one sort call and a 5-line search. (And the
  sort's output could even be reused for the report the job
  probably writes next.)

WHY PARALLELISM LOSES HERE: cores divide work by a CONSTANT —
  16 cores make the billion comparisons ~16× cheaper. The sort
  divides by a CLASS — ~50×, on one core, before parallelism even
  enters. Constants never beat classes at scale (b-08's rule).

WHEN THE TEAMMATE IS RIGHT: if the file arrives ALREADY SORTED by
  the search key, the sort step is free — parallel linear scans
  are then pure waste... no: if sorted, the right move is binary
  search directly, still not parallel scanning. The teammate's
  proposal wins only when the file is searched FEW times (the
  sort's ticket never pays off — c-01's frequency arithmetic) or
  when rows arrive as a stream that cannot be held in memory for
  sorting at all. State the frequency; the arithmetic decides.`,
      concepts: ["design review", "sort-once-search-many", "constants vs classes", "frequency arithmetic"],
    },
    {
      id: "c-a2",
      tier: "advanced",
      title: "The recursion conversion drill",
      prompt:
        "Below is a recursive walker that collects every string leaf of a nested structure. Convert it to the explicit-stack iterative form (c-09's pattern): same answer, no recursion, no depth limit. Submit both versions and a one-sentence statement of the visiting-order difference between them.",
      hint: "The explicit stack: a `pending` list seeded with the whole structure; pop, fork (list vs leaf), push children or collect. Watch the ORDER children get pushed — pop() is LIFO.",
      solution: `RECURSIVE (given):

    def collect_strings(node):
        if isinstance(node, list):
            out = []
            for child in node:
                out.extend(collect_strings(child))
            return out
        return [node]

ITERATIVE CONVERSION (verified — run both on the same data):

    def collect_strings_iter(node):
        out = []
        pending = [node]
        while pending:
            current = pending.pop()
            if isinstance(current, list):
                pending.extend(reversed(current))
            else:
                out.append(current)
        return out

    data = ["top", ["b", ["deep", "c"]], "z"]
    print(collect_strings(data))
    print(collect_strings_iter(data))

Both print: ['top', 'b', 'deep', 'c', 'z'] — same leaves, same
order, because reversed(current) cancels the LIFO pop: children are
visited left-to-right, exactly as the recursion does.

The order sentence: with plain extend (no reversed), pop() visits
each level's children RIGHT-to-left — depth-first, siblings
reversed; reversed() restores the recursion's left-to-right
discipline. Same SET of answers either way; the ORDER is a design
choice you now make explicitly instead of inheriting silently.`,
      concepts: ["explicit stack", "conversion", "visiting order", "LIFO"],
    },
  ],
  assessment: [
    {
      id: "c-as-1",
      prompt: "Linear search's honest home is…",
      options: [
        { text: "Nowhere — it is obsolete", correct: false, feedback: "It is what `in` does on every list, and the right tool for unsorted or rarely-searched data." },
        { text: "Unsorted data, small lists, one-off lookups — anywhere the preparation a faster algorithm demands would cost more than it saves", correct: true, feedback: "c-01's frequency arithmetic: no precondition, five lines, O(n) — good enough exactly when the ticket price of faster is not worth paying." },
        { text: "Only sorted data", correct: false, feedback: "Sorted data is binary search's ticket; linear needs nothing." },
        { text: "Only inside sorted()", correct: false, feedback: "sorted() is Timsort — no linear search inside." },
      ],
      explanation: "The baseline earns its place: no preconditions, early exit, and the arithmetic of frequency decides when faster is worth paying for.",
    },
    {
      id: "c-as-2",
      prompt: "Binary search on a sorted 1,000-item list needs at most how many steps, and why that number?",
      options: [
        { text: "500 — half the list", correct: false, feedback: "Halving happens per STEP, not once per search." },
        { text: "10 — because 2^10 = 1,024: each step halves the candidates, and ten halvings collapse a thousand to one", correct: true, feedback: "The doublings arithmetic (b-08): steps count how many times you can halve n — log₂ 1000 ≈ 10." },
        { text: "1,000 — one per item in the worst case", correct: false, feedback: "That is linear search; halving abandons half the world per probe." },
        { text: "It depends on the machine's speed", correct: false, feedback: "Step COUNTS are machine-independent — the reason this course counts steps." },
      ],
      explanation: "10 steps for 1,000 items: each probe halves the candidates, so the count is the logarithm — the class that makes scale feel free.",
    },
    {
      id: "c-as-3",
      prompt: "A binary search returns -1 for the LAST item of a sorted list. The likeliest bug and fix?",
      options: [
        { text: "The list is not sorted — sort it", correct: false, feedback: "Sortedness was given; and the last item is the corner where a different demon lives." },
        { text: "`while lo < hi` exits before probing the fences-meeting case — fix to `while lo <= hi` and re-run the four-corner test", correct: true, feedback: "Demon one (c-02): the never-checked fence. The last item is exactly the case the search tightens to lo == hi and then skips." },
        { text: "mid should be (lo + hi) / 2 with true division", correct: false, feedback: "Integer division is correct here; true division would produce fractional indexes." },
        { text: "Return -2 for not-found instead", correct: false, feedback: "The sentinel is fine — the bug is a found item reported missing." },
      ],
      explanation: "The < versus <= demon skips the fence-meeting case — the last item's classic home. Fix the condition; prove it with the corners.",
    },
    {
      id: "c-as-4",
      prompt: "Selection sort on an already-sorted 20-item list makes how many comparisons?",
      options: [
        { text: "19 — it notices nothing needs moving", correct: false, feedback: "That is insertion sort's adaptive best case." },
        { text: "190 — the full n(n-1)/2: selection sort's scans are unconditional, hints or no hints", correct: true, feedback: "c-03's methodical character, counted: every pass scans the entire back regardless of what it finds." },
        { text: "0 — sorted input means no work", correct: false, feedback: "It has no way to notice sortedness; it must scan to know." },
        { text: "20 × log 20 — it adapts partially", correct: false, feedback: "No adaptivity in plain selection sort — that number belongs to another league." },
      ],
      explanation: "190 on any input: the unconditional scan is the price of its simplicity — and the contrast that makes insertion sort's adaptivity valuable.",
    },
    {
      id: "c-as-5",
      prompt: "Which simple sort is ADAPTIVE — near-linear on nearly-sorted data?",
      options: [
        { text: "Selection sort", correct: false, feedback: "Methodical, never takes hints: the full scan every pass." },
        { text: "Insertion sort", correct: true, feedback: "Each key stops at the first smaller neighbor — on sorted data, one comparison per card; nearly-sorted, close to it. The property that keeps it employed inside Timsort." },
        { text: "Both equally", correct: false, feedback: "Their characters diverge exactly here — one of c-03's honest comparisons." },
        { text: "Neither — adaptivity is a myth", correct: false, feedback: "The counted demo ran insertion sort on sorted 20 items for 19 comparisons — the myth, executed." },
      ],
      explanation: "Insertion sort's while loop exits early when neighbors are already in order — adaptivity by structure, not by luck.",
    },
    {
      id: "c-as-6",
      prompt: "Merge sort's 356 counted comparisons versus a simple sort's 4,950 at n = 100 (reversed input) — what changes as n grows?",
      options: [
        { text: "The gap narrows — constants dominate at scale", correct: false, feedback: "Backwards: classes diverge with size; constants matter at small n." },
        { text: "The gap widens — n log n and n² are different growth SHAPES: at n = 1,000,000 it is ~20 million versus ~50 billion", correct: true, feedback: "The class arithmetic: ×100 items multiplies the quadratic's work ×10,000 but the n log n's by only ~×130. Divergence is the definition of different classes." },
        { text: "They converge — both are sorts of the same data", correct: false, feedback: "Same data, same ANSWER — wildly different costs. Output equality is not cost equality." },
        { text: "The comparison depends on the machine", correct: false, feedback: "These are counted comparisons — machine-independent by construction." },
      ],
      explanation: "Different classes are different trajectories: the 14× gap at n = 100 becomes ~2,500× at a million. Counting made it visible; classes predict it.",
    },
    {
      id: "c-as-7",
      prompt: "Quicksort's honest contract is…",
      options: [
        { text: "O(n log n) always — same guarantee as merge sort", correct: false, feedback: "That guarantee is merge sort's; quicksort's worst case is quadratic." },
        { text: "O(n log n) on average, O(n²) in the worst case — with sorted input triggering the worst case for an edge pivot (the counted 190 vs 57)", correct: true, feedback: "The gamble, stated honestly: brilliant on mixed data, wall-flower on unlucky pivots — manageable by pivot engineering, never by wishing." },
        { text: "O(n²) always, fast only in practice", correct: false, feedback: "Underselling it: the average is genuinely excellent; the point is the asterisk, not a dismissal." },
        { text: "O(n) — partitioning is linear", correct: false, feedback: "One partition is linear; the SORT is many partitions — log n levels of them, on average." },
      ],
      explanation: "Average-case promises and worst-case guarantees are different contracts — the distinction this lesson exists to teach, counted live.",
    },
    {
      id: "c-as-8",
      prompt: "Why is Python's sorted() the working answer in production code?",
      options: [
        { text: "It is the only sort that returns a list", correct: false, feedback: "Any hand-rolled sort can return a list — that is not the distinction." },
        { text: "It is Timsort: guaranteed n log n, stable, adaptive to real data's sorted runs — two decades of engineering you cannot outperform with a hand-rolled sort", correct: true, feedback: "c-05's professional hierarchy: guarantees + stability + adaptivity + maintenance. Hand-roll to learn; ship the built-in." },
        { text: "Custom sorting is forbidden by style guides", correct: false, feedback: "No rule forbids it — the argument is engineering judgment, not law." },
        { text: "It is the only stable sort available", correct: false, feedback: "Merge sort is stable too — but you would have to write, verify, and maintain it." },
      ],
      explanation: "sorted() wins on contract and maintenance, not fashion — and knowing when to use it IS the professional skill.",
    },
    {
      id: "c-as-9",
      prompt: "Sorting students by year DESCENDING then score DESCENDING — the verified key was `lambda s: (-s[1], -s[2])`. What makes the tuple do two criteria at once?",
      options: [
        { text: "Tuples sort faster than lists", correct: false, feedback: "Speed is incidental; the mechanism is comparison ORDER." },
        { text: "Tuples compare element by element, first element first: year decides, and score only breaks ties within the same year — with the minus signs flipping both to descending", correct: true, feedback: "One key tuple = a priority order of criteria: first element is the primary, second breaks its ties. c-06's pattern two." },
        { text: "The lambda merges the fields into one number", correct: false, feedback: "Nothing merges — the tuple keeps the fields SEPARATE, which is exactly why ties can be broken by the second one." },
        { text: "sorted() special-cases lambdas returning tuples", correct: false, feedback: "No special case: tuples are simply comparable values, like numbers or strings." },
      ],
      explanation: "Tuple comparison is lexicographic: first element decides, second breaks ties. Add negation for descending numbers — multi-criteria in one key.",
    },
    {
      id: "c-as-10",
      prompt: "Every terminating recursion must have…",
      options: [
        { text: "A while loop as backup", correct: false, feedback: "No backup needed — the two parts are the whole design." },
        { text: "A base case answered directly, and a recursive step that calls itself on strictly smaller input — with the base case actually reachable", correct: true, feedback: "The two-part contract plus the third-question check (c-07): exists, shrinks, reachable. All three or it does not terminate." },
        { text: "Exactly one recursive call per function", correct: false, feedback: "Merge sort makes TWO — the count is not the contract; shrinking toward a reachable base is." },
        { text: "A try/except around the self-call", correct: false, feedback: "That catches the net after the fall — treating the symptom of a broken contract, not the contract." },
      ],
      explanation: "Base case + shrinking step + reachability: the three-question checklist that proves the fall ends.",
    },
    {
      id: "c-as-11",
      prompt: "`def walk(node): if isinstance(node, list): return sum(walk(c) for c in node); return node` totals a nested structure. To make it COUNT leaves instead, you change…",
      options: [
        { text: "sum() to len()", correct: false, feedback: "len() would count children of each branch — not leaves, and not recursively." },
        { text: "Only the base case: return 1 instead of the node — the fork and the assembly stay identical", correct: true, feedback: "The template's law (c-08): the base case decides what each leaf contributes; the branch case only combines. Count, total, collect — one skeleton." },
        { text: "The isinstance check to test for numbers", correct: false, feedback: "The fork stays — it separates leaf from branch, which counting still needs." },
        { text: "Nothing — it counts already", correct: false, feedback: "It totals values; counting treats each leaf as 1 — a different base-case return." },
      ],
      explanation: "Leaf case = what is contributed; branch case = how contributions combine. Swap the base return and the same walker counts instead of totals.",
    },
    {
      id: "c-as-12",
      prompt: "By shape, which problem wants ITERATION (a loop), not recursion?",
      options: [
        { text: "Walking a JSON tree of unknown depth", correct: false, feedback: "Self-similar data wants the recursive walker — loops cannot be written for unknown depth." },
        { text: "Summing a million log lines in a file", correct: true, feedback: "A straight chain a million long: the loop walks it in one frame; the recursion would hit Python's ~1,000-frame ceiling a thousand times over (c-09's decision table)." },
        { text: "Merge sorting a dataset", correct: false, feedback: "Divide-and-conquer IS recursion's shape — the recursion tree is the algorithm." },
        { text: "Searching a maze with backtracking", correct: false, feedback: "Backtracking is stack discipline — recursion (or an explicit stack) is the fit." },
      ],
      explanation: "Shape decides: long linear chains are loops wearing stacks; trees and divide-and-conquer are recursion's home. The million-line file is the straightest chain there is.",
    },
  ],
  project: {
    title: "Complexity Benchmark Lab",
    brief:
      "Implement linear search, binary search, and two sorts — then measure real running times across input sizes and plot the growth curves. This is the module's capstone and its one place where wall-clock timing is legitimate: the course's counted-comparisons discipline proves the CLASSES; your benchmark makes them visible as curves. The discipline that makes a benchmark honest is the same as everywhere: verify every algorithm against the built-in oracle BEFORE timing anything, use the same inputs for every algorithm, repeat each run and take the best (timing noise only adds time — never subtracts), and end with a written conclusion that maps the measured shapes to the predicted classes.",
    requirements: [
      "Linear search and binary search implemented with comparison counters, verified against each other and against .index() on random targets",
      "Selection sort and merge sort implemented, both verified against sorted() on at least 20 random datasets before any timing happens (the fairness gate)",
      "A benchmark harness that times each algorithm across at least five input sizes (100 to 10,000 and up), taking the best of at least 5 repeats per (algorithm, size) — same random inputs for every algorithm at a given size",
      "One labeled line chart (matplotlib): seconds versus input size, one line per algorithm, axis labels with units, and the Big-O prediction stated for each in the legend or caption",
      "A written conclusion (markdown or docstring): which measured curves matched which predicted classes, where they diverged at small n (constants live there), and the one sentence you would tell a teammate about why classes matter",
    ],
    steps: [
      "Implement the four algorithms with their counters; run verify_against_builtin() until it passes 20 clean trials. Nothing is timed until the oracle is satisfied — an incorrect algorithm timed is a lie with a chart.",
      "Write bench(fn, sizes, repeats): for each size, build ONE random dataset, and for each repeat, pass the same data (a fresh copy for in-place sorts) — record the best time. perf_counter is the clock; best-of-N beats mean for noisy machines.",
      "Start small: sizes 100, 500, 1000, 5000, 10000. Time all four algorithms plus, for the search pair, a sorted copy for binary search's precondition (honesty note in the conclusion: the sort's cost is the ticket binary search paid).",
      "Plot: one figure, five lines (two searches, two sorts, plus sorted() itself as a reference), labeled axes ('input size', 'seconds'), title, legend. Save the figure with savefig — do not trust the inline view alone.",
      "Read the chart against the classes: linear should bend like n; binary should hug the floor; selection like n²; merge and sorted() should sit between, nearly flat at these sizes. Where reality wiggles (small-n noise, constants), name it — the conclusion's job.",
      "Write the conclusion: measurements mapped to predictions, the small-n caveat, and your one-sentence lesson. Then run the whole lab once more from a clean start — reproducible or it did not happen.",
    ],
    starter: `"""Complexity Benchmark Lab — starter skeleton.

The order of operations is the discipline:
  1. implement  2. verify against the oracle  3. only then time.
"""
import time
import random


def linear_search(items, target):
    """Return (index, comparisons) — or (-1, comparisons) when absent."""
    # TODO: walk the list; count every comparison
    raise NotImplementedError


def binary_search(items, target):
    """Precondition: items is sorted. Return (index, comparisons)."""
    # TODO: lo/hi fences, mid probe, both fences move PAST mid
    raise NotImplementedError


def selection_sort(items):
    """Sort in place (or return a copy — say which in the docstring)."""
    # TODO: scan the back for the minimum, swap to the boundary
    raise NotImplementedError


def merge_sort(items):
    """Return a NEW sorted list — the caller's list stays untouched."""
    # TODO: base case, split, recurse, merge (two fingers + extends)
    raise NotImplementedError


def verify_against_builtin(trials=20):
    """The fairness gate: every algorithm must agree with the oracle."""
    for trial in range(trials):
        data = [random.randrange(1000) for _ in range(50)]
        assert merge_sort(data) == sorted(data), "merge_sort, trial " + str(trial)
        check = list(data)
        selection_sort(check)
        assert check == sorted(data), "selection_sort, trial " + str(trial)
        ordered = sorted(data)
        target = ordered[len(ordered) // 2]
        idx, _ = binary_search(ordered, target)
        assert idx == ordered.index(target), "binary_search, trial " + str(trial)
        idx, _ = linear_search(data, target)
        assert data[idx] == target, "linear_search, trial " + str(trial)
    print("all algorithms verified against the built-in oracle")


def bench(fn, sizes=(100, 500, 1000, 5000, 10000), repeats=5):
    """Time fn(data) across sizes; return {size: best_seconds}."""
    results = {}
    for n in sizes:
        best = None
        for _ in range(repeats):
            data = [random.randrange(1000000) for _ in range(n)]
            start = time.perf_counter()
            fn(data if fn is selection_sort else list(data))
            seconds = time.perf_counter() - start
            best = seconds if best is None or seconds < best else best
        results[n] = best
    return results


if __name__ == "__main__":
    verify_against_builtin()
    print("implement the TODOs, then run the benches and plot!")`,
    concepts: ["verified before timed", "benchmark harness", "best-of-N timing", "labeled chart", "mapping measurements to theory"],
    extension:
      "Add quicksort to the lab (random pivot) and benchmark it on three input shapes — shuffled, already sorted, and reversed — plotting all three curves. Watch the sorted input's curve peel away from the others: quicksort's gamble, measured. Then add a counted-comparison column beside every timing and check that the counts predict the times better than the clock does.",
  },
};
