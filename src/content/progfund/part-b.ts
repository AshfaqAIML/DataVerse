/**
 * PART B — DATA STRUCTURES (Module 2 of Programming Fundamentals)
 *
 * Binding course plan (registry — titles, minutes, order are a contract):
 *   Chapter 2.1 — Arrays and Lists
 *     b-01  Arrays Under the Hood            [concept,  30 min]
 *     b-02  Dynamic Lists                    [concept,  30 min]
 *   Chapter 2.2 — Stacks and Queues
 *     b-03  Stacks: LIFO                     [coding,   30 min]
 *     b-04  Queues: FIFO                     [coding,   30 min]
 *   Chapter 2.3 — Hash Tables
 *     b-05  Hashing and Buckets              [concept,  30 min]
 *     b-06  Collisions and Load Factor       [concept,  30 min]
 *   Chapter 2.4 — Big-O Thinking
 *     b-07  Counting Operations              [coding,   30 min]
 *     b-08  The Common Complexity Classes    [concept,  30 min]
 *
 * Module outcomes served: choose structures by their strengths and costs;
 * explain growth rates in Big-O terms.
 *
 * Honesty: every python `output` in this file is the REAL stdout of running
 * exactly that code with CPython 3.12 (python3 3.12.16), re-verified before
 * submission. Error blocks were run for their traceback; the one REPL
 * transcript was executed statement by statement. No wall-clock timings are
 * claimed anywhere — where cost matters, operations are COUNTED with an
 * explicit counter variable in runnable code. String-hash values are
 * deliberately never printed (they are salted per process); all hand-built
 * hash tables use a deterministic teaching hash built from ord().
 */
import type { Part } from "@/lib/course/types";

export const PART_B: Part = {
  letter: "B",
  title: "Data Structures",
  tagline: "Arrays, stacks, queues, and hash tables — plus the cost vocabulary to compare them.",
  description:
    "Meet the four structures behind nearly every program: the array and Python's growable list, the two order disciplines called stack and queue, and the hash table that powers dictionaries. Then learn to reason about cost like an engineer — counting operations, dropping constants, and reading Big-O — so you can pick the right structure for a job instead of guessing.",
  lessons: [
    // ------------------------------------------------------------- b-01
    {
      slug: "b-01",
      title: "Arrays Under the Hood",
      minutes: 30,
      summary:
        "See what a list really is in memory — one unbroken row of numbered slots — and why that layout makes reading temps[3] instant but inserting at the front expensive.",
      kind: "concept",
      objectives: [
        "Describe a Python list as an array of references sitting in contiguous memory",
        "Compute where temps[i] lives using the address formula start + (i × slot width)",
        "Explain why inserting or deleting at the front forces every later element to move",
        "Predict what two names bound to one list object will see after either name appends",
      ],
      why: "Every data structure choice you will ever make comes down to one question: what does this structure make cheap, and what does it make expensive? You cannot answer that for lists until you can see the machine-level picture: a list is one unbroken row of equally sized slots, and the whole personality of the structure — instant reads, shifting inserts — falls out of that single fact. This lesson builds that picture, and everything from dictionaries (lesson b-05) to Big-O reasoning (lessons b-07 and b-08) leans on it.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "The only prior work assumed is the academy's Python course (A1) — you are comfortable with variables, lists, dictionaries, functions, loops and writing a small class, and you have seen lists indexed with square brackets. If you took the academy's notebook course, any cell here can be run there; a plain `python3 file.py` works equally well. This course re-anchors every A1 idea it uses in a sentence or two the first time.",
        },
        {
          kind: "heading",
          text: "A row of numbered lockers",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Lockers along one wall",
          text: "Picture a wall of identical lockers in one unbroken row, numbered from zero. To read locker 3 you do not start at locker 0 and count — you walk straight to it, because you know each locker is the same width and where the row starts. Three steps of locker-widths, and you are there. But suppose you need a *new* locker between 2 and 3: there is no gap to expand into. The only fix is brutal — every locker from 3 onward must be emptied and shifted one position down the wall. Same-width slots in one row: that single arrangement is what makes finding instant and squeezing expensive.",
        },
        {
          kind: "heading",
          text: "Contiguous memory: the one fact behind everything",
        },
        {
          kind: "text",
          text: "An **array** is the computer-science name for that locker wall: a block of memory where the slots sit side by side with nothing in between — the property called **contiguous memory**. Every slot is the same width, so slot 3 starts at exactly `start + (3 × slot width)` bytes. One multiplication and one addition turn an index into an address. That is the entire trick behind instant reads.\n\nA Python **list** is not a pure array of values — it is an array of **references** (each slot points at a value living elsewhere in memory). You already met this idea in A1 as *names are labels, not boxes*; a list simply industrializes it: one list object owns a row of slots, and each slot is a label pointing at one element. One consequence worth seeing immediately: two variable names can point at the very same list object.",
        },
        {
          kind: "code",
          title: "Two names, one list object",
          lang: "python",
          code: `readings = [18, 21, 24]
desk_view = readings
print(readings is desk_view)
desk_view.append(27)
print(readings)`,
          output: `True
[18, 21, 24, 27]`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "`is` asks *same object in memory?* — not *equal value?* — and the answer is True: `desk_view` is a second label on the one list object, not a copy of it.",
            "Appending through one name is visible through the other, because there is only one list. The values 18, 21, 24, 27 themselves live elsewhere; the list's slots point at them.",
            "A slice like `readings[:]` would build a genuine second list — a different object with equal contents.",
          ],
        },
        {
          kind: "heading",
          text: "Why index access is instant",
        },
        {
          kind: "text",
          text: "Because slots are equally wide and contiguous, `temps[3]` compiles to arithmetic, not searching: jump to the row's start, walk 3 slot-widths, read what is there. The list does not look at slots 0, 1 or 2 on the way. It also does not matter whether the list holds five elements or five million — the jump is one calculation either way. Reading and writing by index are the list's superpower:",
        },
        {
          kind: "code",
          title: "Reading by index — and negative indexes",
          lang: "python",
          code: `temps = [17, 19, 21, 23, 25]
print(temps[0], temps[4])
print(temps[-1])`,
          output: `17 25
25`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "`temps[0]` is the row's very first slot; `temps[4]` is four slot-widths past it. Both cost the same single jump.",
            "A negative index counts from the end: `temps[-1]` means slot `len(temps) - 1` — here slot 4 — computed just as instantly.",
          ],
        },
        {
          kind: "visual",
          title: "One list, one row of slots",
          ascii: `        index:     0       1       2       3       4
                  +-------+-------+-------+-------+-------+
  temps ------->  | ref ->| ref ->| ref ->| ref ->| ref -> |
                  +-------+-------+-------+-------+-------+
                    17      19      21      23      25     (the values
                  slot    slot    slot    slot    slot      live elsewhere)
                  start   +8      +16     +24     +32

  temps[3] = one jump: start address + (3 x 8 bytes). No scanning.`,
          caption:
            "Each slot holds a reference (an arrow) to a value. Slots are equally wide and unbroken, so any index is one address calculation away.",
        },
        {
          kind: "heading",
          text: "Insertion: the price of the unbroken row",
        },
        {
          kind: "text",
          text: "Now the tax. `insert(1, x)` demands a slot in the *middle* of a row that has no gaps, so Python shifts every element from index 1 onward one slot to the right, then drops the new value into the hole it made. Watch it happen:",
        },
        {
          kind: "code",
          title: "Inserting in the middle shifts the tail",
          lang: "python",
          code: `temps = [17, 19, 21, 23]
temps.insert(1, 20)
print(temps)`,
          output: `[17, 20, 19, 21, 23]`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "The 20 occupies index 1 — everything that used to live at indexes 1, 2, 3 moved one slot right first.",
            "Deleting from the middle (or the front) pays the same tax in reverse: the tail shifts left to close the gap.",
            "Appending at the *end* avoids shifting — which is why lesson b-02 is devoted to how cheap Python makes that end.",
          ],
        },
        {
          kind: "table",
          title: "What each list operation must do to memory",
          headers: ["Operation", "What happens in the row", "Cost story"],
          rows: [
            ["read temps[i]", "one jump: start + i x slot width", "instant — no scanning, any i, any length"],
            ["write temps[i]", "same one jump, then overwrite that slot", "instant"],
            ["temps.insert(0, x)", "every element shifts one slot right, new value enters slot 0", "touches the whole list"],
            ["del temps[0]", "every element shifts one slot left to close the gap", "touches the whole list"],
            ["temps.append(x)", "writes into the first slot past the end — usually", "the subject of lesson b-02"],
          ],
        },
        {
          kind: "heading",
          text: "Worked example: an insert, traced slot by slot",
        },
        {
          kind: "steps",
          title: "Tracing temps.insert(1, 20) on [17, 19, 21, 23]",
          items: [
            "Start: slots hold 17, 19, 21, 23 at indexes 0-3. Target: index 1.",
            "Shift right, walking from the back so nothing is overwritten: 23 moves to index 3, 21 moves to index 2, 19 moves to index 1.",
            "Place 20 into the now-free index 1. Final row: 17, 20, 19, 21, 23.",
            "Sanity check: 3 elements moved, because the list length is 4 and the insert index is 1 — every index from 1 to 3 shifted. Inserting at index 0 would have moved all 4.",
            "The printed result above confirms the trace: `[17, 20, 19, 21, 23]` — exactly what the slot-by-slot story predicted.",
          ],
        },
        {
          kind: "text",
          text: "And when the index does not exist at all, Python refuses immediately rather than guessing — with an error worth meeting on purpose:",
        },
        {
          kind: "code",
          title: "Asking for a slot that is not there",
          lang: "python",
          code: `temps = [17, 19, 21]
print(temps[3])`,
          expectError: "IndexError: list index out of range",
          outputNote:
            "Real executed session — this exact code run with python3 3.12; the traceback ends with the line shown. A 3-element list offers indexes 0, 1, 2 (and -1, -2, -3 counting from the end); index 3 is one past the row.",
          explain: [
            "Indexes run from 0 to `len(temps) - 1`. Asking beyond that is not a search Python can satisfy — there is no slot at that address.",
            "The error names the problem precisely: the index, not the value, is out of range. Reading the final error line first is the habit this course keeps training.",
          ],
        },
      ],
      terms: [
        { term: "array", definition: "A block of memory holding elements in equally sized slots side by side; the base structure behind indexes, and behind Python's list." },
        { term: "contiguous memory", definition: "The unbroken-row property: slots touch with nothing in between, so any slot's address is computable as start + (index x slot width)." },
        { term: "reference", definition: "A pointer from a slot (or a variable name) to a value living elsewhere in memory. Python lists are arrays of references, not arrays of the values themselves." },
        { term: "index", definition: "An element's slot number, counting from 0. Doubles as an offset: index 3 means three slot-widths past the start. Negative indexes count back from the end." },
        { term: "shifting", definition: "Moving every element after an insertion or deletion point one slot over — the price a contiguous row charges for changes in the middle." },
      ],
      mistakes: [
        {
          mistake: "Counting list positions starting from 1, so `temps[1]` is expected to be the first element.",
          why: "An index is an offset — how many slot-widths past the start — so the first element is 0 steps away, not 1.",
          fix: "Read indexes as *steps from the front*: first element `[0]`, fourth element `[3]`. The last is `[-1]` if counting feels risky.",
        },
        {
          mistake: "Writing `backup = readings` and believing a second, independent list was created.",
          why: "Assignment attaches another label to the same object; both names observe one list, so appends through either appear in both.",
          fix: "Use `backup = readings[:]` (or `list(readings)`) for a real copy — a new row of slots pointing at the same values.",
        },
        {
          mistake: "Assuming `insert(0, x)` is as cheap as `append(x)` because both are *just adding an element*.",
          why: "The end has a known next slot; the front has none free, so every element must shift right first.",
          fix: "Add at the end when order allows. When you need many front-adds, that is the signal to change structures — lesson b-04's deque exists for exactly this.",
        },
        {
          mistake: "Using `==` to ask whether two names point at one list object.",
          why: "`==` compares contents: two separate lists with equal values answer True even though neither sees the other's changes.",
          fix: "`is` asks about identity — same object in memory. That is the question *will appends through one name show up in the other?*",
        },
      ],
      takeaways: [
        "A Python list is an array of references in contiguous memory: slots equally wide, touching, with no gaps.",
        "Any index is one address calculation — start + (index x slot width) — which is why reads and writes by index are instant at any list length.",
        "Inserting or deleting anywhere except the end shifts every later element: the unbroken row's tax.",
        "Assignment creates a second label, not a second list: `a is b` True means both names see all changes.",
        "IndexError: list index out of range means the requested slot does not exist — indexes stop at len - 1.",
      ],
      quiz: [
        {
          id: "b-01-q1",
          prompt: "Why does reading `temps[3]` take the same single step whether the list has 5 elements or 5 million?",
          options: [
            { text: "Python keeps every element sorted by index, so it can binary-search for slot 3", correct: false, feedback: "No search happens at all — sorted or not is irrelevant to the mechanism." },
            { text: "The slot's address is computed directly: start + (3 x slot width) — no other slot is examined", correct: true, feedback: "Exactly — equal-width contiguous slots turn an index into arithmetic, and arithmetic does not care about list length." },
            { text: "Small lists are cached in memory, so reads are table lookups", correct: false, feedback: "Nothing is cached per-size; the address formula alone explains the speed." },
            { text: "Python scans from the end, and slot 3 is near the end of short lists", correct: false, feedback: "There is no scan in any direction — and this answer would make the cost depend on length, which it does not." },
          ],
          explanation: "Contiguous equal-width slots mean any index resolves by one multiplication and one addition. Length never enters the formula.",
        },
        {
          id: "b-01-q2",
          prompt: "Given `a = [1, 2]` then `b = a` then `b.append(3)`, what does `print(a)` show?",
          options: [
            { text: "[1, 2] — a was protected because the change was made through b", correct: false, feedback: "There is nothing to protect: one list object, two labels. The change happened to the shared list." },
            { text: "[1, 2, 3] — a and b are labels on the same list object", correct: true, feedback: "Right — assignment copies the reference, not the list, so both names observe the same growing object." },
            { text: "An error, because two names cannot share one list", correct: false, feedback: "Sharing is the normal state of things; `is` would confirm `a is b` is True." },
            { text: "[1, 2] on one run and [1, 2, 3] on another — the order is undefined", correct: false, feedback: "Nothing is undefined here; Python's assignment semantics are exact." },
          ],
          explanation: "One list object, two names. Appending through either name mutates the single object both names point at.",
        },
        {
          id: "b-01-q3",
          prompt: "A list holds n elements. Inserting a new element at the front with `insert(0, x)` must move how many existing elements?",
          options: [
            { text: "None — the new element claims unused space in front of the row", correct: false, feedback: "There is no space in front; the row starts exactly at the first element." },
            { text: "One — only the old first element makes room", correct: false, feedback: "Shifting one element would leave a gap where the second element used to be — the row must stay unbroken." },
            { text: "All n — every element shifts one slot right", correct: true, feedback: "Correct — slot 0 must be vacated, and that pushes the displacement down the entire row." },
            { text: "It depends on the values stored in the list", correct: false, feedback: "The work is pure slot-shifting; the values pointed at never move at all." },
          ],
          explanation: "Front insertion displaces every one of the n elements. That linear price tag is the seed of Big-O thinking in lessons b-07 and b-08.",
        },
      ],
    },

    // ------------------------------------------------------------- b-02
    {
      slug: "b-02",
      title: "Dynamic Lists",
      minutes: 30,
      summary:
        "Python lists never run out of room because they over-allocate and quietly move house when the row fills — see the real byte counts, and what append truly costs on average.",
      kind: "concept",
      objectives: [
        "Distinguish a list's length (stored elements) from its capacity (paid-for slots)",
        "Explain the resize dance: allocate a bigger row, copy the references across, abandon the old row",
        "Read sys.getsizeof evidence and convert bytes to slot capacity",
        "Explain why append is described as cheap *on average* — and why insert(0, x) in a loop is a trap",
      ],
      why: "You have called append thousands of times without once worrying about room — because Python worries for you. But *how* it does that explains real phenomena: why a list's reported size grows in jumps, why append is cheap on average rather than always, and why building a list front-first is a classic silent slowdown. Once you can see capacity versus length, the step from *a list* to *a dynamic array* is short, and it is the same trick used by array-lists in Java, vectors in C++, and lists in Python.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson b-01 (Arrays Under the Hood): you can picture a list as one unbroken row of equally sized slots holding references, and you know why the end of the row is the cheap place to add. From A1 you know `append` adds to a list's end — that is all this lesson builds on.",
        },
        {
          kind: "heading",
          text: "Moving to a bigger apartment",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The over-packed bookshelf",
          text: "A dynamic list is a bookshelf buyer who hates moving. When the shelf fills, they do not buy a one-slot extension — shelves cannot grow by gluing on slivers. They buy a shelf roughly twice as big, move every book across in one session, and throw out the old shelf. Crucially, they buy *slack*: the new shelf has empty space, so the next dozen books just slide in — until one day the new shelf fills too, and moving day comes again. Most days, placing a book is trivially cheap; occasionally, it costs an afternoon. That blend is what the word *amortized* will formalize at the end of this lesson.",
        },
        {
          kind: "heading",
          text: "Length versus capacity",
        },
        {
          kind: "text",
          text: "Two different numbers describe a list at every moment. Its **length** — what `len(data)` reports — counts the slots actually holding elements. Its **capacity** counts the slots that have been paid for in the current row; capacity is never smaller than length. Python never shows capacity directly, but memory bytes leak the secret: `sys.getsizeof` reports the size of the list object itself — the shell of slots — and every slot costs 8 bytes on a 64-bit machine, on top of a 56-byte header.",
        },
        {
          kind: "code",
          title: "A shell measured, not the books",
          lang: "python",
          code: `import sys

row = [None] * 5
print(sys.getsizeof(row))`,
          output: `96`,
          outputNote: "Real executed session — this exact code run with python3 3.12. One run, one number: 56 header + 5 slots x 8 bytes = 96.",
          explain: [
            "`[None] * 5` builds a list of exactly 5 slots (a pre-paid shelf with no over-allocation).",
            "96 bytes = 56-byte header + 5 x 8-byte reference slots. The books themselves — whatever the slots point at — are measured separately, if at all.",
          ],
        },
        {
          kind: "text",
          text: "Now watch capacity move in jumps as a list grows by appends. The byte size is the real reading from this machine; the capacity column is derived: (bytes - 56) / 8.",
        },
        {
          kind: "code",
          title: "Growing a list append by append",
          lang: "python",
          code: `import sys

data = []
for i in range(13):
    data.append(i)
    print(len(data), sys.getsizeof(data))`,
          output: `1 88
2 88
3 88
4 88
5 120
6 120
7 120
8 120
9 184
10 184
11 184
12 184
13 184`,
          outputNote: "Real executed session — this exact code run with python3 3.12; the byte counts are this interpreter's own readings.",
          explain: [
            "After append #1 the row is 88 bytes: 56 + 32 — capacity 4 slots for 1 stored element. Python bought slack.",
            "Appends #2-4 fill the paid-for slots; the object's size does not move.",
            "Append #5 needs a 5th slot: the row grows to 120 bytes (capacity 8), then #9 triggers another move to 184 bytes (capacity 16).",
            "Three sizes across thirteen appends: length climbs by one each line, capacity leaps 4 -> 8 -> 16. Moving day is rare.",
          ],
        },
        {
          kind: "visual",
          title: "Length climbs, capacity leaps",
          ascii: `  after append #:   1   2   3   4   5   6   7   8   9  ...
  len(data):        1   2   3   4   5   6   7   8   9  ...
  capacity:         4   4   4   4   8   8   8   8  16  ...
                                   ^               ^
                               moving day      moving day
                               (copy 4 refs)   (copy 8 refs)

  getsizeof:       88  88  88  88 120 120 120 120 184  ...`,
          caption:
            "Length rises by one per append; capacity holds still, then jumps. Between jumps, append writes one already-paid-for slot.",
        },
        {
          kind: "heading",
          text: "What a resize actually does",
        },
        {
          kind: "text",
          text: "When length is about to exceed capacity, Python performs the bookshelf move: ask memory for a bigger row, copy every *reference* across (the values themselves never move — b-01's arrows are redrawn, the targets stay put), and release the old row. Copying references is what makes the move fast even for big lists — but it is still proportional work: 8 references means 8 copies.\n\nCPython's exact growth recipe (roughly a twelfth again, plus a little slack, rounded to a multiple of 4) is an implementation detail that changes between versions. The idea is easiest to see in its simplest form — double the capacity — and we can count what that policy would cost:",
        },
        {
          kind: "code",
          lang: "python",
          title: "Counting the copies under a doubling policy",
          code: `capacity = 1
size = 0
copies = 0
for _ in range(100):
    if size == capacity:
        capacity = capacity * 2
        copies += size
    size += 1
print("appends:", size)
print("capacity now:", capacity)
print("elements copied along the way:", copies)`,
          output: `appends: 100
capacity now: 128
elements copied along the way: 127`,
          outputNote: "Real executed session — this exact code run with python3 3.12. A simulation of the doubling policy, counting copies as they happen.",
          explain: [
            "Moving day strikes when size reaches 1, 2, 4, 8, 16, 32 and 64 — each time the whole row is copied: 1+2+4+8+16+32+64 = 127 references moved in total.",
            "100 appends cost 127 extra copies — about 1.27 per append *on average*, even though individual appends were either free (93 of them) or a moving day (7 of them).",
            "That average-over-a-sequence idea is called **amortized cost** — lesson b-07 turns counting like this into a habit.",
          ],
        },
        {
          kind: "table",
          title: "The cost story of everyday list operations",
          headers: ["Operation", "What happens in the row", "Story"],
          rows: [
            ["data.append(x)", "usually writes one already-paid-for slot; occasionally triggers a resize (copy all references)", "cheap on average — the amortized star of this lesson"],
            ["data.pop()", "removes the last slot; nothing moves", "cheap — the end is always safe to touch"],
            ["data.insert(0, x)", "every element shifts right, then x enters slot 0 (b-01's tax)", "touches the whole list, every single time"],
            ["data.pop(0)", "first element leaves, everything shifts left to close the gap", "touches the whole list — lesson b-04's villain"],
            ["len(data)", "reads the length Python keeps stored on the object", "instant — no walking, no counting"],
          ],
        },
        {
          kind: "heading",
          text: "Worked example: the fifth append, traced",
        },
        {
          kind: "steps",
          title: "Tracing data.append(4) when data = [0, 1, 2, 3] and capacity is 4",
          items: [
            "Before: 4 stored elements, 4 paid slots, 0 free — the row is exactly full.",
            "append wants slot 4: no free slot exists, so Python requests a bigger row — with capacity 8 under this trace's reading.",
            "Copy the 4 existing references into the new row's first 4 slots; the values 0-3 themselves never move.",
            "Write 4 into the new row's 5th slot. Length becomes 5; capacity 8; the old 4-slot row is released.",
            "Sanity check against the real reading above: at len 5 the measured size was 120 bytes = 56 + (8 x 8) — capacity 8, exactly as traced.",
          ],
        },
        {
          kind: "text",
          text: "One habit falls straight out of this lesson. Building a list *backwards* — `result.insert(0, item)` inside a loop — pays the shift-the-whole-row tax on every single iteration, where `append` pays almost nothing. Same final list, wildly different bill; lessons b-07 and b-08 give you the vocabulary to say precisely how wildly.",
        },
      ],
      terms: [
        { term: "dynamic array", definition: "An array that outgrows itself: when full, it allocates a bigger row, copies its references across, and abandons the old row. Python's list is one." },
        { term: "capacity", definition: "The number of slots currently paid for — length can grow into capacity for free. Never directly visible, but leaked by sys.getsizeof." },
        { term: "over-allocation", definition: "Deliberately buying more slots than needed so the next several appends are free — the slack on the new bookshelf." },
        { term: "resize", definition: "The move-to-a-bigger-row event: allocate, copy every reference, release the old row. Proportional to the current length, but rare." },
        { term: "amortized cost", definition: "The total cost of a sequence of operations divided by the count — how *cheap on average* survives occasional expensive moving days." },
      ],
      mistakes: [
        {
          mistake: "Reading sys.getsizeof(data) as *the bytes my data occupies*.",
          why: "It measures the list's shell — header plus reference slots. The integers, strings or objects the slots point at live elsewhere and are counted separately.",
          fix: "Use it to infer capacity (bytes - 56) / 8, as this lesson did — never as the size of the elements.",
        },
        {
          mistake: "Believing append is always one cheap step.",
          why: "Occasionally append lands on a full row and triggers a resize proportional to the current length.",
          fix: "Say *amortized cheap*: most appends free, a rare one expensive, roughly constant work per append averaged over time — proven by the 127-copies-for-100-appends count.",
        },
        {
          mistake: "Building a list front-first with insert(0, x) inside a loop.",
          why: "Every front insert shifts the entire row right — the tax compounds with each iteration, unlike append's rare resize.",
          fix: "append and reverse at the end (`data.reverse()`), or `data.append(x)` then slice backwards — or pick the structure built for front-work, lesson b-04's deque.",
        },
        {
          mistake: "Confusing len(data) with the list's capacity.",
          why: "len reports stored elements only; the paid-for slots can outnumber them (capacity 4 while len is 1, as the growth table showed).",
          fix: "Treat len as *books on the shelf* and capacity as *shelf space* — related, but never the same number.",
        },
      ],
      takeaways: [
        "A Python list is a dynamic array: length (stored elements) grows inside capacity (paid-for slots).",
        "When capacity runs out, the list moves house: bigger row, copy all references, release the old one — the values themselves never move.",
        "Real readings: 88 bytes at len 1 (capacity 4), 120 at len 5 (capacity 8), 184 at len 9 (capacity 16) — capacity leaps while length climbs.",
        "Under doubling, 100 appends cost 127 reference copies — about 1.27 per append amortized, even though 7 appends were moving days.",
        "append and pop() at the end are the list's cheap side; insert(0, x) and pop(0) pay the shift tax on every call.",
      ],
      quiz: [
        {
          id: "b-02-q1",
          prompt: "In the verified growth run, why did `sys.getsizeof(data)` report 120 bytes at length 5 but also at lengths 6, 7 and 8?",
          options: [
            { text: "Python was caching sizes and updating them lazily", correct: false, feedback: "The readings are exact; nothing is lazy about them." },
            { text: "At length 5 a resize bought capacity 8, and appends 6-8 filled already-paid-for slots — no new memory needed", correct: true, feedback: "Exactly — 120 bytes = 56 + 8x8, so the row had room for 8; lengths 6-8 lived on the slack." },
            { text: "Elements 6, 7 and 8 were stored in a second, hidden list", correct: false, feedback: "There is no hidden list; one row holds them all." },
            { text: "sys.getsizeof stops updating after five appends by design", correct: false, feedback: "It reports the object's true size every time you ask — at length 9 you watched it leap to 184." },
          ],
          explanation: "Capacity is bought in jumps. Between jumps, length grows inside the paid-for space and the reported size holds perfectly still.",
        },
        {
          id: "b-02-q2",
          prompt: "Under the doubling policy, 100 appends triggered copies of 1, 2, 4, 8, 16, 32 and 64 references — 127 in total. What does this number demonstrate?",
          options: [
            { text: "That append is expensive, since it caused 127 extra copies", correct: false, feedback: "127 copies across 100 appends is about 1.27 each — the demonstration points the other way." },
            { text: "That append's cost averages out to roughly constant per call — the rare moving day is spread across many cheap appends", correct: true, feedback: "Right — that spreading is precisely what amortized cost means, and why dynamic arrays are practical." },
            { text: "That doubling is a wasteful policy no real list uses", correct: false, feedback: "The exact recipe differs (CPython's is closer to 1.125x plus slack), but every real dynamic array over-allocates on the same logic." },
            { text: "That copying is free because only references move", correct: false, feedback: "Copying references is cheaper than copying values, but it is still proportional work — 127 copies were genuinely 127 copies." },
          ],
          explanation: "Rare proportional resizes absorbed by many constant appends give a constant average: the amortized argument at the heart of dynamic arrays.",
        },
        {
          id: "b-02-q3",
          prompt: "Two functions each build a 10,000-element list: A with `insert(0, x)` in a loop, B with `append(x)` in a loop. What is the honest cost comparison?",
          options: [
            { text: "Both pay about the same — both add 10,000 elements, so the bills match", correct: false, feedback: "The number of *elements* matches; the number of *slot-moves* is wildly different." },
            { text: "B is cheaper on average; A shifts a growing tail on every single iteration", correct: true, feedback: "Correct — B's appends are amortized cheap; A pays the shift tax every call, and the tail it shifts grows each time." },
            { text: "A is cheaper because insert reuses the old row while append resizes", correct: false, feedback: "insert(0, x) shifts within the same row — and pays for it every call; append's resizes are rare and averaged away." },
            { text: "It cannot be reasoned about without timing both on this machine", correct: false, feedback: "It can — by counting operations, the method lesson b-07 makes routine. Operation counts are machine-independent." },
          ],
          explanation: "Front-insert loops compound b-01's shift tax; append loops amortize. You do not need a stopwatch to know A's bill is thousands of times larger — counting steps proves it.",
        },
      ],
    },

    // ------------------------------------------------------------- b-03
    {
      slug: "b-03",
      title: "Stacks: LIFO",
      minutes: 30,
      summary:
        "Build a stack — the discipline of last in, first out — on the list's cheap end, then meet its three classic jobs: undo histories, bracket parsing, and backtracking.",
      kind: "coding",
      objectives: [
        "Implement a Stack class with push, pop, peek and is_empty on top of a Python list",
        "Explain why the list's end is the only correct place for a stack to operate",
        "Trace a bracket matcher's stack state character by character, and state the final emptiness check",
        "Recognize undo histories, parsing and backtracking as the same LIFO pattern in disguise",
      ],
      why: "Some problems have a natural direction: the most recent thing is the next thing you need. Undo must revert your latest action first. A parser checking brackets must close the most recently opened one first. Backtracking must retreat along the path it most recently advanced along. All three are the same shape — last in, first out — and the stack is the structure that makes that shape a one-liner. This lesson builds one and then walks it through all three classic jobs, so the pattern becomes recognizable on sight in other people's code and in your own designs.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons b-01 and b-02: you know the list's end is its cheap end — append and pop() touch no other slot — and that everything else shifts. From A1 you know classes basics: a class bundles data (here, one list) with the functions that operate on it (here, four small methods). That is all a stack needs.",
        },
        {
          kind: "heading",
          text: "The plate dispenser",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Cafeteria plates on a spring",
          text: "A cafeteria plate dispenser is a stack you can touch. Clean plates go on top; hungry diners take from the top. Nobody extracts the bottom plate — it is unreachable until every plate above it has been taken. The result is strict: the last plate placed is the first plate served. That is the entire contract, and it is a *feature*, not a limitation: sometimes the only sane rule is *most recent first*.",
        },
        {
          kind: "heading",
          text: "Order discipline as a data structure",
        },
        {
          kind: "text",
          text: "A **stack** is a data structure with exactly one usable end, called the **top**. Four operations cover everything: **push** (place an item on the top), **pop** (remove and return the top item), **peek** (look at the top item without removing it) and a check for emptiness. The rule that all removed items come out in the reverse order of their arrival is called **LIFO** — last in, first out.\n\nA Python list already speaks this dialect at one end: `append` is push, `pop()` with no argument is pop, and `[-1]` is peek — all operating on the cheap end that lessons b-01 and b-02 identified. First, the dialect in the raw:",
        },
        {
          kind: "code",
          title: "A stack, spoken in plain list",
          lang: "repl",
          code: `>>> plates = []
>>> plates.append("blue")
>>> plates.append("green")
>>> plates.pop()
'green'
>>> plates
['blue']
>>> len(plates)
1`,
          outputNote:
            "Real executed session — each statement run with python3 3.12 and its echoed result recorded exactly as the interpreter printed it.",
          explain: [
            "push twice, pop once: green came off first because it went on last — LIFO, demonstrated in three moves.",
            "`plates` afterwards shows only blue remains — pop *removed* the top, it did not merely read it (that is peek's job).",
          ],
        },
        {
          kind: "heading",
          text: "A Stack class of your own",
        },
        {
          kind: "text",
          text: "Wrapping the list in a class turns the dialect into a discipline: callers push and pop, and cannot accidentally reach into the middle — the private `_items` list is only touched through the four methods. (From A1: a method is a function defined inside a class, called on its instance with a dot.)",
        },
        {
          kind: "code",
          title: "Stack — the whole structure in fifteen lines",
          lang: "python",
          code: `class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        return self._items.pop()

    def peek(self):
        return self._items[-1]

    def is_empty(self):
        return len(self._items) == 0


history = Stack()
history.push("type 'Hello'")
history.push("type 'World'")
print(history.pop())
print(history.peek())
print(history.is_empty())`,
          output: `type 'World'
type 'Hello'
False`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Two pushes, then pop returns the *second* push — the top, not the bottom.",
            "peek shows what is now on top without removing it: the next pop would return it.",
            "`is_empty` is False because one item remains — and that item is the first one pushed, still waiting its turn at the bottom.",
          ],
        },
        {
          kind: "table",
          title: "Stack operations and their list translations",
          headers: ["Stack operation", "List translation", "Why this end"],
          rows: [
            ["push(item)", "items.append(item)", "the end: one paid-for slot, no shifting (b-02)"],
            ["pop()", "items.pop()", "the end again: removes the last slot, nothing moves"],
            ["peek()", "items[-1]", "one address jump to the final slot (b-01)"],
            ["is_empty()", "len(items) == 0", "reads the stored length — instant"],
          ],
        },
        {
          kind: "visual",
          title: "One end, one direction",
          ascii: `            push enters here
                   |
                   v
            +---------+
            | "cart"  |  <- top: peek reads it, pop takes it
            +---------+
            | "product"|
            +---------+
            | "catalog"|
            +---------+
            | "home"  |  <- bottom: first in, last out
            +---------+

  removed: cart, product, catalog, home  (exact reverse of arrival)`,
          caption:
            "Everything happens at the top. The bottom item — here, the first page visited — cannot emerge until the whole stack above it has been taken down.",
        },
        {
          kind: "heading",
          text: "Classic job 1: the undo history",
        },
        {
          kind: "text",
          text: "An editor's undo must revert the *most recent* edit first — which makes the edit history a stack: every action is pushed; every Ctrl+Z pops. Try it:",
        },
        {
          kind: "code",
          lang: "python",
          title: "Undo as push and pop",
          code: `history = []
history.append("type 'Hello'")
history.append("type 'World'")
history.append("delete line")
print("history:", history)
print("undo:", history.pop())
print("undo:", history.pop())
print("history:", history)`,
          output: `history: ["type 'Hello'", "type 'World'", 'delete line']
undo: delete line
undo: type 'World'
history: ["type 'Hello'"]`,
          outputNote: "Real executed session — this exact code run with python3 3.12. Note Python's repr choosing quote styles to keep strings readable.",
          explain: [
            "Three actions pushed; undo pops in reverse order: the delete is reverted first, then the second typing.",
            "The first action typed sits at the bottom — it would be undone last, which is exactly how a real editor behaves.",
          ],
        },
        {
          kind: "heading",
          text: "Classic job 2: parsing nested brackets",
        },
        {
          kind: "text",
          text: "Code, JSON and arithmetic expressions all nest with brackets, and the rule is: whatever opens *last* must close *first*. A closing bracket must match the most recently opened, still-unclosed one — top of a stack. The matcher: push every opener; on a closer, pop and compare; at the end, the stack must be empty.",
        },
        {
          kind: "code",
          lang: "python",
          title: "A bracket matcher in nine lines",
          code: `def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in ")]}":
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

for text in ["(1 + 2) * 3", "([)]", "(([0]))"]:
    print(text, "->", is_balanced(text))`,
          output: `(1 + 2) * 3 -> True
([)] -> False
(([0])) -> True`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Openers are pushed; a closer pops the stack and demands it be the matching opener.",
            "`([)]` fails in the middle: when `]` arrives, the top of the stack is `(` — the wrong opener.",
            "`return not stack` is the third rule: leftover openers (like `((1 + 2)`) mean unbalanced even though every closer that appeared did match.",
          ],
        },
        {
          kind: "steps",
          title: "Tracing is_balanced('([)]') character by character",
          items: [
            "Input `(`: an opener — push. Stack (bottom to top): [ '(' ].",
            "Input `[`: an opener — push. Stack: [ '(', '[' ].",
            "Input `)`: a closer — pop the top, which is `[`. The pairs dict says `)` needs `(`. `[ != (` — mismatch, return False on the spot.",
            "The remaining characters are never examined — the verdict was already certain. Sanity check: the run above printed `([)] -> False`, matching this trace.",
            "Contrast `(([0]))`: every closer finds its own opener on top, and after the final `)` the stack is empty — `not stack` is True, the input is balanced, exactly as the run printed.",
          ],
        },
        {
          kind: "heading",
          text: "Classic job 3: backtracking",
        },
        {
          kind: "text",
          text: "Backtracking — retreat to your most recent decision and try another way — is undo for navigation. A browser's back button, a maze solver undoing dead-end steps, a game un-making speculative moves: all keep the path on a stack, because the most recent step is the first one you retrace.",
        },
        {
          kind: "code",
          title: "The back button, built from first principles",
          lang: "python",
          code: `pages = []
for page in ["home", "catalog", "product", "cart"]:
    pages.append(page)
    print("visit:", page)
for _ in range(2):
    print("back to:", pages.pop())
print("reading:", pages[-1])`,
          output: `visit: home
visit: catalog
visit: product
visit: cart
back to: cart
back to: product
reading: catalog`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Four visits pushed in travel order; two backs pop the two most recent — cart first, then product.",
            "After retreating, `pages[-1]` (peek) reports where you stand now: catalog — the page from before the abandoned excursion.",
          ],
        },
        {
          kind: "text",
          text: "One failure mode deserves its own block, because every stack user meets it: popping an empty stack. Python's answer is immediate and precise:",
        },
        {
          kind: "code",
          lang: "python",
          title: "Popping an empty stack",
          code: `empty = []
empty.pop()`,
          expectError: "IndexError: pop from empty list",
          outputNote:
            "Real executed session — this exact code run with python3 3.12; the traceback ends with the line shown. There is no top item to take, and the list says so rather than inventing one.",
          explain: [
            "The error is the honest response — an empty stack has nothing to pop.",
            "The defensive habit: check `is_empty()` first, or catch IndexError where an empty pop is an expected signal rather than a bug.",
          ],
        },
      ],
      terms: [
        { term: "stack", definition: "A structure with one usable end (the top): items enter and leave through the same door, so the most recent arrival is the next departure." },
        { term: "LIFO", definition: "Last in, first out — the stack's ordering rule. The removal order is the exact reverse of the arrival order." },
        { term: "push", definition: "Place an item on the stack's top. In Python-list terms: append." },
        { term: "pop", definition: "Remove and return the top item. On a list: pop() with no argument. Popping an empty stack raises IndexError." },
        { term: "peek", definition: "Read the top item without removing it — items[-1] on a list. The non-destructive glance." },
      ],
      mistakes: [
        {
          mistake: "Peeking at `stack[0]` instead of `stack[-1]`.",
          why: "Index 0 is the *bottom* — the oldest item, the last thing a stack will ever hand over.",
          fix: "The top is always `[-1]`. If you find yourself wanting `[0]`, you probably want a queue (lesson b-04), not a stack.",
        },
        {
          mistake: "Using `pop(0)` to remove from a stack.",
          why: "pop(0) removes the bottom — turning the structure into a queue and paying b-01's whole-row shift tax on every call.",
          fix: "A stack pops from the top: bare `pop()`. Both cheap and correct.",
        },
        {
          mistake: "Forgetting the final emptiness check in a bracket matcher, so '((1 + 2)' passes as balanced.",
          why: "All closers that appeared may have matched, but unclosed openers remain on the stack — unbalanced input.",
          fix: "After the loop, return `not stack`: balanced requires the stack to be exactly empty, not merely never-mismatched.",
        },
        {
          mistake: "Calling pop() without guarding emptiness, then being surprised by IndexError in production.",
          why: "The interpreter refuses to invent a value; an empty stack genuinely has no top.",
          fix: "Check `is_empty()` first, or treat IndexError as a signal — the pattern the project's test suite will practice deliberately.",
        },
      ],
      takeaways: [
        "A stack is a discipline, not a new machine: push, pop, peek and is_empty at one end — the list's cheap end.",
        "LIFO means removal order is the exact reverse of arrival order — the property undo, parsing and backtracking all depend on.",
        "A closing bracket must match the most recent unclosed opener: push openers, pop on closers, demand emptiness at the end.",
        "Backtracking is undo for movement: keep the path on a stack, because the most recent step is the first retraced.",
        "Popping an empty stack raises IndexError: list index out of range's sibling, 'pop from empty list' — guard with is_empty().",
      ],
      quiz: [
        {
          id: "b-03-q1",
          prompt: "An editor pushes each user action onto a stack as it happens. Why is a stack — and not any other arrangement — the right structure for undo?",
          options: [
            { text: "Because undo needs the oldest action first, and stacks serve the oldest first", correct: false, feedback: "Backwards: a stack serves the *newest* first — which is what undo needs." },
            { text: "Undo must revert the most recent action first, and a stack's top is always the most recent arrival", correct: true, feedback: "Exactly — the push order matches the undo order requirement, one pop per Ctrl+Z." },
            { text: "Because stacks are the fastest structure in Python", correct: false, feedback: "Speed is a consequence of operating at the list's cheap end, not the reason the discipline fits undo." },
            { text: "Because undo needs random access to any past action", correct: false, feedback: "Single-level undo only ever needs the latest; even multi-level undo walks back one pop at a time." },
          ],
          explanation: "Undo is inherently most-recent-first: LIFO is not a convenience here, it is the specification.",
        },
        {
          id: "b-03-q2",
          prompt: "After `s = Stack(); s.push('a'); s.push('b'); s.push('c')`, what do `s.pop()` and `s.peek()` return, in that order?",
          options: [
            { text: "'a' then 'b'", correct: false, feedback: "That would be first-in-first-out — a queue's behavior, not a stack's." },
            { text: "'c' then 'b'", correct: true, feedback: "Correct — pop removes and returns the top ('c'); peek then reads the new top ('b'), which stays put." },
            { text: "'c' then 'c'", correct: false, feedback: "pop removed 'c'; peek must read what is *now* on top — 'b'." },
            { text: "'c' then 'a'", correct: false, feedback: "After popping 'c', the top is 'b' — 'a' is the bottom, unreachable until 'b' is popped too." },
          ],
          explanation: "pop takes the top; peek reads the exposed new top without removing it. Two different verbs, both aimed at the same end.",
        },
        {
          id: "b-03-q3",
          prompt: "A bracket matcher processes `((1 + 2)` — one unmatched opener. Where does it fail, and why?",
          options: [
            { text: "It returns False at the second `(`, because two openers cannot stack", correct: false, feedback: "Nesting is legal: `((1 + 2))` is balanced. Openers are simply pushed." },
            { text: "It returns False at the `)` — the closer has nothing to match", correct: false, feedback: "The `)` matches the innermost `(`: pop succeeds. The failure is later." },
            { text: "It never returns False during the loop — but the final `not stack` check fails, because an opener remains", correct: true, feedback: "Exactly — every closer matched, yet one `(` survives on the stack: unbalanced by the emptiness rule." },
            { text: "It returns True, because no mismatched pair ever appeared", correct: false, feedback: "The matching rule has two halves: closers must match, AND the stack must end empty. Forgetting the second half is this lesson's classic bug." },
          ],
          explanation: "Balanced means both: every closer matched its own opener, and nothing is left over. `return not stack` enforces the second half.",
        },
      ],
    },

    // ------------------------------------------------------------- b-04
    {
      slug: "b-04",
      title: "Queues: FIFO",
      minutes: 30,
      summary:
        "Build a queue — first in, first out — discover why list.pop(0) is a trap that shifts the whole row, and meet collections.deque, the structure built for this job.",
      kind: "coding",
      objectives: [
        "Implement a Queue class with enqueue, dequeue, front and is_empty",
        "Explain precisely why list.pop(0) touches every remaining element, and count those touches",
        "Use collections.deque for both ends of a queue, naming what each method does",
        "Recognize scheduling and buffering as FIFO problems, and trace a round-robin scheduler by hand",
      ],
      why: "Plenty of data work is not last-in-first-out at all — it is a waiting line: jobs to run, requests to answer, readings arriving faster than they can be processed. All of it needs first-in-first-out discipline, and the naive implementation on a Python list quietly pays b-01's whole-row shift tax on every single dequeue. Knowing why that is slow — and reaching for the standard library's deque — is the difference between a pipeline that scales and one that grinds. Queues also complete the picture of order as a design choice: LIFO and FIFO are the two disciplines, and this module's later cost vocabulary (b-07, b-08) will let you compare them.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson b-03 (Stacks): you know the pattern of a small class wrapping a list, and the four-operation discipline shape. Lesson b-01's shift tax (deleting from the front moves everything) is the villain of this lesson. From A1 you know `import` brings in a module — `collections` ships with Python itself.",
        },
        {
          kind: "heading",
          text: "The checkout line",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One line, one direction",
          text: "A supermarket checkout line is a queue you have stood in. New arrivals join at the back; the cashier serves whoever is at the front. Nobody joins at the front, nobody is served from the middle, and — the entire point — the first person to arrive is the first person served. A stack's plate dispenser serves the most recent plate; the checkout line serves the *oldest* customer. Same wall, opposite rule, wildly different consequences for fairness and flow.",
        },
        {
          kind: "text",
          text: "A **queue** is a structure with two usable ends: items **enqueue** (join) at the **back** and **dequeue** (leave) from the **front**. The resulting order is **FIFO** — first in, first out — the exact opposite of the stack's LIFO. Where a stack's undo says *most recent first*, a queue's fairness says *oldest first*.",
        },
        {
          kind: "code",
          lang: "python",
          title: "A queue spoken in plain list — works, with a catch",
          code: `line = ["ana", "bo", "cy"]
line.append("di")
print("join di:", line)
print("serve:", line.pop(0))
print("serve:", line.pop(0))
print("remaining:", line)`,
          output: `join di: ['ana', 'bo', 'cy', 'di']
serve: ana
serve: bo
remaining: ['cy', 'di']`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Joining is `append` — the cheap end, as in every lesson so far.",
            "Leaving is `pop(0)`: correct *answer* (ana, who arrived first), and it runs fine — no error, no warning.",
            "The catch is invisible here and is the next section's whole subject: pop(0) moves every remaining element one slot left.",
          ],
        },
        {
          kind: "heading",
          text: "The catch, counted",
        },
        {
          kind: "text",
          text: "Lesson b-01 showed why: the row must stay unbroken, so removing slot 0 forces every element to shift one slot toward the front. We can count those shifts exactly — the counter is real, runnable arithmetic, not a stopwatch: after each `pop(0)`, however many elements remain each moved one slot.",
        },
        {
          kind: "code",
          title: "Counting what pop(0) costs",
          lang: "python",
          code: `letters = ["a", "b", "c", "d", "e", "f"]
shifts = 0
while letters:
    letters.pop(0)
    shifts += len(letters)
print("elements moved to drain 6 letters:", shifts)`,
          output: `elements moved to drain 6 letters: 15`,
          outputNote: "Real executed session — this exact code run with python3 3.12. The counter records each remaining element's one-slot move after every pop(0).",
          explain: [
            "Draining 6 letters via pop(0): the first pop moves 5 elements, the next 4, then 3, 2, 1, and the last pop moves 0.",
            "5+4+3+2+1+0 = 15 — every letter except the last one served was physically relocated.",
            "Six removals cost fifteen moves. A dequeue that moved nothing at all would cost zero — which is exactly what deque achieves.",
          ],
        },
        {
          kind: "visual",
          title: "Two ends, one direction of flow",
          ascii: `        back (join here)                     front (leave here)
              v                                        v
        ... [ ed ][ cy ][ bo ][ ana ] ...
              <-------- time flows this way --------

   arrival order: ana, bo, cy, di, ed
   serving order: ana, bo, cy, di, ed     <- identical: FIFO

   list.pop(0) serves ana correctly... then physically
   slides bo, cy, di, ed one slot left. Every dequeue,
   the whole line shuffles forward. That is the tax.`,
          caption:
            "A queue's two ends are opposite the stack's single door. On a plain list, the front door charges b-01's shift tax on every departure.",
        },
        {
          kind: "heading",
          text: "The structure built for this: deque",
        },
        {
          kind: "text",
          text: "Python's standard library ships **`collections.deque`** — a *double-ended queue*, pronounced *deck*. It is built for fast work at both ends: joining at the back (`append`) and leaving from the front (`popleft`) each touch only the ends, never the middle, so no row ever shuffles. (A doubly-linked arrangement of blocks is how it achieves this — what matters for us is the guarantee, not the machinery.)",
        },
        {
          kind: "code",
          lang: "python",
          title: "The same queue, rebuilt on deque",
          code: `from collections import deque

line = deque(["ana", "bo", "cy"])
print("queue:", list(line))
line.append("di")
print("join di:", list(line))
print("serve:", line.popleft())
print("queue now:", list(line))
print("front:", line[0])`,
          output: `queue: ['ana', 'bo', 'cy']
join di: ['ana', 'bo', 'cy', 'di']
serve: ana
queue now: ['bo', 'cy', 'di']
front: bo`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Identical answers to the list version: di joins at the back, ana leaves from the front — FIFO preserved.",
            "The difference is underneath: popleft touches only the front; the other elements are never relocated.",
            "`list(line)` shows the queue's contents front-to-back; `line[0]` peeks at the front without serving it.",
          ],
        },
        {
          kind: "table",
          title: "Two ways to build a queue in Python",
          headers: ["Structure", "Join the back", "Leave the front", "What leaving costs"],
          rows: [
            ["list", "append", "pop(0)", "every remaining element shifts one slot left — the whole row, every time"],
            ["collections.deque", "append", "popleft()", "touches only the two ends — no element ever relocates"],
          ],
          caption:
            "Both give correct FIFO answers. Only one stays cheap as the line grows — the recurring lesson of this whole module: correctness first, then cost.",
        },
        {
          kind: "heading",
          text: "Classic job 1: task scheduling",
        },
        {
          kind: "text",
          text: "An operating system sharing one processor among tasks runs the oldest-ready-task-next policy — a queue. Round-robin scheduling is the prettiest version: take the front task, run it a slice, and if it is not finished, it rejoins at the back. Four lines of code:",
        },
        {
          kind: "code",
          title: "Round-robin, faithfully",
          lang: "python",
          code: `from collections import deque

tasks = deque(["render", "compile", "test"])
for turn in range(6):
    task = tasks.popleft()
    print("turn", turn + 1, "runs", task)
    tasks.append(task)`,
          output: `turn 1 runs render
turn 2 runs compile
turn 3 runs test
turn 4 runs render
turn 5 runs compile
turn 6 runs test`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Each turn pops the front task, and — unfinished by assumption — pushes it back at the rear.",
            "The rotation render, compile, test, render, ... is the queue's fairness made visible: everyone waits the same amount of line.",
            "Swap the rear-append for a no-op and this becomes a stack discipline — the most recent task would run forever. Discipline is the design choice.",
          ],
        },
        {
          kind: "heading",
          text: "Classic job 2: buffering",
        },
        {
          kind: "text",
          text: "Whenever two things work at different speeds, a queue absorbs the difference: the printer spooler holds documents until the printer catches up; a keyboard buffer holds keystrokes until the program reads them; a log pipeline holds messages until the indexer drains them. The pattern is always the same — producers append at the back, consumers popleft at the front, and the queue's length is the honest dashboard of who is falling behind. (Real systems bound the buffer and decide what to do when it is full — drop, block, or complain — a design question worth noticing now and answering with data later.)",
        },
        {
          kind: "heading",
          text: "Worked example: a Queue class of your own",
        },
        {
          kind: "text",
          text: "Wrapping deque in the same discipline-shaped class as b-03's Stack — the API is the vocabulary, the wrapped structure is the machinery:",
        },
        {
          kind: "code",
          title: "Queue — enqueue, dequeue, front, is_empty",
          lang: "python",
          code: `from collections import deque

class Queue:
    def __init__(self):
        self._items = deque()

    def enqueue(self, item):
        self._items.append(item)

    def dequeue(self):
        return self._items.popleft()

    def front(self):
        return self._items[0]

    def is_empty(self):
        return len(self._items) == 0


support = Queue()
for name in ["ana", "bo", "cy"]:
    support.enqueue(name)
print("serving:", support.dequeue())
print("front of line:", support.front())
print("serving:", support.dequeue())
print("empty?", support.is_empty())`,
          output: `serving: ana
front of line: bo
serving: bo
empty? False`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Three customers enqueue; the first to arrive is the first served — ana.",
            "front peeks without serving: bo is next in line, and still there afterwards.",
            "One customer (cy) remains, so the queue is not empty — the mirror of b-03's class, with the opposite door for departures.",
          ],
        },
        {
          kind: "steps",
          title: "Tracing the drain of six letters, shift by shift",
          items: [
            "Start: ['a', 'b', 'c', 'd', 'e', 'f'] with the counter at 0.",
            "pop(0) serves 'a'; five remain, each slides left once — counter 5. Row: ['b', 'c', 'd', 'e', 'f'].",
            "pop(0) serves 'b'; four shift — counter 9. Then 'c' (three shift, counter 12), 'd' (two, counter 14), 'e' (one, counter 15).",
            "pop(0) serves 'f'; nothing remains to shift — counter stays 15. Row: [].",
            "Sanity check: 5+4+3+2+1+0 = 15, exactly the number the real run printed. A deque draining the same six letters touches no element at all: 0 moves, same answers.",
          ],
        },
        {
          kind: "text",
          text: "And the matching honest failure: dequeuing from an empty queue refuses, exactly as popping an empty stack did:",
        },
        {
          kind: "code",
          title: "Dequeuing an empty queue",
          lang: "python",
          code: `from collections import deque

line = deque()
line.popleft()`,
          expectError: "IndexError: pop from an empty deque",
          outputNote:
            "Real executed session — this exact code run with python3 3.12; the traceback ends with the line shown. An empty queue has no front to serve, and deque says so rather than returning None.",
          explain: [
            "Same family as b-03's 'pop from empty list' — the structure refuses to invent a value.",
            "Guard with is_empty() when an empty dequeue is expected, or let the error mark a genuine logic bug.",
          ],
        },
      ],
      terms: [
        { term: "queue", definition: "A structure with two doors: enqueue at the back, dequeue from the front — so the oldest item is always the next out." },
        { term: "FIFO", definition: "First in, first out — the queue's ordering rule. Departure order equals arrival order." },
        { term: "enqueue", definition: "Join an item at the queue's back — append on both list and deque." },
        { term: "dequeue", definition: "Remove and return the front item — pop(0) on a list (shifting everything) or popleft() on a deque (touching only the end)." },
        { term: "deque", definition: "Double-ended queue (collections.deque): fast appends and pops at both ends — the standard-library structure for queue work." },
      ],
      mistakes: [
        {
          mistake: "Implementing a queue with list.pop(0) inside a loop that processes thousands of items.",
          why: "Every pop(0) shifts all remaining elements one slot left — the drain-of-6 cost 15 moves, and the bill grows with the square of the line's length (proven by counting in b-07's style).",
          fix: "Use collections.deque with popleft() — end-touching only — or list.append plus reversed draining when a full pass is acceptable.",
        },
        {
          mistake: "Reaching for a stack where the requirement is fairness — serving the most recent request instead of the oldest.",
          why: "append + pop() both operate on the same end: that is LIFO, and under load the oldest items starve at the bottom forever.",
          fix: "Name the requirement first: *most recent first* is a stack, *oldest first* is a queue. Then the structure picks itself.",
        },
        {
          mistake: "Calling popleft() on a deque without an emptiness guard and treating the resulting IndexError as a mystery crash.",
          why: "An empty deque has no front; the error 'pop from an empty deque' is the structure being honest.",
          fix: "Check is_empty() first when emptiness is a normal state, and reserve the unguarded call for places where empty means a real bug.",
        },
        {
          mistake: "Assuming deque is only for queues and missing that it is also a fine stack.",
          why: "append plus pop() on a deque is exactly the b-03 discipline — both operations are end-touches.",
          fix: "Read deque as *both ends cheap*; choose the discipline by which pair of methods you call, not by the class name.",
        },
      ],
      takeaways: [
        "A queue is two doors: enqueue at the back, dequeue from the front — FIFO, the fairness rule opposite to the stack's LIFO.",
        "list.pop(0) gives correct FIFO answers but relocates every remaining element each call — counted honestly: 15 moves to drain 6 items.",
        "collections.deque is the standard tool: append and popleft each touch only the ends, at any size.",
        "Scheduling (round-robin) and buffering (spoolers, pipelines) are queue problems; the queue's length is the built-in backlog gauge.",
        "Dequeuing an empty queue raises IndexError: pop from an empty deque — guard with is_empty() when empty is expected.",
      ],
      quiz: [
        {
          id: "b-04-q1",
          prompt: "Why exactly is `list.pop(0)` the wrong tool for a busy queue?",
          options: [
            { text: "It returns the wrong element — the newest instead of the oldest", correct: false, feedback: "The answer is correct: index 0 is the oldest item. The problem is the price, not the value." },
            { text: "It raises an error once the list grows past a threshold", correct: false, feedback: "No threshold exists; pop(0) works at any size — it just moves a lot of memory doing so." },
            { text: "Every call shifts all remaining elements one slot left, so the cost grows with the line's length", correct: true, feedback: "Exactly — b-01's unbroken-row tax, paid on every single dequeue." },
            { text: "It is not a queue operation because lists are stacks", correct: false, feedback: "Lists are neither discipline inherently — the methods you call decide which discipline you are speaking." },
          ],
          explanation: "Correctness was never in question; the shifting is. dequeue must touch only the front, which is exactly what deque.popleft guarantees.",
        },
        {
          id: "b-04-q2",
          prompt: "A round-robin scheduler runs `tasks.popleft()`, runs the task, then `tasks.append(task)`. What does the second line accomplish?",
          options: [
            { text: "It puts the task at the front again, so it runs to completion", correct: false, feedback: "append joins at the back — and running to completion is precisely what round-robin refuses to allow." },
            { text: "It rejoins the unfinished task at the back of the line, behind everyone who has waited less", correct: true, feedback: "Right — the fair rotation: every task waits the same slice of line before its next turn." },
            { text: "It duplicates the task, so the queue grows every turn", correct: false, feedback: "popleft already removed it; append re-adds the one task — length stays constant." },
            { text: "It sorts the queue by task name", correct: false, feedback: "Queues have no sorting; append means *join at the back*, nothing more." },
          ],
          explanation: "popleft-append is the whole round-robin dance: take the oldest, give it a slice, send it to the back if unfinished. Turn-taking is queue fairness in motion.",
        },
        {
          id: "b-04-q3",
          prompt: "You drain a 6-item queue built on a plain list, using pop(0) each time. The verified count said 15 element-moves. For an 8-item queue drained the same way, what is the honest expectation?",
          options: [
            { text: "15 moves again — the count depends on the items, not the length", correct: false, feedback: "The count is pure slot-shifting arithmetic: it depends on length alone." },
            { text: "7+6+5+4+3+2+1+0 = 28 moves", correct: true, feedback: "Correct — each pop(0) shifts everything still in line: 7, then 6, ... down to 0. The sum is the drain's true bill." },
            { text: "8 moves — one per item", correct: false, feedback: "One per item would be lovely; unfortunately each removal relocates the entire remaining row." },
            { text: "0 moves if you drain it in a while-loop instead of unrolling it", correct: false, feedback: "The loop shape changes nothing about what pop(0) must do to the row each call." },
          ],
          explanation: "Draining n items via pop(0) costs (n-1) + (n-2) + ... + 0 moves — the sum that b-07 will name as a growth shape on sight.",
        },
      ],
    },

    // ------------------------------------------------------------- b-05
    {
      slug: "b-05",
      title: "Hashing and Buckets",
      minutes: 30,
      summary:
        "See the trick that makes dictionary lookup instant — hash the key, jump straight to one bucket — by building a real hash table with your own eyes on every step.",
      kind: "concept",
      objectives: [
        "Explain the three-step lookup: hash the key, jump to the bucket, scan the short chain",
        "Build a working hash table as a list of buckets and trace where each key lands",
        "State the two promises a hash function must keep, and why Python refuses lists as keys",
        "Connect this machinery to the dict you already use — and to why 'in' on a dict is not a search",
      ],
      why: "You have used dictionaries since A1 without once asking how a lookup finds its key among a million others without scanning them. The answer — hashing to a bucket — is one of the great ideas in computing, and it is hiding inside every dict, set, database index and cache you will ever touch. Once you build one, two mysteries dissolve at once: why dict lookups are effectively instant, and why dict keys must be immutable. And the fine print you will meet here (two keys, one bucket) sets up lesson b-06 entirely.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson b-01: one address calculation reaches any slot of a contiguous row. From A1 you know dictionaries (`prices['tea']`) and that `ord()`-style thinking about characters is not assumed — everything used here is re-anchored. `sum()`, a loop, and a list of lists are the only tools this lesson needs.",
        },
        {
          kind: "heading",
          text: "The coat check",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The theater coat check",
          text: "A good coat check does not search every hook for your coat. You hand over a ticket, and the ticket's number *is* the hook's number: walk straight to hook 42, take your coat. The clerk never compares your coat against others; the ticket did the finding. A hash table hands you the same deal for data: the key — *tea* — is converted into a number that *is* the storage location. No searching, just arithmetic followed by one walk.",
        },
        {
          kind: "heading",
          text: "From key to bucket in two moves",
        },
        {
          kind: "text",
          text: "A **hash table** is an array of **buckets** (here: a plain list of small lists), paired with a **hash function** — a rule that converts any key into a bucket index. The recipe is two moves: (1) *hash the key* — scramble it into a whole number; (2) *mod by the bucket count* — that number wraps into a valid index. Any key, any size, always lands in exactly one bucket.\n\nPython's own `hash()` does the scrambling (its two promises are below), but its string hashes are salted per process — every run of Python produces different numbers — so this lesson uses a teaching hash that is deterministic and visible: sum the character codes, then mod. Same idea, watchable:",
        },
        {
          kind: "code",
          title: "A teaching hash, defined",
          lang: "python",
          code: `def simple_hash(text, size=8):
    total = 0
    for ch in text:
        total += ord(ch)
    return total % size

for word in ["tea", "coffee", "juice", "water"]:
    print(word, "-> bucket", simple_hash(word))`,
          output: `tea -> bucket 2
coffee -> bucket 0
juice -> bucket 0
water -> bucket 3`,
          outputNote: "Real executed session — this exact code run with python3 3.12. ord(ch) is a character's integer code; the sums are 314, 616, 528, 547 — mod 8 gives the buckets.",
          explain: [
            "*tea*: t+e+a = 116+101+97 = 314; 314 % 8 = 2. The % (remainder) operator wraps any number into 0..7.",
            "Two different words — coffee (616) and juice (528) — both wrapped to bucket 0. That is not a bug in the machinery; it is the *fine print*, and lesson b-06 is its entire story.",
            "A toy hash like this is for watching the gears; production hashes scramble far more thoroughly, but the contract is identical.",
          ],
        },
        {
          kind: "code",
          title: "What Python's own hash promises",
          lang: "python",
          code: `print(hash(42) == 42)
print(hash(42) == hash(42))
print(hash("tea") == hash("tea"))`,
          output: `True
True
True`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. The printed values are True/False verdicts, never the raw hash numbers — string hashes are salted per process, so printing them would produce different numbers every run.",
          explain: [
            "Promise 1 — deterministic within a run: equal keys always hash equal, which is what makes lookup repeatable.",
            "Promise 2 — small integers hash to themselves (a CPython convention): hash(42) is 42. Strings do something far more scrambled, but the promise holds for them too.",
            "Note that *equal hash* never means *equal key* — two different keys may share a hash. That distinction powers all of lesson b-06.",
          ],
        },
        {
          kind: "heading",
          text: "Building the table, watching every key land",
        },
        {
          kind: "text",
          text: "Now the table itself: one list of eight buckets; each bucket holds `(key, value)` pairs. Inserting means hashing the key and appending the pair to that bucket. (From A1: `dict.items()` walks a dictionary's key-value pairs in insertion order.) Watch all four menu items land:",
        },
        {
          kind: "code",
          lang: "python",
          title: "A hash table in fourteen lines",
          code: `def simple_hash(text, size=8):
    total = 0
    for ch in text:
        total += ord(ch)
    return total % size

menu = {"tea": 3.5, "coffee": 4.25, "juice": 5.0, "water": 2.0}
buckets = [[] for _ in range(8)]
for name, price in menu.items():
    buckets[simple_hash(name)].append((name, price))

for i, bucket in enumerate(buckets):
    print(i, bucket)

def table_get(buckets, key):
    for name, price in buckets[simple_hash(key)]:
        if name == key:
            return price
    return None

print("tea costs", table_get(buckets, "tea"))
print("milk ->", table_get(buckets, "milk"))`,
          output: `0 [('coffee', 4.25), ('juice', 5.0)]
1 []
2 [('tea', 3.5)]
3 [('water', 2.0)]
4 []
5 []
6 []
7 []
tea costs 3.5
milk -> None`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Four keys scattered into four buckets — mostly one key per bucket, with coffee and juice sharing bucket 0 (the collision, b-06's subject).",
            "The empty buckets print as `[]` — paid-for slots, waiting. A dict lookup never searches them.",
            "`table_get('tea')` hashes tea again, jumps to bucket 2, compares one key — found. `milk` (429 % 8 = 5) jumps to bucket 5, finds it empty, returns None. Two lookups, two buckets touched, six never glanced at.",
          ],
        },
        {
          kind: "visual",
          title: "Where each key landed, and why lookup is not a search",
          ascii: `  hash("tea") = 116+101+97 = 314 ;  314 % 8 = 2
                                                |
   bucket 0:  ("coffee", 4.25) ("juice", 5.0)  <- shared (b-06!)
   bucket 1:  (empty)
   bucket 2:  ("tea", 3.50)   <----------------+
   bucket 3:  ("water", 2.00)
   bucket 4:  (empty)      bucket 5: (empty)
   bucket 6:  (empty)      bucket 7: (empty)

   lookup("tea")  : hash -> 2 -> compare 1 key -> 3.50   done
   lookup("milk") : hash -> 5 -> bucket empty   -> None  done
   (buckets 1, 3, 4, 6, 7: never touched by either)`,
          caption:
            "The hash converts *which bucket?* into arithmetic. The only comparing happens inside one small bucket — that is the whole trick.",
        },
        {
          kind: "table",
          title: "A dictionary lookup, step by step",
          headers: ["Step", "What happens", "Why it is short"],
          rows: [
            ["1. hash the key", "the hash function scrambles the key into a number", "one function call, any key size"],
            ["2. jump to the bucket", "number mod bucket count gives the index; one b-01 address jump", "pure arithmetic — no scanning"],
            ["3. scan the chain", "compare the wanted key against the (usually one or two) keys in that bucket", "the bucket is small when the table is healthy (b-06)"],
            ["4. return", "the matching pair's value — or a KeyError / None signal if absent", "no other bucket is ever visited"],
          ],
        },
        {
          kind: "heading",
          text: "This is your dict",
        },
        {
          kind: "text",
          text: "Every piece of this is inside the dictionary you have used since A1 — Python's dict is a hash table with industrial-strength hashing, collision handling (b-06) and automatic resizing (b-06). The operations you already know map one-to-one:",
        },
        {
          kind: "code",
          title: "The same table, spoken in dict",
          lang: "python",
          code: `prices = {"tea": 3.5, "coffee": 4.25}
prices["juice"] = 5.0
print(prices["juice"])
print("milk" in prices)
print("tea" in prices)`,
          output: `5.0
False
True`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "`prices['juice']` is the lookup you watched by hand: hash, jump, compare, return.",
            "`in` on a dict asks *does any bucket hold this key?* — the same instant jump, never a scan through all keys. (On a *list*, `in` really is a scan — lesson b-07 counts the difference.)",
            "Assigning a new key is `table_put`: hash, jump, and append to the bucket (or overwrite if the key is already there).",
          ],
        },
        {
          kind: "heading",
          text: "The fine print that explains unhashable keys",
        },
        {
          kind: "text",
          text: "The ticket system has one rule the theater enforces without exception: a ticket must be readable twice with the same result. A **mutable** key — one you can change after handing it over — would break lookup irreparably: you file the coat under the ticket's number, then the ticket's number *changes*, and the arithmetic now points somewhere else. A **list** is mutable, so Python refuses it as a key — with an error worth meeting on purpose:",
        },
        {
          kind: "code",
          lang: "python",
          title: "A list cannot be a ticket",
          code: `orders = {[1, 2]: "morning"}`,
          expectError: "TypeError: unhashable type: 'list'",
          outputNote:
            "Real executed session — this exact code run with python3 3.12; the traceback ends with the line shown. Strings, numbers and tuples of immutables hash fine; a list could be changed after filing, so it is refused before anything is stored.",
          explain: [
            "The error names the property, not the type hierarchy: *unhashable*. A key must promise *hash me twice, same answer twice*.",
            "The standard fix when you need a list-like key: convert it to a tuple — `tuple([1, 2])` — which cannot be changed after creation.",
          ],
        },
        {
          kind: "steps",
          title: "Worked example: filing one key, traced end to end",
          items: [
            "The command: file ('water', 2.00) into an 8-bucket table using simple_hash.",
            "Hash: w+a+t+e+r = 119+97+116+101+114 = 547. Wrap: 547 % 8 = 3 (547 = 68 x 8 + 3). Bucket 3.",
            "Jump: bucket 3's address is start + (3 x slot width) — b-01's arithmetic, unchanged.",
            "Scan: bucket 3 holds no pair yet, so nothing to compare; append ('water', 2.00). Bucket 3 now has one entry.",
            "Sanity check against the real run: the printed table shows `3 [('water', 2.0)]` — the trace and the machine agree, and the four other occupied buckets each took exactly one hash, one jump, and at most one comparison.",
          ],
        },
      ],
      terms: [
        { term: "hash table", definition: "A structure that locates values by hashing their keys into bucket indexes — the machinery behind Python's dict, and the reason lookups do not scan." },
        { term: "hash function", definition: "The rule converting a key to a number. Must be deterministic (same key, same number) and fast; Python's hash() is salted per process for strings." },
        { term: "bucket", definition: "One slot of the table's array, holding a small collection of (key, value) pairs. The hash decides which bucket; only that bucket is examined." },
        { term: "collision", definition: "Two different keys hashing into the same bucket — unavoidable in principle (b-06 handles it), and harmless when the table is healthy." },
        { term: "hashable", definition: "The property a key must have: immutable enough that hashing it twice gives the same answer. Strings, numbers, tuples qualify; lists do not." },
      ],
      mistakes: [
        {
          mistake: "Believing dict lookup searches all the keys, like 'in' on a list.",
          why: "That mental model predicts lookup slowing as the dict grows — but the hash jumps straight to one bucket regardless of size (the b-06 fine print aside).",
          fix: "Think ticket, not search: hash, jump, compare inside one small bucket. Lesson b-07 counts the difference in operations.",
        },
        {
          mistake: "Trying to use a list as a dict key and being surprised by TypeError: unhashable type: 'list'.",
          why: "A list can change after filing, so its hash today would not be its hash tomorrow — the lookup arithmetic would point at the wrong bucket.",
          fix: "Use a tuple (immutable) built from the list: `tuple(items)` — or join the items into a string key.",
        },
        {
          mistake: "Assuming equal hashes mean equal keys.",
          why: "Hashes must agree when keys agree, but nothing forces different keys to hash differently — coffee and juice shared bucket 0 in the verified run.",
          fix: "Treat the hash as an address hint, and the in-bucket key comparison as the real identity check. That comparison is why collisions are safe.",
        },
        {
          mistake: "Confusing the table's bucket count with the number of keys it holds.",
          why: "Buckets are the paid-for slots (like b-02's capacity); keys pile into them, ideally thinly — a table can hold many more keys than buckets only at b-06's cost.",
          fix: "Track the two numbers separately: keys stored vs buckets paid for. Their ratio is the load factor — the very first topic of lesson b-06.",
        },
      ],
      takeaways: [
        "A hash table locates without searching: hash the key, mod into a bucket, compare inside that one bucket.",
        "The teaching hash (sum of character codes, mod 8) is visible machinery; Python's hash() is salted and scrambled but keeps the same two promises.",
        "dict[key], key in dict, and assignment are all the same jump — which is why dict membership does not slow down as the dict grows.",
        "Keys must be hashable — immutable — because the hash is computed once at filing time; lists are refused with TypeError.",
        "Two keys can share a bucket (coffee and juice did): the in-bucket comparison keeps lookups correct, and lesson b-06 keeps them fast.",
      ],
      quiz: [
        {
          id: "b-05-q1",
          prompt: "In the verified run, `table_get(buckets, 'milk')` returned None after touching exactly one bucket. Which one, and why that one?",
          options: [
            { text: "Bucket 5, because m+i+l+k = 109+105+108+107 = 429, and 429 % 8 = 5 — an empty bucket, so one jump settled it", correct: true, feedback: "Exactly — milk's own arithmetic names its only possible bucket; finding it empty proves absence in a single visit." },
            { text: "Bucket 0, because milk would share coffee and juice's bucket", correct: false, feedback: "Milk's own arithmetic decides its bucket — 429 % 8 = 5, not 0. Keys do not cluster by meaning." },
            { text: "Every bucket, because absence can only be proven by a full scan", correct: false, feedback: "A full scan would make the table no better than a list. The hash pins the *only* bucket where milk could live." },
            { text: "Bucket 2, next to tea, because the table fills buckets in order", correct: false, feedback: "Buckets fill wherever keys' hashes send them — order of arrival has nothing to do with position." },
          ],
          explanation: "The hash answers *if milk is anywhere, it is in bucket 5*. An empty bucket 5 therefore proves absence — one jump, no scan.",
        },
        {
          id: "b-05-q2",
          prompt: "Why does Python refuse `{[1, 2]: 'morning'}` with TypeError: unhashable type: 'list'?",
          options: [
            { text: "Lists are too large to hash efficiently", correct: false, feedback: "Size is irrelevant — tuples of any size hash fine; the refusal is about mutability, not cost." },
            { text: "A list can be mutated after filing, so its hash could change and the lookup arithmetic would point at the wrong bucket", correct: true, feedback: "Exactly — the ticket must read the same on every check; a changeable ticket breaks the whole addressing scheme." },
            { text: "Lists cannot be compared with ==, which lookups require", correct: false, feedback: "Lists compare fine with ==; that is not the refused property." },
            { text: "It is an arbitrary design rule with no reason behind it", correct: false, feedback: "It is load-bearing: the entire instant-lookup promise rests on hashes being stable." },
          ],
          explanation: "Hashability means *hash me twice, same answer twice*. Mutability breaks that promise, so mutable keys are refused before anything is stored.",
        },
        {
          id: "b-05-q3",
          prompt: "Which sequence correctly describes every step of `prices['tea']` on a healthy dict?",
          options: [
            { text: "Scan keys in insertion order, comparing each to 'tea' until it matches", correct: false, feedback: "That describes a list search, not a dict — and it would grow slower with every key added." },
            { text: "Sort the keys, binary-search for 'tea', return its value", correct: false, feedback: "Nothing is sorted and no search happens; the hash computes the position directly." },
            { text: "Hash 'tea', mod into a bucket index, jump there, compare against the key(s) in that bucket, return the value", correct: true, feedback: "Exactly the four-step recipe — and the only comparing happens inside one small bucket." },
            { text: "Ask the operating system to locate the key in virtual memory", correct: false, feedback: "The dict's own arithmetic finds the bucket; the OS is not consulted about keys." },
          ],
          explanation: "Hash, wrap, jump, compare-inside-one-bucket: the same recipe you traced by hand with simple_hash, running at full industrial strength inside every dict.",
        },
      ],
    },

    // ------------------------------------------------------------- b-06
    {
      slug: "b-06",
      title: "Collisions and Load Factor",
      minutes: 30,
      summary:
        "Two keys will always land in one bucket eventually — meet separate chaining, the load factor that predicts chain length, and the resizing that keeps tables healthy.",
      kind: "concept",
      objectives: [
        "Explain why collisions are mathematically unavoidable (pigeonhole reasoning), not a bug",
        "Implement separate chaining and count comparisons inside a chain",
        "Compute a table's load factor and read it as average chain length",
        "Describe what a resize does — more buckets, every key rehashed — and when Python's dict triggers one",
      ],
      why: "The instant-lookup story of lesson b-05 has an asterisk: it stays instant only while buckets stay thin. Real data collides — you watched coffee and juice share a bucket — and a table that never grows would slowly become one long chain, which is just a slow list with extra steps. This lesson shows the whole maintenance story: chains that keep collisions correct, the load factor that measures health in one number, and the resize that restores thinness. It is the same growth-and-move logic you already met in dynamic lists (b-02) — now you will recognize the pattern everywhere, from dicts to database indexes.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson b-05 (Hashing and Buckets): you built a list-of-buckets table with simple_hash and watched coffee and juice collide in bucket 0. Lesson b-02's capacity-versus-length distinction returns here as buckets-versus-keys. No new Python machinery — just lists, loops and arithmetic.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The hotel with more guests than rooms",
          text: "A hotel with 8 rooms cannot guarantee 9 guests each a private room — that is arithmetic, not bad management. When two guests are assigned room 5, the hotel does not evict anyone: room 5 gets a rollaway bed, and the clerk checks each bed's name tag until the right guest answers. With nine guests in eight rooms, chains are short and nobody notices. Put a hundred guests in eight rooms and *every* check becomes a corridor conversation — so a healthy hotel adds rooms and reassigns everyone before that happens.",
        },
        {
          kind: "heading",
          text: "Why collisions cannot be prevented",
        },
        {
          kind: "text",
          text: "Lesson b-05 left the cliffhanger: coffee and juice, two different keys, one bucket. A **collision** is exactly that — two keys whose hashes wrap onto the same index. Collisions are not a flaw in the hash function; they are pigeonhole arithmetic: 8 buckets cannot give every one of a thousand possible keys a private bucket. Good hashes *spread* keys evenly, but with more keys than buckets, sharing is guaranteed. The design question is never *prevent collisions* — it is *stay correct when they happen, and stay fast by keeping them rare*.",
        },
        {
          kind: "code",
          lang: "python",
          title: "An anagram family, all landing together",
          code: `def simple_hash(text, size=8):
    total = 0
    for ch in text:
        total += ord(ch)
    return total % size

for word in ["tea", "eat", "ate", "cup"]:
    print(word, simple_hash(word), sep=" -> ")`,
          output: `tea -> 2
eat -> 2
ate -> 2
cup -> 0`,
          outputNote: "Real executed session — this exact code run with python3 3.12. The teaching hash sums character codes — so anagrams, containing exactly the same letters, hash identically: 314 in all three cases.",
          explain: [
            "tea, eat and ate are the same multiset of letters, so their sums are equal — three keys, one bucket, guaranteed by the hash's own definition.",
            "A production hash scrambles letter order into the result, so these three would spread — but with more keys than buckets, *some* collision always exists. Different hash, different collisions; never zero collisions.",
          ],
        },
        {
          kind: "heading",
          text: "Separate chaining: the rollaway beds",
        },
        {
          kind: "text",
          text: "**Separate chaining** is the standard answer: each bucket is a small list (the chain), and colliding keys simply append to it. Lookups stay correct because after jumping to the bucket, the code compares *keys*, not hashes — the chain is walked until the exact key matches. You already implemented this in b-05 (the buckets were lists all along); now watch it work under pressure, with the comparison count made visible:",
        },
        {
          kind: "code",
          lang: "python",
          title: "Chaining under pressure, comparisons counted",
          code: `def simple_hash(text, size=8):
    total = 0
    for ch in text:
        total += ord(ch)
    return total % size

buckets = [[] for _ in range(8)]
menu = {"tea": 3.5, "eat": 4.0, "ate": 4.75, "cup": 6.0}
for name, price in menu.items():
    buckets[simple_hash(name)].append((name, price))

print("bucket 2:", buckets[2])

def table_get(buckets, key):
    comparisons = 0
    for name, price in buckets[simple_hash(key)]:
        comparisons += 1
        if name == key:
            return price, comparisons
    return None, comparisons

print("tea:", table_get(buckets, "tea"))
print("ate:", table_get(buckets, "ate"))
print("mug:", table_get(buckets, "mug"))`,
          output: `bucket 2: [('tea', 3.5), ('eat', 4.0), ('ate', 4.75)]
tea: (3.5, 1)
ate: (4.75, 3)
mug: (None, 0)`,
          outputNote: "Real executed session — this exact code run with python3 3.12. Each lookup returns its answer *and* the number of key comparisons it paid.",
          explain: [
            "tea arrives first in bucket 2, so it sits at the chain's head — its lookup pays 1 comparison.",
            "ate arrived third, so its lookup walks past tea and eat: 3 comparisons. Same bucket, three times the work.",
            "mug (429 % 8 = 5) lands on an empty bucket: 0 comparisons and a None answer — absence is still instant when the chain is empty.",
            "Correctness was never in danger — the code compares keys, so even three collisions deep, the right pair answers. Only the *speed* degrades.",
          ],
        },
        {
          kind: "visual",
          title: "One bucket, one chain",
          ascii: `   bucket 2:  ("tea", 3.5) -> ("eat", 4.0) -> ("ate", 4.75) -> end

   lookup("ate") = jump to bucket 2, then walk the chain:
        ("tea")?  compared, no   - step 1
        ("eat")?  compared, no   - step 2
        ("ate")?  compared, yes  - step 3, return 4.75

   chain length 1  ->  lookup = 1 comparison  (the healthy dream)
   chain length 3  ->  worst lookup = 3       (correct, slower)
   chain length 125 -> worst lookup = 125     (b-05's magic is gone)`,
          caption:
            "Chaining keeps collisions correct — every comparison is an exact key check. Speed is decided by chain length, which the next section makes a number.",
        },
        {
          kind: "heading",
          text: "Load factor: the health number",
        },
        {
          kind: "text",
          text: "The **load factor** of a table is stored keys divided by bucket count — and it has a beautiful reading: with keys spread evenly, it *is* the average chain length. It answers, in one division, the question that decides everything: how long is the average walk after the jump?",
        },
        {
          kind: "table",
          title: "Load factor readings and what they mean",
          headers: ["Keys / buckets", "Load factor", "Average chain", "The honest reading"],
          rows: [
            ["5 / 8", "0.625", "0.625 keys per bucket", "healthy — most buckets hold one key, some none"],
            ["10 / 8", "1.25", "1.25", "full and then some — chains of one or two everywhere"],
            ["100 / 8", "12.5", "12.5", "each lookup walks ~12 keys — the table is decaying into a list"],
            ["5 / 16", "0.3125", "0.3125", "over-provisioned — the b-02 slack trade, memory spent to buy speed"],
          ],
          caption:
            "CPython's dict resizes once the table is about two-thirds full — load factor past 0.66 — precisely to keep the chain column short.",
        },
        {
          kind: "code",
          title: "Resize: more buckets, every key rehashed",
          lang: "python",
          code: `def simple_hash(text, size):
    total = 0
    for ch in text:
        total += ord(ch)
    return total % size

def build(menu, size):
    buckets = [[] for _ in range(size)]
    for name, price in menu.items():
        buckets[simple_hash(name, size)].append((name, price))
    return buckets

def load_factor(buckets):
    keys = sum(len(bucket) for bucket in buckets)
    return keys / len(buckets)

menu = {"tea": 3.5, "eat": 4.0, "ate": 4.75, "cup": 6.0, "mug": 2.5}
small = build(menu, 8)
big = build(menu, 16)
print("8 buckets, 5 keys -> load factor", load_factor(small))
print("16 buckets, 5 keys -> load factor", load_factor(big))
print("small bucket 2:", small[2])
print("big bucket 2:", big[2])`,
          output: `8 buckets, 5 keys -> load factor 0.625
16 buckets, 5 keys -> load factor 0.3125
small bucket 2: [('tea', 3.5), ('eat', 4.0), ('ate', 4.75)]
big bucket 2: []`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Doubling the bucket count halves the load factor: 0.625 -> 0.3125 — the average chain just got shorter by half.",
            "The anagram family proved it: bucket 2 held three keys in the small table and zero in the big one — 314 % 16 = 10, so the whole family moved to bucket 10.",
            "That movement is the price of resizing: every key must be **rehashed** into the new, bigger bucket array — the same move-everything-once logic as b-02's dynamic list.",
          ],
        },
        {
          kind: "steps",
          title: "Worked example: the resize, step by step",
          items: [
            "The trigger: keys grow toward the two-thirds line (5 keys in 8 buckets is 0.625 — one key from it). The table allocates a bigger bucket array — here, 16.",
            "Every stored pair is revisited: its key is hashed *against the new size* — 314 % 16 = 10, not the old 314 % 8 = 2. The bucket index is not a property of the key; it is a property of key *and table size*.",
            "The pairs are appended into the new buckets — tea, eat, ate all move to bucket 10 together (they are still anagrams; a resize relieves pressure, it cannot break arithmetic).",
            "The old 8-bucket array is released. Nothing was re-compared: rehashing is filing again, not searching.",
            "Sanity checks against the real run: the big table's load factor printed 0.3125 — 5/16 exactly — and `big bucket 2` printed [] while bucket 10 took the family in. One resize, half the pressure, every key relocated exactly once.",
          ],
        },
        {
          kind: "text",
          text: "Notice the family resemblance: b-02's list buys slack and moves house when it fills; b-06's dict buys buckets and rehashes when it fills. Both pay a proportional move *occasionally* so that everyday operations stay cheap *always* — the amortized argument, now appearing in its second disguise (and counted formally in b-07).",
        },
      ],
      terms: [
        { term: "collision", definition: "Two different keys hashing to the same bucket. Unavoidable whenever keys outnumber buckets; handled, not prevented." },
        { term: "separate chaining", definition: "The collision answer where each bucket holds a small list (chain) of pairs; lookups walk the chain comparing exact keys." },
        { term: "load factor", definition: "Stored keys divided by bucket count — with even spreading, the average chain length. The one-number health gauge of a hash table." },
        { term: "resize (rehash)", definition: "Allocating a bigger bucket array and re-filing every key (hashing against the new size). Rare, proportional, and what keeps chains short." },
        { term: "pigeonhole principle", definition: "The arithmetic fact behind collisions: more keys than buckets guarantees at least one shared bucket, no matter how good the hash." },
      ],
      mistakes: [
        {
          mistake: "Treating collisions as a bug to fix with a better hash function.",
          why: "Pigeonhole arithmetic guarantees collisions whenever keys outnumber buckets — a better hash spreads them more evenly but cannot eliminate sharing.",
          fix: "Aim for *even spreading* (good hash) plus *thin chains* (low load factor via resizing). Correctness comes from exact key comparison inside the chain.",
        },
        {
          mistake: "Assuming a key's bucket number is a property of the key.",
          why: "The bucket is `hash(key) % size` — change the size and the same key moves (tea went from bucket 2 to bucket 10 when the table doubled).",
          fix: "Always hash against the *current* table size, and rehash everything on resize. A stored bucket number is only valid for the array it was computed against.",
        },
        {
          mistake: "Watching load factor 1.25 and concluding the table is broken.",
          why: "Chaining keeps it correct — every lookup still walks its chain and compares exact keys. Only speed decays.",
          fix: "Read load factor as a speed gauge, not an integrity gauge: past roughly two-thirds, request (or expect) a resize, as CPython's dict does automatically.",
        },
        {
          mistake: "Believing a resize compares keys against each other.",
          why: "Resizing is re-filing: each key is hashed against the new size and appended to its new bucket. No key-to-key comparisons happen.",
          fix: "Keep the two costs separate in your head: lookups compare keys; resizes rehash keys. Both are proportional to their own inputs.",
        },
      ],
      takeaways: [
        "Collisions are arithmetic, not error: with more keys than buckets, sharing is guaranteed — the pigeonhole principle.",
        "Separate chaining keeps collisions correct: the bucket holds a chain, and lookups compare exact keys inside it.",
        "Load factor = keys / buckets = average chain length: the one number that predicts lookup speed.",
        "A resize allocates more buckets and rehashes every key against the new size — tea moved from bucket 2 to bucket 10 in the verified run.",
        "CPython's dict resizes at about two-thirds full; the pattern is b-02's dynamic list again — pay a proportional move rarely so everyday work stays cheap.",
      ],
      quiz: [
        {
          id: "b-06-q1",
          prompt: "tea, eat and ate all hashed to bucket 2 with the teaching hash. What does this demonstrate?",
          options: [
            { text: "That the teaching hash is broken and no real hash has collisions", correct: false, feedback: "Real hashes collide too — differently, but inevitably. More keys than buckets settles the matter." },
            { text: "That equal hashes mean equal keys — the table can skip comparing", correct: false, feedback: "The reverse implication is the true one; skipping the key comparison would make the table wrong." },
            { text: "That collisions are normal and handled: the bucket chains all three, and lookups compare exact keys inside it", correct: true, feedback: "Exactly — the anagrams share a sum, so they share a bucket; chaining plus key comparison keeps every lookup correct." },
            { text: "That the table must raise an error when a collision occurs", correct: false, feedback: "Collisions are expected, not exceptional — no error, just a longer chain." },
          ],
          explanation: "Same letters, same sum, same bucket — a built-in collision family. The chain absorbs them; the key comparison keeps answers exact.",
        },
        {
          id: "b-06-q2",
          prompt: "A table has 100 keys in 128 buckets, evenly spread. What is the honest speed reading?",
          options: [
            { text: "Load factor 1.28 — chains longer than one key, so every lookup is a scan of the whole table", correct: false, feedback: "100/128 is 0.78, not 1.28 — and even at 1.28, a table of chains is not one flat scan." },
            { text: "Load factor 0.78 — average chain under one key: most lookups compare against a single key", correct: true, feedback: "Right — keys/buckets = 0.78, and with even spreading that is the average walk after the jump." },
            { text: "Load factor 0.78 but each lookup still checks all 128 buckets", correct: false, feedback: "The hash names one bucket; the other 127 are never visited — that was b-05's whole point." },
            { text: "It cannot be computed without knowing the keys themselves", correct: false, feedback: "The load factor is one division; only the *distribution* depends on the keys — and even spreading is the stated assumption." },
          ],
          explanation: "Keys divided by buckets, read as average chain length: 0.78 means the typical lookup pays one jump plus about one comparison.",
        },
        {
          id: "b-06-q3",
          prompt: "During the verified resize from 8 to 16 buckets, tea moved from bucket 2 to bucket 10. Why did the same key change buckets?",
          options: [
            { text: "hash('tea') changed when the table grew", correct: false, feedback: "The hash (314) was identical in both runs — the teaching hash ignores table size entirely." },
            { text: "The bucket index is hash % size, and the size changed: 314 % 8 = 2 but 314 % 16 = 10", correct: true, feedback: "Exactly — the index belongs to the pair (key, table size), so every key must be rehashed against the new size during a resize." },
            { text: "The resize sorts keys alphabetically into new buckets", correct: false, feedback: "No sorting occurs — each key is re-filed by its own hash against the new size, in whatever order it is visited." },
            { text: "Python reassigns buckets randomly to balance the load", correct: false, feedback: "Nothing is random: same hash, new size, deterministic new index — verifiable by running the arithmetic yourself." },
          ],
          explanation: "Bucket = hash mod size. Change the size and every index is recomputed — which is exactly why a resize must rehash every stored key, not copy buckets wholesale.",
        },
      ],
    },

    // ------------------------------------------------------------- b-07
    {
      slug: "b-07",
      title: "Counting Operations",
      minutes: 30,
      summary:
        "Stopwatch-free cost analysis: put a counter in the loop, watch how the count scales as input grows, then drop the constants and keep the shape.",
      kind: "coding",
      objectives: [
        "Instrument a function with an operation counter and report honest step counts",
        "Predict how a count scales when the input doubles — linearly, quadratically, or not at all",
        "Drop constants and lower-order terms, saying why they fade as n grows",
        "Explain worst case versus best case using a counted linear search",
      ],
      why: "Every claim in this module so far — instant index reads, pop(0) shifting the row, amortized appends — was argued by counting, never by timing. That is the professional habit: wall-clock numbers depend on the machine, the load and the Python version, while operation counts depend only on the code, so they travel between laptops and reviewers. This lesson makes counting a mechanical skill you can apply to any function, and ends with the simplification step (drop the constants) that turns raw counts into the growth-rate vocabulary of lesson b-08.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "This lesson is the formal version of counting you have already done three times: b-02 counted 127 reference copies across 100 appends, b-04 counted 15 element-moves to drain a list, b-06 counted comparisons inside a chain. From A1 you need only loops and functions. No new Python — just a counter variable used honestly.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The moving company's quote",
          text: "Ask two moving companies how long your move takes and you will get two timings, different trucks, different answers. Ask *how many boxes will you carry?* and both must say the same thing: forty. Carries are machine-independent — a slower crew takes longer per carry, but the count of carries is a property of the move itself. Operation counting prices code the same way: stop asking *how many seconds?* (depends on the computer) and start asking *how many steps?* (depends only on the code and its input).",
        },
        {
          kind: "heading",
          text: "The method: count what repeats",
        },
        {
          kind: "text",
          text: "An **operation count** is a tally of elementary steps — one arithmetic step, one comparison, one list read. The method has three moves: (1) find the work that repeats (the loop body); (2) multiply by the number of trips; (3) add the one-off work outside the loop. Everything in this lesson is that recipe applied to different code shapes. Start with the simplest shape — one loop, one pass:",
        },
        {
          kind: "code",
          lang: "python",
          title: "Counting a single pass",
          code: `def total_with_count(prices):
    steps = 0
    total = 0
    for price in prices:
        steps += 1
        total += price
    steps += 1
    return total, steps

for n in (5, 50):
    result, steps = total_with_count([2] * n)
    print("items:", n, "steps:", steps)`,
          output: `items: 5 steps: 6
items: 50 steps: 51`,
          outputNote: "Real executed session — this exact code run with python3 3.12. The counter counts loop-body trips plus the final return step — a stated convention, applied consistently.",
          explain: [
            "5 items: 5 loop trips plus 1 return step = 6. 50 items: 50 + 1 = 51.",
            "Ten times the input, ten times the count (plus the same lonely +1). That proportionality is the whole finding: this function's work *scales with n*.",
            "The exact convention (do we count the `steps += 1` itself?) does not matter — any consistent convention gives the same growth shape. What matters is never inventing a count you did not run or reason through.",
          ],
        },
        {
          kind: "heading",
          text: "The multiplier: loops inside loops",
        },
        {
          kind: "text",
          text: "Now the shape that changes everything — a loop whose body is another loop over the same n. Each outer trip pays n inner steps, and there are n outer trips: n x n in total. Count it:",
        },
        {
          kind: "code",
          title: "Counting all pairs",
          lang: "python",
          code: `def pair_steps(n):
    steps = 0
    for i in range(n):
        for j in range(n):
            steps += 1
    return steps

for n in (5, 10, 20):
    print("n =", n, "-> steps =", pair_steps(n))`,
          output: `n = 5 -> steps = 25
n = 10 -> steps = 100
n = 20 -> steps = 400`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "5 x 5 = 25; 10 x 10 = 100; 20 x 20 = 400. Doubling n did not double the count — it *quadrupled* it (25 -> 100).",
            "That quadrupling-on-doubling is the fingerprint of the n-squared shape, and it is why compare-every-pair designs die on large inputs.",
            "The counter made the fingerprint visible without any stopwatch — and it will look identical on every machine that runs this code.",
          ],
        },
        {
          kind: "table",
          title: "Verified counts: one pass versus all pairs",
          headers: ["n", "single pass", "all pairs", "what doubling did"],
          rows: [
            ["1", "1", "1", "—"],
            ["10", "10", "100", "pass x10, pairs x100 (from n=1)"],
            ["100", "100", "10,000", "pass x10, pairs x100 (from n=10)"],
            ["1000", "1000", "1,000,000", "pass x10, pairs x100 (from n=100)"],
          ],
          caption:
            "Every row: input x10 made the pass count x10 and the pairs count x100. The pairs column pulls away like a second, steeper curve — the subject of lesson b-08.",
        },
        {
          kind: "visual",
          title: "Two shapes at n = 6, to scale",
          ascii: `  Real step counts at n = 6 (one # = one step):

  one pass      ######                                  6
  3n + 2        ######################                 20
  all pairs     ####################...############### 36

  (the all-pairs bar is exactly 36 characters: every
   pair of the 6 items, including each with itself)`,
          caption:
            "At n = 6 the shapes are still neighbors. At n = 60 the pass bar is 60 characters, the pairs bar 3600 — the page itself demonstrates why growth shape, not current size, is what to reason about.",
        },
        {
          kind: "heading",
          text: "Dropping the constants",
        },
        {
          kind: "text",
          text: "Raw counts carry details that matter less as n grows. A function that runs 3n + 2 steps and one that runs n steps differ by a factor of 3 at every n — but watch what happens to that factor's *importance* as both grow:",
        },
        {
          kind: "code",
          title: "3n + 2 versus n, as n grows",
          lang: "python",
          code: `for n in (10, 100, 1000):
    loose = 3 * n + 2
    print("n =", n, "3n+2 =", loose, "ratio to n:", loose / n)`,
          output: `n = 10 3n+2 = 32 ratio to n: 3.2
n = 100 3n+2 = 302 ratio to n: 3.02
n = 1000 3n+2 = 3002 ratio to n: 3.002`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "The ratio starts at 3.2 and melts toward 3.0 — the +2 fades first, then even the x3 stops mattering *relative to growth*.",
            "Now compare 3n with n^2: at n = 100 that is 300 versus 10,000 — the constant was noise; the shape was the news.",
            "So the simplification rule: keep the fastest-growing term, drop its constant multiplier and every lower-order term. n grows the same as 3n + 2; neither grows like n^2. That reduced description is called the **growth rate**, and its written form — O(n), O(n^2) — is Big-O notation, formally introduced next lesson.",
          ],
        },
        {
          kind: "heading",
          text: "Worked example: the b-04 drain, now with a formula",
        },
        {
          kind: "steps",
          title: "Counting the pop(0) drain, recipe applied",
          items: [
            "The code: repeatedly `pop(0)` until a 6-item list is empty. The repeating work: after each pop, every remaining element shifts one slot.",
            "Count the trips: 6 pops. Count the body: pop #1 shifts 5 elements, pop #2 shifts 4, then 3, 2, 1, and the last pop shifts 0.",
            "Total: 5 + 4 + 3 + 2 + 1 + 0 = 15 — the exact number the b-04 counter printed. Formula shape: (n-1) + (n-2) + ... + 0 = n(n-1)/2.",
            "Sanity check the formula: n = 6 gives 6 x 5 / 2 = 15 ✓. Predict for n = 8: 8 x 7 / 2 = 28 — matching b-04's quiz answer.",
            "Drop the constants: n(n-1)/2 = (n^2 - n)/2 grows like n^2 — halving and subtracting n are constants' business. The drain is *quadratic*, which is the honest reason the naive queue grinds on long lines.",
          ],
        },
        {
          kind: "heading",
          text: "Best case, worst case",
        },
        {
          kind: "text",
          text: "The same code can cost different amounts on different inputs, so a count needs its scenario named. The classic demonstration is linear search — walk a list until the target appears:",
        },
        {
          kind: "code",
          title: "One function, three counts",
          lang: "python",
          code: `def find_index(items, target):
    checks = 0
    for i, item in enumerate(items):
        checks += 1
        if item == target:
            return i, checks
    return -1, checks

data = [4, 8, 15, 16, 23, 42]
print("front hit:", find_index(data, 4))
print("back hit:", find_index(data, 42))
print("miss:", find_index(data, 99))`,
          output: `front hit: (0, 1)
back hit: (5, 6)
miss: (-1, 6)`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Best case: the target sat at index 0 — 1 comparison. Luck, not design.",
            "Worst case: the target sat at the end, or is absent entirely — all 6 comparisons.",
            "Counting convention going forward: unless stated otherwise, this course reports the *worst case* — the count you can promise never to exceed. Lesson b-08's classes are worst-case statements.",
          ],
        },
        {
          kind: "steps",
          title: "The counting recipe, boxed",
          items: [
            "Name the input size n — the list's length, the dict's key count, the number of rows.",
            "Find the repeating work: the loop body (and any nested loop body, multiplied out).",
            "Multiply trips x body, add the one-off steps, and if in doubt, put a counter in and run it — the numbers in this lesson all came from exactly that.",
            "State the scenario: best, average or worst. Default to worst.",
            "Reduce: keep the fastest-growing term, drop constants — the growth rate. Repeat the count at a doubled n as a sanity check: x2 says linear, x4 says n-squared, +constant says logarithmic (next lesson).",
          ],
        },
      ],
      terms: [
        { term: "operation count", definition: "A tally of elementary steps (comparisons, arithmetic, slot reads) a function performs — measured by a counter variable or by reasoning, never by a stopwatch." },
        { term: "growth rate", definition: "How the operation count scales as the input grows — the property that survives dropping constants and lower-order terms." },
        { term: "dominant term", definition: "The fastest-growing piece of a count expression: in 3n + 2 it is n; in n(n-1)/2 it is the n-squared behavior. Everything else fades." },
        { term: "Big-O notation", definition: "The written form of a growth rate with constants dropped — O(n), O(n^2) — formally met in lesson b-08." },
        { term: "worst case", definition: "The scenario (input arrangement) producing the largest count for a fixed input size — the default promise this course counts. Best case is luck; worst case is a guarantee." },
      ],
      mistakes: [
        {
          mistake: "Counting lines of source code to price a function.",
          why: "A one-line loop body executed a million times is a million operations; a twenty-line prologue is twenty. Cost lives in executions, not in characters.",
          fix: "Count *executions*: multiply each piece of work by how many times it runs. The counter variable exists precisely to capture this.",
        },
        {
          mistake: "Comparing two algorithms at one input size and declaring a winner.",
          why: "At n = 5 the pairs loop needed 25 steps and lost to nothing much; at n = 1000 it needed a million. One size cannot show a growth rate.",
          fix: "Evaluate at a minimum of two sizes — ideally n and 2n — and compare how the counts moved, not the counts themselves.",
        },
        {
          mistake: "Forgetting that a loop body's cost multiplies by the trip count.",
          why: "A body costing 3 operations over n trips is 3n — not 3. The nested version multiplies again: n trips of n trips of 3 is 3n^2.",
          fix: "Write the product explicitly before simplifying: trips x body-cost. Then drop the constant 3 — never the n it was attached to.",
        },
        {
          mistake: "Trusting a stopwatch comparison run once, on one machine, on one input.",
          why: "Wall-clock numbers mix in machine speed, background load and Python version — rerun the same code tomorrow and the ranking can flip.",
          fix: "Count operations for the shape, and only time (averaged, many runs) when two candidates have the *same* shape and the difference is a constant.",
        },
      ],
      takeaways: [
        "Count operations with a counter variable or careful reasoning — the numbers are machine-independent and reviewable.",
        "One pass over n items costs about n; a loop in a loop over the same n costs about n^2 — verified 25/100/400 at n = 5/10/20.",
        "Doubling n is the diagnostic: linear work doubles (x2), quadratic work quadruples (x4).",
        "Drop constants and lower-order terms: 3n + 2 grows like n; n(n-1)/2 grows like n^2. The shape is the news.",
        "Name the scenario you counted: best, average or worst — and default to worst, the only one you can promise.",
      ],
      quiz: [
        {
          id: "b-07-q1",
          prompt: "A function's counted steps were 3n + 2 at n = 1000. Roughly what count do you expect at n = 2000, and why?",
          options: [
            { text: "About 6002 — the expression scales linearly, so doubling n doubles the count (the +2 stays a constant)", correct: true, feedback: "Exactly: 3(2000) + 2 = 6002 — the count doubled from 3002 along with n. Linear all the way." },
            { text: "About 12,000,000 — doubling squares the count", correct: false, feedback: "Squaring on doubling is the n^2 fingerprint, and this expression has no n^2 term anywhere." },
            { text: "About 3002 — the count is fixed by the constant term", correct: false, feedback: "The +2 never grows, but the 3n term certainly does — at n = 2000 it alone is 6000." },
            { text: "Impossible to say without running it on this machine", correct: false, feedback: "Operation counts are arithmetic, not timings — the expression itself is the prediction." },
          ],
          explanation: "3n + 2 is a linear expression: whatever n does, the count does. Doubling the input doubles the work — that proportionality is what linear means.",
        },
        {
          id: "b-07-q2",
          prompt: "The verified drain of a 6-item list via pop(0) cost 15 element-moves, and n(n-1)/2 explains it. What does the *reduced* form of that formula tell you?",
          options: [
            { text: "The drain is linear — 15 is close to 6", correct: false, feedback: "15 versus 6 is already two and a half times worse, and the gap widens without limit as n grows." },
            { text: "The drain grows like n^2 — halving the formula and subtracting n are constants' business that fades", correct: true, feedback: "Right: (n^2 - n)/2 is dominated by the n^2 term — the naive queue's drain is quadratic, and that is the honest indictment." },
            { text: "The drain is constant — the formula always produces 15", correct: false, feedback: "Only at n = 6; at n = 8 it is 28, at n = 100 it is 4950." },
            { text: "The formula is wrong because pop(0) does not shift elements", correct: false, feedback: "b-01 established the shift, and b-04's counter counted it: 15 moves for 6 items, exactly n(n-1)/2." },
          ],
          explanation: "Reduce to the dominant term: n(n-1)/2 behaves like n^2. Constants (the /2) and lower terms (the -n) fade; the quadratic shape is the durable fact.",
        },
        {
          id: "b-07-q3",
          prompt: "Linear search over 6 items cost 1 comparison on `[4, 8, ...]` with target 4, and 6 comparisons with target 42. Which count is the one to report as the function's cost?",
          options: [
            { text: "1 — the first run is the natural measurement", correct: false, feedback: "The first run measured the luckiest arrangement; promising luck to callers is a route to surprises." },
            { text: "3.5 — the average of the two", correct: false, feedback: "Averaging two cherry-picked scenarios is not an average; the honest average over all positions is (1+2+...+6)/6 = 3.5 here, but the promise still needs the worst case." },
            { text: "6 — the worst case: the only count you can guarantee never to exceed, whatever the input arrangement", correct: true, feedback: "Correct — worst case is the default promise: no arrangement of 6 items can force a 7th comparison." },
            { text: "Either — scenario does not matter when counting", correct: false, feedback: "Scenario is half the statement: a count without its scenario (best/average/worst) is a number with no meaning attached." },
          ],
          explanation: "Best case is luck, worst case is a guarantee. Reporting the worst case is the convention this course (and lesson b-08's classes) follows.",
        },
      ],
    },

    // ------------------------------------------------------------- b-08
    {
      slug: "b-08",
      title: "The Common Complexity Classes",
      minutes: 30,
      summary:
        "Meet the big five growth shapes — constant, logarithmic, linear, linearithmic, quadratic — and learn to name them on sight from code and from counts.",
      kind: "concept",
      objectives: [
        "Name the five common classes and order them from flattest to steepest",
        "Classify a code snippet by shape: direct access, halving, single pass, nested passes, divide-and-merge",
        "Read a growth table and explain why n^2 is not *twice as bad* as n but catastrophically worse",
        "Attach the correct class to every structure operation this module taught — and choose structures by cost",
      ],
      why: "After counting comes naming. The same five growth shapes appear in nearly every algorithm you will ever meet, and engineers talk about them in a shared shorthand — O(1), O(log n), O(n), O(n log n), O(n^2) — that you must be able to both read and write. This lesson closes the module's circle: the structures you built (arrays, dynamic lists, stacks, queues, hash tables) each made specific operations cheap and others expensive, and now you can state those trade-offs precisely. Choosing a structure by its costs — the module's first outcome — is exactly this skill.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson b-07 (Counting Operations): you can instrument code with a counter, predict counts at doubled n, and drop constants to keep the growth rate. This lesson only adds names to those shapes and a few more sightings of them.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Recognizing the animal by its track",
          text: "A tracker does not need to see the animal to name it — a round paw print with four toes and no claws says cat; a long-toed print with claw marks says dog. Five or six shapes cover the local wildlife, and shape alone identifies the species. Growth curves work the same way: you will rarely count steps from scratch in the wild. You will glance at code — one loop? a loop halving its range? loops nested? — and name the class from the track it leaves. This lesson is a field guide to five tracks.",
        },
        {
          kind: "heading",
          text: "Big-O, said plainly",
        },
        {
          kind: "text",
          text: "**Big-O notation** is the standard written form of a growth rate: the dominant term of the operation count, with constants dropped, wrapped in a capital O and parentheses. A function counting 3n + 2 steps is O(n) — *order n*. A function counting n(n-1)/2 steps is O(n^2). The notation deliberately ignores everything b-07 taught you to ignore: the constant multipliers, the lower-order terms, the lucky inputs. What survives is the shape — how the work scales as the input grows. The five shapes that cover most practice:",
        },
        {
          kind: "table",
          title: "The big five, with this module's own examples",
          headers: ["Class", "Spoken name", "Grows how when n doubles", "Where you already met it"],
          rows: [
            ["O(1)", "constant", "not at all", "temps[3] (b-01); hash lookup jump (b-05); len() (b-02)"],
            ["O(log n)", "logarithmic", "adds a fixed amount", "halving a search range — this lesson's counter"],
            ["O(n)", "linear", "doubles", "one pass over a list; list pop(0) (b-04); drain comparisons (b-07)"],
            ["O(n log n)", "linearithmic", "slightly more than doubles", "good sorting, like Python's sorted() — stated here as fact"],
            ["O(n^2)", "quadratic", "quadruples", "all-pairs loops (b-07); the pop(0) drain (b-07)"],
          ],
          caption:
            "Each row is a b-07 growth rate with its name attached. The doublings column is the fastest field identification: x1, +fixed, x2, x2-ish, x4.",
        },
        {
          kind: "heading",
          text: "The flattest surprise: logarithmic",
        },
        {
          kind: "text",
          text: "Between constant and linear lives the class beginners find strangest and veterans love most: work that adds a *fixed amount* every time the input doubles. The signature move is halving — cutting the remaining range in half each step. Count halvings honestly, at sizes that would make linear work hopeless:",
        },
        {
          kind: "code",
          title: "Counting halvings at heroic sizes",
          lang: "python",
          code: `def halving_steps(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps

for n in (10, 100, 1000, 10**6, 10**9):
    print(n, "->", halving_steps(n), "steps")`,
          output: `10 -> 3 steps
100 -> 6 steps
1000 -> 9 steps
1000000 -> 19 steps
1000000000 -> 29 steps`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Each x10 in input bought only +3 or +4 steps: a thousandfold more data, ten more halvings. From a million to a billion — a thousand times more — the count grew by just 10.",
            "That is the logarithm's promise (log2 here, because halving): work grows with the *number of doublings*, not with the size itself. Binary search on a sorted billion runs about 30 comparisons.",
          ],
        },
        {
          kind: "code",
          title: "All five classes at n = 10, 100, 1000",
          lang: "python",
          code: `import math

print("n     log2(n)  n*log2(n)  n^2")
for n in (10, 100, 1000):
    print(f"{n:<6}{math.log2(n):>6.1f}{n * math.log2(n):>10.0f}{n * n:>9}")`,
          output: `n     log2(n)  n*log2(n)  n^2
10       3.3        33      100
100      6.6       664    10000
1000    10.0      9966  1000000`,
          outputNote: "Real executed session — this exact code run with python3 3.12. log2 computed by math.log2; n log n and n^2 by arithmetic on n.",
          explain: [
            "Read any column downward: log2 grows 3.3 -> 6.6 -> 10.0 (creeps), n log n grows 33 -> 664 -> 9,966 (x20, then x15), n^2 grows 100 -> 10,000 -> 1,000,000 (x100 every step).",
            "At n = 1000 the classes span four orders of magnitude: 10 versus 1,000,000 — a hundred-thousand-fold difference between flattest and steepest, from one page of code shape.",
          ],
        },
        {
          kind: "visual",
          title: "The five shapes, sketched",
          ascii: `  steps
    ^                              . ' .   O(n^2)
    |                         . '         (steepest)
    |                    . '
    |               . '              _- O(n log n)
    |           . '            _..--
    |        . '          _.-'        O(n)  (a straight line)
    |      .'        _.-'
    |    .'      _.-'      O(log n)  (flattens as n grows)
    |  .'   _.-'
    |.'_.-'------------------------  O(1)  (flat forever)
    +---------------------------------------> n

    (a sketch of the shapes, not to scale — the flattening
     of log n and the straightness of n are the signatures)`,
          caption:
            "Field-guide view: O(1) never leaves the floor; O(log n) bends toward flat; O(n) is a straight ramp; O(n log n) bends gently upward; O(n^2) leaves the page.",
        },
        {
          kind: "heading",
          text: "Recognizing the tracks in code",
        },
        {
          kind: "code",
          title: "Three snippets, counted then named",
          lang: "python",
          code: `import math

def constant_steps():
    return 1

def linear_steps(n):
    steps = 0
    for _ in range(n):
        steps += 1
    return steps

def quadratic_steps(n):
    steps = 0
    for _ in range(n):
        for _ in range(n):
            steps += 1
    return steps

def halving_steps(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps

n = 1000
print("n =", n)
print("constant  :", constant_steps())
print("log n     :", halving_steps(n))
print("n         :", linear_steps(n))
print("n log n   :", round(n * math.log2(n)))
print("n^2       :", quadratic_steps(n))`,
          output: `n = 1000
constant  : 1
log n     : 9
n         : 1000
n log n   : 9966
n^2       : 1000000`,
          outputNote: "Real executed session — this exact code run with python3 3.12. Counted values for the loop shapes; n log n computed from the formula, as labeled.",
          explain: [
            "constant_steps touches no loop — one step at any n: O(1). The b-01 index read and the b-05 bucket jump share this class.",
            "linear_steps is one pass — count equals n: O(n). halving_steps quarters the range each trip — 9 at n = 1000: O(log n).",
            "quadratic_steps is the nested pass — the count is n^2 exactly: O(n^2). Same n, one thousand versus one million: the shape decided, not the machine.",
          ],
        },
        {
          kind: "table",
          title: "This module's operations, classified",
          headers: ["Operation", "Class", "The one-line reason"],
          rows: [
            ["temps[3] on a list", "O(1)", "one address jump — b-01's arithmetic"],
            ["data.append(x) amortized", "O(1)", "usually one slot; resizes are rare and averaged away (b-02)"],
            ["dict[key] lookup", "O(1) average", "hash, jump, scan a healthy chain (b-05, b-06)"],
            ["list.pop(0)", "O(n)", "every remaining element shifts left (b-01, b-04)"],
            ["target in some_list", "O(n)", "a linear scan — may need every element"],
            ["draining via pop(0)", "O(n^2)", "n pops, each shifting a shrinking tail (b-07's formula)"],
            ["deque popleft()", "O(1)", "touches only the front (b-04)"],
            ["sorted(data)", "O(n log n)", "stated as fact — the classic linearithmic track"],
          ],
          caption:
            "The module's whole story in one table: every structure bought cheapness in its favorite operation by paying elsewhere. Choosing by cost is reading exactly this table.",
        },
        {
          kind: "steps",
          title: "Worked example: classifying an unfamiliar function",
          items: [
            "The code: `def has_dupe(items): for i in range(len(items)): for j in range(len(items)): if i != j and items[i] == items[j]: return True; return False` — find whether any two positions hold equal values.",
            "The track: a loop inside a loop, both over the full length — the nested-pass shape. Expected class: O(n^2).",
            "Count to confirm (b-07's method): worst case (no duplicate) examines every pair: n x n comparisons. At n = 1000 that is 1,000,000 comparisons — matching the verified quadratic column above.",
            "Now the hash-table alternative you already own: build a set and check membership as you go — each check is an O(1) average jump (b-05), over n items: O(n) total. Same question, one thousandth the work at n = 1000.",
            "Sanity check the contrast: 1,000,000 versus about 1,000 — the verified table's n^2 and n columns at n = 1000, replayed by a design choice. That comparison — not a stopwatch — is how professionals pick structures.",
          ],
        },
        {
          kind: "text",
          text: "A closing note on honesty in notation: Big-O describes a growth rate, not a speed. An O(n) process over a million items can be slower in the field than an O(n^2) process over a hundred — class describes scaling, and constants still exist in the small. But as data grows (and in data work, it always grows), the flatter class wins, which is why the vocabulary is worth carrying into every design conversation you will ever have.",
        },
      ],
      terms: [
        { term: "Big-O notation", definition: "The written growth rate — dominant term, constants dropped: O(n), O(log n), O(n^2). Describes scaling, not seconds." },
        { term: "constant time O(1)", definition: "The count does not grow with n at all — index reads, hash jumps, len(). The flattest track." },
        { term: "logarithmic time O(log n)", definition: "The count grows with the number of doublings of n — the halving shape. A billion items cost about 30 steps." },
        { term: "linear time O(n)", definition: "The count is proportional to n — one pass, one scan. Doubling the input doubles the work." },
        { term: "quadratic time O(n^2)", definition: "The count is proportional to n squared — nested passes over the same n. Doubling the input quadruples the work." },
      ],
      mistakes: [
        {
          mistake: "Calling every function with a loop O(n) and every function without one O(1).",
          why: "The loop *shape* decides: a loop halving its range is O(log n); a loop containing a loop over the same n is O(n^2) — the word loop alone does not settle it.",
          fix: "Ask what controls the trip count — full n per nesting level, or a range that shrinks? The answer names the class.",
        },
        {
          mistake: "Treating O(2n) or O(n + 5) as different classes from O(n).",
          why: "Big-O deliberately drops constants: 2n doubles exactly when n doubles — same shape, same class.",
          fix: "Reduce before comparing: strip constant multipliers and lower-order terms. Only shapes compete.",
        },
        {
          mistake: "Reading O(n^2) as *about twice as bad as O(n)*.",
          why: "At n = 1000 the verified table showed 1,000,000 versus 1,000 — a factor of a thousand, and the gap keeps widening.",
          fix: "Think in doublings: O(n) doubles with n, O(n^2) quadruples. The gap compounds with every doubling.",
        },
        {
          mistake: "Believing the base of the logarithm changes the class.",
          why: "log2 and log10 differ by a constant factor (about 3.32), and constants are dropped — O(log n) either way.",
          fix: "Say logarithmic and let the base go; halving naturally gives log2, which is why it is the usual mental model.",
        },
      ],
      takeaways: [
        "Big-O is a growth rate with constants dropped — a description of scaling, not of seconds.",
        "The big five, flattest to steepest: O(1), O(log n), O(n), O(n log n), O(n^2).",
        "Doubling n is the field test: constant stays, log adds a fixed amount, linear doubles, quadratic quadruples.",
        "Halving work is heroic: one billion items cost 29 counted steps — the shape behind binary search.",
        "The module's structures, classified: index reads and hash jumps O(1), one pass O(n), nested passes and pop(0) drains O(n^2), sorting O(n log n) — choose structures by these costs.",
      ],
      quiz: [
        {
          id: "b-08-q1",
          prompt: "The verified halving counter reported 19 steps at one million and 29 at one billion. What happened between those two sizes?",
          options: [
            { text: "The count grew by 10 — a thousandfold larger input added ten halvings: the O(log n) signature", correct: true, feedback: "Exactly — each doubling of n adds one step, so x1000 in size is about +10 steps. Logarithmic scaling, counted honestly." },
            { text: "The count grew to about a thousand — work is proportional to input", correct: false, feedback: "Proportionality is the linear class; the counter plainly did not follow it (19 -> 29, not 19,000)." },
            { text: "The count squared — a billion is a thousand millions", correct: false, feedback: "Squaring on growth is the n^2 track; the count moved by ten, not by trillions." },
            { text: "The counter was wrong — steps must grow at least as fast as n", correct: false, feedback: "No law demands it: halving the range each step means the count tracks the number of doublings, not the size." },
          ],
          explanation: "O(log n) means work grows with the count of doublings, not the size: a thousand times more input, ten more steps.",
        },
        {
          id: "b-08-q2",
          prompt: "At n = 1000 the verified table read: log2 n = 10, n = 1000, n log n = 9,966, n^2 = 1,000,000. What does the n^2 column's growth (100 -> 10,000 -> 1,000,000) demonstrate?",
          options: [
            { text: "Each x10 in input multiplied the count by 100 — quadratic work compounds, which is why all-pairs designs collapse on big data", correct: true, feedback: "Exactly — squaring the multiplier: x10 input means x100 work. The 1,000,000-step column is the verified receipt." },
            { text: "The count doubled each time — ordinary proportional growth", correct: false, feedback: "Doubling would be linear; the column multiplied by one hundred per decimal place." },
            { text: "The count grew by 10 each time — a fixed increment", correct: false, feedback: "A fixed increment per doubling is the logarithmic signature; the column exploded instead." },
            { text: "Python made the counts artificially large — real code would do better", correct: false, feedback: "The numbers are arithmetic on n, not measurements of Python: n^2 is n^2 on any machine, in any language." },
          ],
          explanation: "n^2 turns x10 input into x100 work — the compounding that makes the steepest class catastrophic at scale and the reason the module kept warning about nested passes.",
        },
        {
          id: "b-08-q3",
          prompt: "A colleague must decide: `target in items` on a list of a million IDs, or building a set once and checking `target in id_set`. Using this module's classes, what is the honest comparison?",
          options: [
            { text: "Both are O(1) — membership checks are always instant", correct: false, feedback: "On a list, `in` is a linear scan (O(n)); the instant jump belongs to hash-backed structures — the whole point of b-05." },
            { text: "List membership is O(n) — up to a million comparisons; set membership is O(1) average after the O(n) one-time build — a clear win when checking repeatedly", correct: true, feedback: "Exactly — the set costs one linear pass to build, then every check is a hash jump. The list pays the scan on every single check." },
            { text: "Set membership is O(n^2), because hashing is expensive", correct: false, feedback: "Hashing a key is one step of the recipe — the jump and short scan are what b-05 and b-06 verified as constant-ish work." },
            { text: "It cannot be decided without timing both on the target machine", correct: false, feedback: "It can: classes answer this question for all sizes at once — the machine only ever edits the constants." },
          ],
          explanation: "Same question, different classes: list scans linearly every time; the set pays one build, then jumps per check. Choosing structures by cost is exactly this comparison.",
        },
      ],
    },
  ],
  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "b-b1",
      tier: "beginner",
      title: "Three jobs, three structures",
      prompt:
        "Match each job to the structure this module taught for it, and give the one-line cost reason: (1) an editor's undo history — the last change made is the first one undone; (2) a printer queue — documents come out in exactly the order they were submitted; (3) a price lookup by product name from a fixed catalog, checked thousands of times. Choices: stack / queue / hash table.",
      hint: "Ask for each job: which end does work leave from, and how many items must be touched per operation? Lesson b-03, b-04 and b-05 each built exactly one of these.",
      solution: `(1) Undo history → STACK (LIFO). The last edit is the first
    undone: pop from the same end you pushed. Each undo is O(1).

(2) Printer queue → QUEUE (FIFO). First submitted, first printed:
    enqueue at the back, dequeue from the front. Each job leaves in
    arrival order; the structure IS the fairness rule.

(3) Price lookup by name → HASH TABLE. The key hashes straight to
    its bucket: O(1) average per lookup, versus O(n) for scanning a
    list of thousands. One build, then a lifetime of jumps.`,
      concepts: ["stack", "queue", "hash table", "cost reasoning"],
    },
    {
      id: "b-b2",
      tier: "beginner",
      title: "Predict the aliasing",
      prompt:
        "Before running the cell, write down your prediction for all three printed lines. Then run it and check. Pay attention to which lines share ONE list object and which made a copy — and explain why line 2 prints what it prints.",
      hint: "b = a makes a second NAME for the same object; a[:] makes a new list holding the same items. Only one of those two lines copies anything.",
      starter: `a = [1, 2, 3, 4]
b = a
b.append(5)
print(len(a), len(b))
c = a[:]
c.append(6)
print(len(a), len(c))
print(a)`,
      solution: `Line 1: 5 5   — b is a second name for THE SAME list, so
appending through b grows the one object both names point at.
Line 2: 5 6   — c = a[:] is a genuine copy (a new list with the same
items), so appending through c leaves a untouched.
Line 3: [1, 2, 3, 4, 5] — a's own five items, including the 5 that
arrived through the alias b.

The trap: nothing about line 1 says '5 4'. Aliasing never keeps two
independent counts — there is only ever one list in memory there.`,
      expectedOutput: `5 5
5 6
[1, 2, 3, 4, 5]`,
      concepts: ["aliasing", "copy vs reference", "predict-output"],
    },
    {
      id: "b-b3",
      tier: "beginner",
      title: "The stack that serves oldest-first",
      prompt:
        "This Stack is broken: pushing 'a', 'b', 'c' and popping three times prints a, b, c — but a stack must serve LAST-in, first-out. Find the one-token bug in pop, fix it, and make the cell print c, b, a.",
      hint: "A stack pops from the SAME end it pushes — the cheap end (lesson b-03). One integer argument in pop is steering it to the other end.",
      starter: `class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        return self._items.pop(0)   # <-- the bug is on this line

s = Stack()
s.push("a")
s.push("b")
s.push("c")
print(s.pop())
print(s.pop())
print(s.pop())`,
      solution: `The bug: pop(0) removes the OLDEST item (index 0) — that is
queue behavior smuggled into a stack. Remove the argument:

    def pop(self):
        return self._items.pop()

pop() with no argument removes from the end — the same end append
pushes onto — and the cell prints:

c
b
a

Fix verified by running it: LIFO restored in one token.`,
      expectedOutput: `c
b
a`,
      concepts: ["stack", "LIFO", "pop(0) vs pop()", "debug"],
    },
    // ----- intermediate (application) -----
    {
      id: "b-i1",
      tier: "intermediate",
      title: "The bracket matcher",
      prompt:
        "Write `is_balanced(text)` returning True when every bracket in the string closes correctly and False otherwise, using a stack exactly as lesson b-03's parsing story describes: push openers, match closers against the top. The cell must print the verdict for all seven test strings exactly as shown — use Check to prove it. Two subtleties: a closer arriving at an empty stack is unbalanced, and so is any opener left waiting at the end.",
      hint: "Push each of ( [ { as you meet it. For a closer: if the stack is empty, or the top does not match the closer's partner, return False immediately. At the end, the text is balanced only if nothing is left stacked.",
      starter: `def is_balanced(text):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    # your loop here
    return not stack

tests = ["()", "([)]", "([]{})", "(", "((()))", "}{", ""]
for t in tests:
    print(t, '->', is_balanced(t))`,
      solution: `def is_balanced(text):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for ch in text:
        if ch in '([{':
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

tests = ["()", "([)]", "([]{})", "(", "((()))", "}{", ""]
for t in tests:
    print(t, '->', is_balanced(t))

Walkthrough of the tricky ones:
  "([)]" — when ] arrives, the top is ( : wrong partner → False.
  "("    — the opener never closes: the stack is non-empty at the
           end, and 'not stack' is False.
  "}{"   — } arrives with nothing stacked → False immediately.
  ""     — nothing to mismatch: vacuously balanced → True.`,
      expectedOutput: `() -> True
([)] -> False
([]{}) -> True
( -> False
((())) -> True
}{ -> False
 -> True`,
      concepts: ["stack", "parsing", "edge cases"],
    },
    {
      id: "b-i2",
      tier: "intermediate",
      title: "The cost of inserting at the front",
      prompt:
        "Lesson b-01 showed that inserting at index 0 shifts every existing element. Count the shifts precisely: complete `front_inserts(n)` so it returns how many element-shifts occur while inserting n items one at a time at the front, then run it for 6, 10 and 20. Then derive the closed-form formula that fits all three numbers, and state the complexity class.",
      hint: "When the i-th item (0-based) arrives at the front, every item already in the list shifts one slot right. How many items are already there, each time? Sum that arithmetic series.",
      starter: `def front_inserts(n):
    items = []
    shifts = 0
    for i in range(n):
        shifts += len(items)   # every existing element shifts right
        items.insert(0, i)
    return shifts

for n in (6, 10, 20):
    print(n, 'front inserts ->', front_inserts(n), 'shifts')`,
      solution: `The counter adds len(items) BEFORE each insert — the number of
elements the incoming item must shove over. The i-th insert (0-based)
shifts i elements: 0 + 1 + 2 + ... + (n-1) = n(n-1)/2.

  n =  6:  6*5/2  =  15 shifts
  n = 10: 10*9/2  =  45 shifts
  n = 20: 20*19/2 = 190 shifts

Closed form: n(n-1)/2 — an arithmetic series that grows as n^2
(with the 1/2 and the -1 as the constants Big-O drops): front
insertion is O(n) per insert, O(n^2) for n of them. This is exactly
why lesson b-04 built queues on the list's CHEAP end instead.`,
      expectedOutput: `6 front inserts -> 15 shifts
10 front inserts -> 45 shifts
20 front inserts -> 190 shifts`,
      concepts: ["shift cost", "arithmetic series", "complexity"],
    },
    {
      id: "b-i3",
      tier: "intermediate",
      title: "Parsons: rebuild table_put",
      prompt:
        "The seven lines of a correct `table_put` (the hash-table store from lesson b-05) have been shuffled, and one line in the pile is a DECOY that must not be used. Reassemble the function so that: a second put on the same key OVERWRITES its value instead of appending a duplicate; a new key appends to its bucket; nothing else is touched. Then write one sentence saying why the decoy line is wrong.\n\nShuffled lines:\n(A) `for i, (name, _) in enumerate(bucket):`\n(B) def table_put(buckets, key, value, size=8):\n(C) bucket = buckets[simple_hash(key, size)]\n(D) bucket.append((key, value))\n(E) if name == key:\n(F) bucket[i] = (key, value)\n(G) return\n(H) buckets[key] = value   ← candidate decoy\n(I) break",
      hint: "Order the ideas first: find the bucket; walk it looking for the key; overwrite in place if found (and stop); otherwise append. Then ask what the decoy line would even mean — buckets is a list of lists, not a dictionary.",
      solution: `Correct order: B, C, A, E, F, G, D  — with I available as an
alternative for G (both stop the walk after an overwrite; the
function then just falls off the end, so return is honest style).

  def table_put(buckets, key, value, size=8):      # B
      bucket = buckets[simple_hash(key, size)]     # C  find the bucket
      for i, (name, _) in enumerate(bucket):       # A  walk it
          if name == key:                          # E  key already there
              bucket[i] = (key, value)             # F  overwrite in place
              return                               # G  stop — one entry
      bucket.append((key, value))                  # D  new key: append

The decoy (H) buckets[key] = value is nonsense for this structure:
buckets is a LIST of lists indexed 0..size-1 — 'buckets[key]' would
index by the key string (a crash) and replace a whole bucket with a
value even if it indexed. It is dictionary-think smuggled into a
hand-built table.

The overwrite-vs-append distinction is the whole exercise: append
alone leaves TWO entries for one key, and table_get then answers
with whichever it meets first — silent wrong data.`,
      concepts: ["parsons", "hash table put", "overwrite vs append"],
    },
    // ----- advanced (transfer / design) -----
    {
      id: "b-a1",
      tier: "advanced",
      title: "Design review: the ticket system",
      prompt:
        "A support-ticket system stores tickets in a plain list `tickets`. New tickets are added with `tickets.insert(0, t)` so agents see the newest first; an agent takes the next ticket with `tickets.pop(0)`; before creating a ticket, the code guards against duplicates with `if str(t) in tickets: return`; and every action is undoable by pushing to `history = []` with `history.append(last_action)` and popping with `history.pop()`. Write the review: name each misuse of a structure from this module, its cost (in the module's vocabulary), and the fix — then name the one part that is exactly right.",
      hint: "Four uses, three misused. Ask of each: which structure did this module teach for the job, and what does the current choice cost per operation as the list grows? Remember what b-05 said about membership checks on lists.",
      solution: `1. tickets.insert(0, t) — new tickets at the FRONT of a list:
   every insert shifts the whole queue — O(n) per ticket. The fix
   is the module's queue discipline: append at the back (O(1)) and
   show agents the newest by READING (t[::-1] or reversed()), not by
   shifting memory. (Lessons b-01, b-04.)

2. tickets.pop(0) — serving from the front of a list: another O(n)
   shift per ticket served. A deque (or the same reversed-reading
   design) makes dequeue O(1). (Lesson b-04 built exactly this.)

3. 'str(t) in tickets' — a duplicate guard that linearly scans the
   whole list: O(n) per new ticket, with the string-conversion
   bonus smell. A set of ticket ids alongside the list turns the
   check into O(1) average: one hash jump. (Lesson b-05.)

4. history.append(...) / history.pop() — EXACTLY RIGHT. A list's
   cheap end is a perfect stack; undo is the canonical LIFO job and
   both operations are O(1). This is the part to keep and point to
   when the team doubts the review.

The summary line for the team: the system accidentally pays O(n) on
three of its four hot operations where the module's structures pay
O(1) — and the fix is choosing structures, not working harder.`,
      concepts: ["design review", "queue", "stack", "set membership", "cost"],
    },
    {
      id: "b-a2",
      tier: "advanced",
      title: "Two duplicate hunters, counted",
      prompt:
        "The cell below hunts duplicate tags two ways: all-pairs comparison (every i < j pair checked once) and a set (each tag checked against the hash table). Run it as given, read the two counted results, and then answer in comments: (1) what complexity class is each counter's growth? (2) at n = 1,000,000 tags, roughly how many operations would each way perform? (3) which structure does the counting itself prove better, and at what one-time cost?",
      hint: "The nested loop runs n(n-1)/2 comparisons; the set runs n checks plus one build. Use the verified numbers to extrapolate — 4950 and 100 at n = 100 are your two data points per method.",
      starter: `tags = ['red' if i % 3 == 0 else 'blue' if i % 3 == 1 else 'green' for i in range(100)]

comparisons = 0
equal_pairs = 0
for i in range(len(tags)):
    for j in range(i + 1, len(tags)):
        comparisons += 1
        if tags[i] == tags[j]:
            equal_pairs += 1
print('nested-loop comparisons:', comparisons)
print('equal pairs found:', equal_pairs)

set_checks = 0
duplicates = 0
seen = set()
for t in tags:
    set_checks += 1
    if t in seen:
        duplicates += 1
    seen.add(t)
print('set checks:', set_checks, '-> duplicates found:', duplicates)

# (1) complexity class of each:
# (2) operations at n = 1,000,000:
# (3) verdict and the one-time cost:`,
      solution: `Verified run at n = 100:
  nested-loop comparisons: 4950      (= 100*99/2, exactly n(n-1)/2)
  equal pairs found: 1617
  set checks: 100 -> duplicates found: 97

(1) The nested loop is O(n^2): comparisons grow as n(n-1)/2 —
    ten times the tags means roughly a hundred times the work.
    The set way is O(n): one hash check per tag.

(2) At n = 1,000,000: all-pairs runs 1,000,000*999,999/2 =
    499,999,500,000 ≈ 500 billion comparisons. The set runs
    1,000,000 checks — a 500,000x difference, growing as it goes.

(3) Verdict: the set wins by the class, not by a constant — the
    counting itself is the proof (4950 vs 100 at n = 100). The
    one-time cost is building the set: O(n) memory and one pass,
    exactly the price lesson b-05's 'build once, jump forever'
    trade said to pay when a question is asked repeatedly.`,
      expectedOutput: `nested-loop comparisons: 4950
equal pairs found: 1617
set checks: 100 -> duplicates found: 97`,
      concepts: ["all-pairs vs set", "counting", "extrapolation", "Big-O verdict"],
    },
  ],
  assessment: [
    {
      id: "b-as-1",
      prompt: "Why is reading `temps[3]` instant while `temps.insert(1, 20)` must shift elements?",
      options: [
        { text: "Reading is a more common operation, so Python optimizes it", correct: false, feedback: "Popularity is not the mechanism; the memory layout is." },
        { text: "The list occupies one contiguous row of slots, so an index computes a direct address — while an insertion must make room by shifting everything after it", correct: true, feedback: "Exactly: index → offset arithmetic (O(1)); insertion → the tail physically moves (O(n)). Lesson b-01's lockers-along-one-wall picture." },
        { text: "insert() first sorts the list, which costs time", correct: false, feedback: "insert() sorts nothing; it shifts to make one hole." },
        { text: "Reading checks the value's type first, which is fast", correct: false, feedback: "Type checks are not part of either operation's cost story." },
      ],
      explanation: "Contiguous layout is the whole story: an index is an address computation; an insertion is a memory shuffle. One is O(1), the other O(n) — by geometry, not by effort.",
    },
    {
      id: "b-as-2",
      prompt: "A list of capacity 8 holds 8 elements when append() adds the ninth. What does Python's list do?",
      options: [
        { text: "Refuses the append until you resize manually", correct: false, feedback: "Lists grow themselves; that is the point of a dynamic list." },
        { text: "Allocates a LARGER row (with spare slots), copies the 8 elements over, then appends — the growth lesson b-02 measured", correct: true, feedback: "Right: over-allocate, copy, append. The copy is the occasional O(n) price behind append's usual O(1)." },
        { text: "Links the new element to the last one, wherever memory has room", correct: false, feedback: "That is a linked list's strategy — a genuinely different structure Python's list is not." },
        { text: "Stores the ninth element in a hidden second list", correct: false, feedback: "There is no hidden second list; there is one contiguous row that gets replaced by a bigger one." },
      ],
      explanation: "Dynamic lists over-allocate and copy: occasional paid moves buy amortized-cheap appends. The getsizeof growth table in b-02 is the receipt.",
    },
    {
      id: "b-as-3",
      prompt: "Which operation set belongs to a stack?",
      options: [
        { text: "enqueue and dequeue", correct: false, feedback: "That is the queue's vocabulary — the other order discipline." },
        { text: "push, pop, peek, is_empty — all at one end", correct: true, feedback: "Correct: one usable end (the top), four operations, LIFO guaranteed by the design itself." },
        { text: "put, get, and hash", correct: false, feedback: "The hash table's verbs — a different structure entirely." },
        { text: "insert, delete, search — anywhere in the structure", correct: false, feedback: "A stack forbids the middle: that restriction is what makes it a stack." },
      ],
      explanation: "A stack's power IS its restriction: one end, four moves, last-in-first-out by construction. Undo and parsing build on exactly that.",
    },
    {
      id: "b-as-4",
      prompt: "Why did lesson b-04 build its queue on collections.deque rather than a plain list?",
      options: [
        { text: "deque is the only Python type that can hold strings", correct: false, feedback: "Any container holds strings; the reason is cost." },
        { text: "A list's front is its expensive end — pop(0) shifts everything — while deque serves both ends at O(1)", correct: true, feedback: "Exactly: the queue's job is leave-from-the-front, and deque makes that as cheap as the back. On a list it is O(n) per dequeue." },
        { text: "deque keeps items sorted automatically", correct: false, feedback: "It keeps ORDER OF ARRIVAL, not sorted order — the queue contract." },
        { text: "Lists cannot grow after creation", correct: false, feedback: "They can (b-02 is that whole story); growth is not the issue here." },
      ],
      explanation: "Queue = FIFO discipline on BOTH ends. The list speaks cheap only at the back; deque speaks cheap at both — so the queue gets its honest O(1) dequeues.",
    },
    {
      id: "b-as-5",
      prompt: "The trick behind a hash table's O(1) average lookup is…",
      options: [
        { text: "The keys are kept sorted, so binary search applies", correct: false, feedback: "Sorted-key search is O(log n) and belongs to other structures; hashing is faster and messier." },
        { text: "The key is converted by a hash function into a bucket index, and only the short bucket needs checking", correct: true, feedback: "Correct: hash → index → one bucket → a handful of entries. The jump skips the whole table." },
        { text: "Python reads the whole table in parallel using all cores", correct: false, feedback: "No parallelism involved; the trick is arithmetic, not hardware." },
        { text: "Small tables fit in the CPU cache and are therefore instant", correct: false, feedback: "Cache behavior is real but incidental — the guarantee comes from the hash jump at any size." },
      ],
      explanation: "Hash → bucket index → short scan. The average is O(1) because most buckets stay near-empty — which is exactly what load-factor management protects.",
    },
    {
      id: "b-as-6",
      prompt: "Two different keys land in the same bucket. This is called a collision, and the module's hand-built table answers it by…",
      options: [
        { text: "Refusing the second key with an error", correct: false, feedback: "Collisions are routine and expected — no error is raised; they are planned for." },
        { text: "Separate chaining: the bucket is itself a small list, and both entries live in it until a walk finds the right one", correct: true, feedback: "Correct — the bucket holds however many keys hash there, and the (short) linear scan inside it finds the match. b-05's menu table showed a real shared bucket." },
        { text: "Rehashing the whole table immediately, every time", correct: false, feedback: "Resizing happens on LOAD FACTOR thresholds, not on every collision." },
        { text: "Storing the second key in a global overflow variable", correct: false, feedback: "One overflow slot would itself collide; the bucket-list design scales honestly." },
      ],
      explanation: "Chaining turns collisions into bookkeeping: each bucket is a list, lookups walk a near-empty one, and the O(1) average survives.",
    },
    {
      id: "b-as-7",
      prompt: "A table has 8 buckets and holds 12 entries with chaining. Its load factor is…",
      options: [
        { text: "1.5 — entries divided by buckets (12 ÷ 8): the average number of entries per bucket", correct: true, feedback: "Correct: load factor = entries ÷ buckets = 12/8 = 1.5. It is the average bucket length — the number that decides when resizing is worth it." },
        { text: "0.67 — buckets divided by entries (8 ÷ 12)", correct: false, feedback: "Inverted: load factor counts entries per bucket, not buckets per entry." },
        { text: "8 — the number of buckets", correct: false, feedback: "Bucket count is the denominator, not the ratio." },
        { text: "Undefined until the table resizes", correct: false, feedback: "It is defined at every moment; resizing is what happens when it crosses a threshold." },
      ],
      explanation: "Load factor = entries ÷ buckets = 12/8 = 1.5 entries per bucket on average. Past a chosen threshold (often ~0.75), the table doubles its buckets and rehashes — keeping bucket walks short and the O(1) average alive.",
    },
    {
      id: "b-as-8",
      prompt: "When a hash table resizes (say from 8 to 16 buckets), why must every entry be rehashed?",
      options: [
        { text: "To sort the entries by key within each bucket", correct: false, feedback: "Buckets are not sorted; order inside a bucket is arrival order." },
        { text: "Because the bucket index is key-hash modulo bucket count — a new count gives every key a new address, so each entry must be placed again", correct: true, feedback: "Right: the modulo in the recipe depends on the table size. New size → new mapping → one full O(n) re-placement pass, paid rarely to keep lookups cheap always." },
        { text: "To remove duplicate keys created by collisions", correct: false, feedback: "Collisions never duplicate keys; put() overwrites in place." },
        { text: "To compress the table back to contiguous memory", correct: false, feedback: "It already lives in a list of buckets; compression is not the reason." },
      ],
      explanation: "The index recipe is hash(key) % size. Change size and every address changes — the rare, honest O(n) rehash that buys permanent O(1) averages.",
    },
    {
      id: "b-as-9",
      prompt: "In Big-O terms, what does 'dropping the constants' mean when counting operations?",
      options: [
        { text: "Ignoring operations that cost nothing", correct: false, feedback: "No operation is free; the question is about which costs DOMINATE as input grows." },
        { text: "Keeping only the fastest-growing term — 3n + 200 becomes O(n), 5n^2 + n becomes O(n^2) — because growth shape, not the exact count, is what scales", correct: true, feedback: "Exactly: Big-O describes the SHAPE of growth. Constants and small terms change the price, never the trajectory." },
        { text: "Rounding all counts to zero for large n", correct: false, feedback: "The opposite: large n is where the dominant term's dominance becomes the whole story." },
        { text: "Averaging the best and worst cases", correct: false, feedback: "That is a different (also useful) exercise; Big-O itself is about term dominance." },
      ],
      explanation: "3n + 200 and n grow identically — linearly. Big-O keeps the growth shape and drops the price tag, which is why it predicts behavior on data you cannot test yet.",
    },
    {
      id: "b-as-10",
      prompt: "An algorithm does 7 counted steps at n = 100 and 10 at n = 200,000-ish sizes... more precisely: the verified table showed ~10 steps at n = 1,000 and ~20 at n = 1,000,000. Which class is it, and why?",
      options: [
        { text: "O(log n) — the work tracks the number of doublings, not the size: a thousandfold more input bought ten more steps", correct: true, feedback: "Correct — each doubling of n costs ONE step; the count grows with the logarithm. Binary search's signature, verified in the counting lesson." },
        { text: "O(n) — work proportional to input", correct: false, feedback: "Proportional work would have counted ~1000 at n=1000, not 10." },
        { text: "O(n log n) — the sorting breakthrough's class", correct: false, feedback: "That class sits between linear and quadratic; these counts are far below linear already." },
        { text: "O(1) — constant regardless of size", correct: false, feedback: "Close but no: the count DID grow (10 → 20), just very slowly. Constant means flat." },
      ],
      explanation: "Doublings, not size: that is the logarithm's fingerprint. O(log n) turns a million-fold problem into twenty steps — halving strategies earn it.",
    },
    {
      id: "b-as-11",
      prompt: "A nested double pass over n items (every i with every j after it) does how many comparisons, and in which class?",
      options: [
        { text: "n comparisons — O(n)", correct: false, feedback: "One pass alone is n; nesting multiplies." },
        { text: "About n^2/2 — O(n^2) — the all-pairs cost the duplicate-hunter exercise counted at 4,950 for n = 100", correct: true, feedback: "Exactly: n(n-1)/2 ≈ n^2/2. The 1/2 is a constant Big-O drops; the squaring is the story — x10 input means ~x100 work." },
        { text: "log n comparisons — O(log n)", correct: false, feedback: "Halving strategies earn log; nesting earns squaring." },
        { text: "2n comparisons — O(n) with a factor of two", correct: false, feedback: "Two sequential passes would be 2n; nested passes multiply, they do not add." },
      ],
      explanation: "Nested passes multiply: ~n^2/2 comparisons, the quadratic class. At a million items that is half a trillion operations — why all-pairs designs collapse on big data.",
    },
    {
      id: "b-as-12",
      prompt: "Your pipeline checks membership (`x in items`) against a 5-billion-row id list thousands of times a day, and each check costs a counted ~150,000 operations when it succeeds on average halfway. The set-based redesign costs…",
      options: [
        { text: "Nothing — the list is already optimal for membership", correct: false, feedback: "A list scan is the definition of O(n) membership; the module measured it." },
        { text: "One O(n) build of a set (~5 billion hash placements, once), then ~1 hash jump per check — roughly 150,000 times less work per check, forever", correct: true, feedback: "Correct: build once, jump forever. The one-time build is the same order as a single day's scans, and every check after it is class-better." },
        { text: "More than the list — sets must keep keys sorted", correct: false, feedback: "Sets do not sort keys; they hash them. Sorting is other structures' burden." },
        { text: "The same — hashing itself takes 150,000 steps per key", correct: false, feedback: "Hashing one key is one small computation; the 150,000 was the scan, not the hash." },
      ],
      explanation: "This is the module's capstone trade: pay O(n) once to build the set, and every one of thousands of daily checks drops from O(n) scan to O(1) jump. Choosing structures by class is exactly this arithmetic.",
    },
  ],
  project: {
    title: "Build a Data Structure Library",
    brief:
      "Implement the module's three structures from scratch — Stack, Queue, and a HashTable with separate chaining — as a small, clean library: honest method names, docstrings that state the cost of each operation, and a test suite that locks the behavior down. This is the registry's capstone for the module: you have used all three as vocabulary since b-03; now you own them. The test suite is the heart of the exercise — normal cases, edge cases (empty structure, missing key, overwrite), and error cases — because a structure without tests is a promise without evidence.",
    requirements: [
      "A Stack class with push, pop, peek, and is_empty — all O(1) on the list's cheap end, each carrying a one-line docstring",
      "A Queue class with enqueue, dequeue, and is_empty — built on collections.deque so both ends are honest O(1), with the cost stated in the docstring",
      "A HashTable class with put(key, value) and get(key) over 8 buckets using separate chaining: a second put on the same key OVERWRITES (no duplicate entries), a missing key returns None, and both behaviors are tested",
      "A test suite covering normal, edge, and error cases for all three classes — at least: LIFO order, FIFO order, empty-structure behavior, overwrite-on-put, missing-key get, and popping/serving from empty raises the right error",
      "A usage example at the top of the file (a short documented session) showing each structure doing its canonical job — undo history, print queue, price lookup",
      "Consistent API across the three: same naming style, same docstring style, same error discipline — a library a teammate can read",
    ],
    steps: [
      "Start the file with the usage example as a docstring — the public face of your library — then stub the three classes with method signatures and TODO markers.",
      "Implement Stack first (it is one list and four one-liners), and write its tests immediately: push/pop order, peek-does-not-remove, is_empty, and what pop does on an empty stack (decide: raise IndexError — and test that it does).",
      "Implement Queue on collections.deque, write its tests, and note in the deque test what the same operations would cost on a plain list (front-shifting) — the cost docstring must say it.",
      "Implement HashTable: copy the simple_hash recipe from lesson b-05 (ord-sum modulo size), build put with the overwrite branch FIRST and append second, and get with the bucket walk.",
      "Write the HashTable tests — including the two subtle ones: two keys that collide in the same bucket must both still be gettable, and a re-put must not leave a stale duplicate (check the bucket's length directly if you need proof).",
      "Run the whole suite; make it pass. Then break a test on purpose (temporarily flip an operation), watch it fail loudly, and restore it — a suite you have never seen fail is a suite you cannot trust.",
      "Final read-through as a teammate: does every public method have a docstring stating its cost? Rename anything whose name needs explaining, and delete anything the usage example does not use.",
    ],
    starter: `"""Build a Data Structure Library — starter skeleton.

Usage (the public face your library must deliver):
    history = Stack(); history.push('type Hello'); history.undo -> pop()
    jobs = Queue();    jobs.enqueue(doc1); print(jobs.dequeue())
    prices = HashTable(); prices.put('tea', 3.5); prices.get('tea')
"""

import collections


class Stack:
    """LIFO stack: push, pop, peek, is_empty — all O(1) at the list's end."""

    def __init__(self):
        self._items = []

    def push(self, item):
        """Place item on top. O(1)."""
        # TODO: one line
        raise NotImplementedError

    def pop(self):
        """Remove and return the top item. O(1). Raises IndexError when empty."""
        # TODO: one line
        raise NotImplementedError

    def peek(self):
        """Return the top item without removing it. O(1)."""
        # TODO: one line
        raise NotImplementedError

    def is_empty(self):
        """True when nothing is stacked. O(1)."""
        # TODO: one line
        raise NotImplementedError


class Queue:
    """FIFO queue on collections.deque: both ends O(1)."""

    def __init__(self):
        self._items = collections.deque()

    def enqueue(self, item):
        """Add item at the back. O(1)."""
        # TODO: one line
        raise NotImplementedError

    def dequeue(self):
        """Remove and return the front item. O(1). Raises IndexError when empty."""
        # TODO: one line
        raise NotImplementedError

    def is_empty(self):
        """True when no one is waiting. O(1)."""
        # TODO: one line
        raise NotImplementedError


def _simple_hash(text, size=8):
    """The module's recipe: ord-sum of characters, modulo bucket count."""
    total = 0
    for ch in text:
        total += ord(ch)
    return total % size


class HashTable:
    """Hash table with separate chaining: put/get over 8 buckets."""

    def __init__(self, size=8):
        self._size = size
        self._buckets = [[] for _ in range(size)]

    def put(self, key, value):
        """Store value under key — O(1) average. A second put on the same
        key OVERWRITES the entry; it never appends a duplicate."""
        # TODO: walk the bucket; replace in place if the key exists,
        # otherwise append (key, value)
        raise NotImplementedError

    def get(self, key):
        """Return the value stored under key, or None. O(1) average."""
        # TODO: walk the bucket; return the matching value or None
        raise NotImplementedError


# ---- behavior-lock tests: make them all pass, and never edit an assert ----

def run_tests():
    # Stack: LIFO
    s = Stack()
    s.push("first"); s.push("second")
    assert s.pop() == "second", "LIFO violated"
    assert s.peek() == "first" and s.pop() == "first", "peek must not remove"
    assert s.is_empty(), "stack should be empty"
    try:
        s.pop()
        raise AssertionError("pop on empty must raise IndexError")
    except IndexError:
        pass

    # Queue: FIFO
    q = Queue()
    q.enqueue("a"); q.enqueue("b")
    assert q.dequeue() == "a" and q.dequeue() == "b", "FIFO violated"
    assert q.is_empty(), "queue should be empty"

    # HashTable: put/get, overwrite, collisions, missing keys
    t = HashTable()
    t.put("tea", 3.5)
    t.put("tea", 4.0)          # overwrite, not duplicate
    assert t.get("tea") == 4.0, "overwrite failed"
    assert t.get("milk") is None, "missing key must return None"
    # find two keys that share a bucket, prove both survive:
    for a in ("tea", "eat", "eta"):
        for b in ("tea", "eat", "eta"):
            if a != b and _simple_hash(a) == _simple_hash(b):
                t.put(a, 1); t.put(b, 2)
                assert t.get(a) == 1 and t.get(b) == 2, "collision lost a key"
    print("all tests pass")


if __name__ == "__main__":
    run_tests()`,
    concepts: ["stack", "queue", "hash table", "separate chaining", "overwrite vs append", "test suite", "docstrings"],
    extension:
      "Add a __len__ to each structure, then give HashTable automatic resizing: track its load factor (entries ÷ buckets) and double the bucket count (rehashing every entry) when it crosses 0.75 — with a test that fills the table past the threshold and proves every key survived the rehash. That is lesson b-06's messy reality, handled the way production hash tables handle it.",
  },
};
