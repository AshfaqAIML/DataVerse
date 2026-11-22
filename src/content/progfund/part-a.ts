/**
 * PART A — HOW PROGRAMS WORK (Module 1 of Programming Fundamentals)
 *
 * Lessons a-01 … a-04 follow the registry's binding course plan:
 *   Chapter 1.1 — Values and Memory
 *     a-01  Names Bind to Objects      [worked-example,   30 min]
 *     a-02  Mutability and Copies      [code,             30 min]
 *   Chapter 1.2 — The Execution Model
 *     a-03  The Call Stack             [worked-example,   30 min]
 *     a-04  Tracing Programs by Hand   [guided-practice,  30 min]
 *
 * Every python block in this file was executed for real with
 * python3 3.12 and its output pasted verbatim (scripts in /tmp,
 * re-verified before commit by the course output verifier). Nothing
 * is invented: machine-dependent values (like id() addresses) are
 * shown as stable identity checks instead, with the variance said
 * out loud.
 */
import type { Part } from "@/lib/course/types";

export const PART_A: Part = {
  letter: "A",
  title: "How Programs Work",
  tagline: "Values, memory, and the execution model — what the machine really does.",
  description:
    "Before data structures and algorithms, the machine itself: why two names can be one object, why functions that 'just look' at your list can change it, how calls stack up and unwind frame by frame, and how to execute code on paper so precisely that the computer holds no surprises. This is the module that turns Python from magic into mechanics.",
  lessons: [
    // ------------------------------------------------------------- a-01
    {
      slug: "a-01",
      title: "Names Bind to Objects",
      minutes: 30,
      summary:
        "See why two names can be one object — and how that causes surprise mutations. The box you think you see is not the box that is there.",
      kind: "coding",
      objectives: [
        "Explain the difference between a name, an object, and a binding — in your own words",
        "Predict, before running, whether two names refer to the same object or to two objects",
        "Use `is` and `id()` deliberately to test identity, and say why `==` is a different question",
        "Diagnose a surprise-mutation bug as an aliasing bug, and fix it without breaking the sharing you meant",
      ],
      why: "The single most expensive misunderstanding in day-to-day Python is believing that assignment copies. It does not. When a teammate's function 'innocently' appends to the list you passed it, when a DataFrame slice edits the original, when two 'different' variables change together — behind every one of those bugs is the same fact: names are labels tied to objects, and two labels can tie to one thing. This lesson makes that fact visible, mechanical, and then boring — which is the goal.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "The only prior work assumed is completion of **Python from Zero to Advanced (A1)** — variables, lists, functions, and printing are familiar. Recommended (helpful, never blocking): the academy's Jupyter Notebook course (A4), whose kernel-state lesson (a-02) previewed exactly this idea from the notebook side. Nothing else is assumed.",
        },
        {
          kind: "heading",
          text: "The label, not the box",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Luggage tags, not boxes",
          text: "A beginner pictures a variable as a box with a label: the box holds the value, the label names it. Python is closer to a warehouse of boxes with TAGS you can tie to them. Assignment (`readings = temperatures`) does not copy the box — it ties a second tag to the same box. Two tags, one box: pull either tag and you reach the same contents. And unlike luggage, a Python box can have any number of tags.",
        },
        {
          kind: "text",
          text: "In precise words: Python values live in memory as **objects** — self-contained things that know their own type and contents (the list `[21, 24, 19]` is one object). A **name** (like `temperatures`) is not a container; it is a **binding** — a reference pointing at an object. The assignment statement `name = expression` never copies the value; it evaluates the expression and points the name at whatever object comes back. Usually that is exactly what you want. Sometimes it joins two names at the hip.",
        },
        {
          kind: "heading",
          text: "The demonstration, executed",
        },
        {
          kind: "text",
          text: "Here is the whole idea in five lines, run for real. Read the prediction first, then the verified output:",
        },
        {
          kind: "code",
          title: "Two names, one list — run for real",
          lang: "python",
          code: `temperatures = [21, 24, 19]
readings = temperatures

print(temperatures is readings)

readings.append(25)
print(temperatures)`,
          output: `True
[21, 24, 19, 25]`,
          outputNote: "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Line 1 creates the list object and ties `temperatures` to it.",
            "Line 2 does NOT build a second list: `readings` now points at the *same* object — and `is` (the identity test) confirms it: True.",
            "Appending through `readings` therefore changes the one shared list — and `temperatures` sees the change, because there is nothing else to see.",
            "If assignment copied, `temperatures is readings` would be False and `temperatures` would still be `[21, 24, 19]`.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one-line rule worth memorizing",
          text: "Assignment points a name at an object. It copies nothing. Every aliasing bug in your future is this sentence, forgotten once.",
        },
        {
          kind: "heading",
          text: "Not everything aliases — numbers behave differently",
        },
        {
          kind: "text",
          text: "A fair question: why did this never bite with numbers? Because for `int`s, the operations themselves never modify — they compute new values. Watch the contrast, also real:",
        },
        {
          kind: "code",
          title: "Rebinding a number name leaves the other name alone",
          lang: "python",
          code: `x = 42
y = x
x = 43
print(x, y)`,
          output: `43 42`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "`y = x` points `y` at the object 42 — the same object `x` points at (aliasing, as before).",
            "`x = 43` does not modify 42 (numbers cannot be modified); it **rebinds** the name `x` to a different object, 43.",
            "`y` still points at 42. The difference is not in the names — it is in what the operations do: `.append()` changes the object; `=` moves the tag.",
          ],
        },
        {
          kind: "heading",
          text: "Identity tools: `is` and `id()`",
        },
        {
          kind: "text",
          text: "Two tools answer the one-thing-or-two question directly. `a is b` asks: do these names point at the *same object*? (Contrast `a == b`, which asks: are the *contents* equal? Two separate lists with equal contents give `==` True and `is` False — different questions, both useful.) And `id(obj)` returns the object's identity number — its warehouse serial. Same id, same object. One honest caveat: the serial numbers themselves differ from machine to machine and run to run, so the *comparison* is the stable truth and the raw number is not:",
        },
        {
          kind: "code",
          title: "Identity checks — stable because they compare, not print",
          lang: "python",
          code: `a = [1, 2]
b = a
print(a is b)        # same object?

b = b[:]             # a slice IS a copy — a new object
print(a is b)
print(a == b)        # equal contents, different objects`,
          output: `True
False
True`,
          outputNote: "Real executed session — python3 3.12. (id() itself is deliberately not printed: its values differ every run; `is` is the machine-independent verdict.)",
          explain: [
            "`a is b` True: two names, one list.",
            "`b = b[:]` — slicing builds a NEW list with the same items; now two objects exist, and `is` says False.",
            "`a == b` True: both hold `[1, 2]`. Equal contents, distinct objects — the three-line summary of this lesson's tools.",
          ],
        },
        {
          kind: "visual",
          title: "One object, two names — then three",
          ascii: `  temperatures              readings
      │                        │
      └──────────┬─────────────┘
                 ▼
        ┌──────────────────┐
        │  list  #id-1042  │   one object in memory
        │  [21, 24, 19]    │   (.append(25) changes THIS;
        └──────────────────┘    both names see it)

  x = 42; y = x; x = 43
        x ──▶ 43        y ──▶ 42
        (rebinding moved one tag; the objects never changed)`,
          caption:
            "Assignment ties tags; mutation changes the thing the tags point at; rebinding moves one tag. Three moves, no copies — the whole mechanics of this lesson in one picture.",
        },
        {
          kind: "heading",
          text: "Step by step: the surprise-mutation diagnosis",
        },
        {
          kind: "steps",
          title: "When a variable you didn't touch changes",
          items: [
            "Notice the symptom: a list (or dict, or set — any mutable object) changed although your code 'only read' it.",
            "Hunt for the sharing: where did a second name get pointed at this object? Look for assignments (`b = a`), function calls (the next lesson's real story), and container inserts (`pairs = [temps, temps]` — the same object twice).",
            "Prove it: `suspect is original` — True means one object, and the aliasing diagnosis stands.",
            "Decide which you WANT: if the sharing is intentional, keep it and document it; if not, break it at the exact point of accidental contact — a copy (the next lesson's craft).",
            "Re-run and reconcile: the symptom should be gone, and `is` should now say False where you broke the sharing.",
          ],
        },
        {
          kind: "heading",
          text: "Where this shows up in real data work",
        },
        {
          kind: "text",
          text: "Data pipelines pass lists and dictionaries around constantly — a cleaning function receives rows, a plotting function receives options, a cache holds the 'same' records as the main store. Aliasing is why a bug in one function can surface as a change somewhere else entirely; it is also how efficient code shares big data without copying it (a theme every later module leans on). The professionals' habit is not to avoid sharing — it is to know exactly where the sharing is, and to say so.",
        },
      ],
      terms: [
        { term: "object", definition: "A value living in memory: a self-contained thing that knows its own type and contents — the list [21, 24, 19] is one object." },
        { term: "name", definition: "An identifier (like temperatures) that refers to an object. Names are references, not containers." },
        { term: "binding", definition: "The act of pointing a name at an object. Assignment binds; it never copies." },
        { term: "aliasing", definition: "Two or more names bound to the same object, so changes through one name are visible through the others." },
        { term: "identity (is)", definition: "The question 'same object?'. a is b is True exactly when both names point at one object — a different question from == (equal contents)." },
      ],
      mistakes: [
        {
          mistake: "Writing `copy = original` and believing you have a second list.",
          why: "Assignment binds a second name to the same object — no copy happens, and edits through either name reach both.",
          fix: "For a genuine copy of a list: `copy = original[:]` or `copy = list(original)` — and verify with `copy is original` → False when it matters.",
        },
        {
          mistake: "Using == to check whether two names share one object.",
          why: "== compares contents; two separate-but-equal lists answer True, masking the aliasing you were hunting.",
          fix: "Identity is the `is` operator's one job: `a is b`. (== is for equality, and both questions are legitimate — just not interchangeable.)",
        },
        {
          mistake: "Concluding 'variables are boxes' from the x = 43 example because 'y kept its own 42'.",
          why: "y kept 42 because rebinding moved x's tag, not because y had its own box: numbers are simply never modified in place, so the two pictures are easy to confuse.",
          fix: "Test the box belief against lists: `a = [1]; b = a; b.append(2)` — a changes too. Boxes cannot do that; tags on one object explain it exactly.",
        },
        {
          mistake: "Trying to 'fix' aliasing by sprinkling copies everywhere.",
          why: "Indiscriminate copying doubles memory for big data and severs sharing that later code depended on — trading one bug class for another.",
          fix: "Copy at the point of accidental contact, prove the break with `is`, and leave intentional sharing documented and intact.",
        },
      ],
      takeaways: [
        "Assignment binds a name to an object; it copies nothing. Two names can point at one thing.",
        "Mutation changes the object both names see; rebinding (`x = 43`) moves one tag and leaves the other name's object alone.",
        "`is` asks same-object; `==` asks equal-contents. Different questions — aliasing hunts need `is`.",
        "id() gives the object's serial number (machine- and run-specific — compare, don't print).",
        "Aliasing is a feature to manage, not a bug to abolish: know where the sharing is, and say so.",
      ],
      quiz: [
        {
          id: "a-01-q1",
          prompt: "After `data = [1, 2]` and `backup = data`, what does `backup.append(3)` do to `data`?",
          options: [
            { text: "Nothing — backup is a separate copy", correct: false, feedback: "Assignment made no copy; there is no separate list to be safe in." },
            { text: "data becomes [1, 2, 3] — both names point at the one list that was just changed", correct: true, feedback: "Exactly: one object, two names, one mutation visible through both." },
            { text: "An error — you cannot mutate through an alias", correct: false, feedback: "Aliasing is legal and common; the danger is precisely that it works silently." },
            { text: "data stays [1, 2] and backup is [1, 2, 3]", correct: false, feedback: "That is what a copy would do — and `backup = data` was not a copy." },
          ],
          explanation: "backup = data binds a second name to the same list. Mutating through either name changes the one object both names reference.",
        },
        {
          id: "a-01-q2",
          prompt: "Which expression tells you whether two names point at the SAME object (not merely equal contents)?",
          options: [
            { text: "a == b", correct: false, feedback: "== says the contents are equal — true for two separate but identical lists too." },
            { text: "a is b", correct: true, feedback: "Correct — `is` is the identity test: True exactly when both names reference one object." },
            { text: "a.equals(b)", correct: false, feedback: "No such method in Python — and method calls would compare contents anyway." },
            { text: "print(a, b)", correct: false, feedback: "Seeing equal prints tells you contents match, never whether it is one object or two." },
          ],
          explanation: "`is` answers identity; `==` answers equality. Aliasing diagnoses need identity.",
        },
        {
          id: "a-01-q3",
          prompt: "`x = 42; y = x; x = 43` — why did y NOT become 43, if assignment does not copy?",
          options: [
            { text: "Because numbers secretly DO copy on assignment", correct: false, feedback: "No copy happened — nothing needed one: the names first shared the object 42." },
            { text: "Because `x = 43` rebinds the name x to a new object; it does not (and cannot) modify 42 — so y, still bound to 42, is untouched", correct: true, feedback: "Exactly: rebinding moves one tag. Numbers are immutable, so the only possible change was the tag's, and it was x's tag." },
            { text: "Because y is a constant once assigned", correct: false, feedback: "No name is constant; y could be rebound too — it simply was not." },
            { text: "Because integers live in a separate memory area immune to aliasing", correct: false, feedback: "Integers are objects with identities like everything else — the lesson's `id()` discussion applies to them too." },
          ],
          explanation: "The contrast that teaches: lists mutate (one shared object changes), numbers rebind (one tag moves). Names, bindings, objects — three different moves.",
        },
      ],
    },

    // ------------------------------------------------------------- a-02
    {
      slug: "a-02",
      title: "Mutability and Copies",
      minutes: 30,
      summary:
        "Distinguish changing a thing from rebinding a name — and learn the craft of making honest copies when sharing turns dangerous.",
      kind: "coding",
      objectives: [
        "Classify the core types as mutable or immutable, and predict which operations change objects in place",
        "Trace a function call and say whether the caller's argument can come back changed",
        "Make a real copy of a list (three ways) and verify the break with `is`",
        "Explain the shallow-copy boundary — and when you must go deeper",
      ],
      why: "Every data pipeline is a relay race of functions handing data onward. The question 'can this call change my data?' is not academic — it decides whether a cleaning step can silently corrupt the raw records, whether undo is possible, and whether two teams are looking at one dataset or two. The answer is one word — mutability — plus the craft of copying at exactly the right moment. This lesson gives you both, with the traps demonstrated rather than described.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson a-01 (Names Bind to Objects): you know names point at objects, `is` tests identity, and assignment copies nothing. From A1: functions, arguments, lists and dictionaries.",
        },
        {
          kind: "heading",
          text: "The wax stamp and the chalkboard",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Sealed letters and chalkboards",
          text: "An immutable object is a sealed letter: write it once, and any 'change' means writing a NEW letter — the old one is untouched and unchangeable. A mutable object is a chalkboard: anyone with a reference can walk up and erase. Strings, numbers and tuples are sealed letters; lists, dicts and sets are chalkboards. The danger of sharing is exactly the danger of chalkboards: it is not that two people hold it — it is that either can write on it.",
        },
        {
          kind: "heading",
          text: "The classification, and what it decides",
        },
        {
          kind: "table",
          title: "Mutable or immutable — the core types",
          headers: ["Type", "Kind", "What that means in practice"],
          rows: [
            ["int, float, bool", "Immutable", "Operations compute new values; `x = x + 1` rebinds the name. Safe to share freely."],
            ["str", "Immutable", "'Editing' a string always builds a new one; every method (upper, replace…) returns a fresh string."],
            ["tuple", "Immutable", "A frozen list: no append, no item assignment. Hashable, safe as dict keys."],
            ["list", "Mutable", "append/insert/sort change the object in place — every name for it sees the change."],
            ["dict", "Mutable", "update and key assignment change the one table everyone points at."],
            ["set", "Mutable", "add and discard rewrite the one set."],
          ],
          caption: "The one-column answer to 'can this call change my data?': mutable arguments can come back changed; immutable ones cannot.",
        },
        {
          kind: "heading",
          text: "The function-call trap, executed",
        },
        {
          kind: "text",
          text: "Here is the classic relay-race bug, run for real. A function receives a list and appends to it — the caller's data changes, no return needed. And beside it, the immutable twin: the same shape of function with a number cannot touch the caller, because numbers cannot be modified — only rebound, inside the function's own name:",
        },
        {
          kind: "code",
          title: "One function changes your data; its twin cannot",
          lang: "python",
          code: `def add_marker(rows):
    rows.append("EOF-marker")

data = [21, 24, 19]
add_marker(data)
print(data)

n = 42
def rebind(value):
    value = 99
    return value

m = rebind(n)
print(n, m)`,
          output: `[21, 24, 19, 'EOF-marker']
42 99`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "`add_marker` never returns anything — and `data` changed anyway. The argument binding pointed the parameter name `rows` at the CALLER'S list object; `append` wrote on the shared chalkboard.",
            "`rebind` receives 42 and sets its OWN local name to 99 — that is a rebinding, not a modification. The caller's `n` was never reachable for writing: 42 is sealed.",
            "Same call mechanics, opposite outcomes — the difference is entirely the mutability of the argument's object.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The question worth asking of every function you write",
          text: "Does this function mutate its arguments? If yes: either make a copy first (and say so), or name the mutation in the function's name and docstring (`clean_rows_in_place`). Silent mutation is the bug; announced mutation is a design.",
        },
        {
          kind: "heading",
          text: "The craft of copying",
        },
        {
          kind: "text",
          text: "When sharing turns dangerous, break it — at the point of contact — with a genuine copy. For a flat list, three idioms do the same honest job:",
        },
        {
          kind: "code",
          title: "Three real copies, verified by identity",
          lang: "python",
          code: `original = [21, 24, 19]
copy = list(original)

copy.append(25)
print(original)
print(copy, copy is original)`,
          output: `[21, 24, 19]
[21, 24, 19, 25] False`,
          outputNote: "Real executed session — python3 3.12. The other two idioms — original[:] and original.copy() — behave identically here.",
          explain: [
            "`list(original)` builds a NEW list object holding the same three items.",
            "The append changes only the new list: `original` is untouched, and `copy is original` is now False — the sharing is genuinely broken.",
            "`original[:]` (a full slice) and `original.copy()` are equivalent for plain lists; use whichever reads best in context.",
          ],
        },
        {
          kind: "heading",
          text: "The shallow boundary — one honest caveat",
        },
        {
          kind: "text",
          text: "All three idioms copy *one level*: the new list's slots hold references to the *same item objects* as the original. With numbers and strings (immutable), that is perfect safety — the items cannot be written on. But a list of lists shares its inner lists, and a copy of a dict shares any mutable values. Watch the boundary, for real:",
        },
        {
          kind: "code",
          title: "Shallow copy: safe for immutables, sharing for mutables",
          lang: "python",
          code: `grid = [[1, 2], [3, 4]]
snapshot = list(grid)          # copies the OUTER list only

snapshot.append([5, 6])        # outer-level change: safe
print(grid)

snapshot[0].append(99)         # inner list is SHARED
print(grid)`,
          output: `[[1, 2], [3, 4]]
[[1, 2, 99], [3, 4]]`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "The first append touched only `snapshot` — the outer lists are genuinely separate objects.",
            "The second append reached through `snapshot[0]` into the inner list object — which `grid[0]` also points at. One chalkboard, two hallways to it.",
            "When you need full separation of nested structures, you need a *deep* copy (`copy.deepcopy` from the standard library) — or, better, a design that does not share mutable innards in the first place.",
          ],
        },
        {
          kind: "visual",
          title: "The three moves, side by side",
          ascii: `  REBINDING                MUTATION                COPYING
  x = 43                   rows.append(25)         copy = list(rows)

  x ──▶ 43    (42 alone)   ┌───────────────┐       rows ──▶ [21,24,19]
  y ──▶ 42                 │ [21,24,19]   ◀── rows  copy ──▶ [21,24,19]
        tag moved;         │      │        │       (a NEW list, is→False;
        no object changed  │   .append(25) │        inner items shared)
                            │ [21,24,19,25] │
                            └───────────────┘
                            object changed;
                            every name sees it`,
          caption: "Rebinding moves a tag. Mutation writes on a chalkboard. Copying makes a second chalkboard (one level deep). Nine-tenths of beginner Python bugs are mistaking one of these for another.",
        },
        {
          kind: "heading",
          text: "Step by step: the safe-handoff drill",
        },
        {
          kind: "steps",
          title: "Handing data to a function without surrendering it",
          items: [
            "Read the function (or its docstring) and answer the mutability question: does it call mutating methods (append, update, sort, [i]=…) on its argument?",
            "If it does and you want your original preserved, copy at the call: `result = clean(list(rows))` — one level is enough when the items are immutable.",
            "If your structure is nested (lists of lists, dicts of dicts), test the boundary: mutate through the copy's inner level and check the original — the drill this lesson just ran.",
            "Verify the break where it matters: `handoff is original` should be False after copying.",
            "Write the convention down: functions that mutate get '_in_place' in the name; everything else returns new data. Future-you reads names, not minds.",
          ],
        },
      ],
      terms: [
        { term: "mutability", definition: "Whether an object can be changed after creation. Lists, dicts and sets can (mutable); numbers, strings and tuples cannot (immutable)." },
        { term: "in-place operation", definition: "A method that changes the object itself (append, sort, update) rather than returning a new one — visible through every name bound to that object." },
        { term: "shallow copy", definition: "A new outer container whose slots still reference the original's item objects — perfect for immutable items, still sharing for nested mutables. Made with list(x), x[:], or x.copy()." },
        { term: "deep copy", definition: "A recursive copy that duplicates every level (copy.deepcopy) — full separation for nested mutable structures, at the price of copying everything." },
        { term: "argument passing", definition: "Python binds parameter names to the caller's objects — never copying. Mutable arguments can therefore come back changed; immutable ones cannot." },
      ],
      mistakes: [
        {
          mistake: "Assuming a function can't change your list because it doesn't return anything.",
          why: "Return values are irrelevant to mutation: an in-place method call through the parameter writes on your object directly.",
          fix: "Check for mutating method calls on the parameter (append, sort, update…). If present and unwanted, pass a copy at the call site.",
        },
        {
          mistake: "'Editing' a string in place: `name[0] = 'A'` or expecting upper() to change the original.",
          why: "Strings are immutable — item assignment raises TypeError, and every string method returns a NEW string that must be bound to be kept.",
          fix: "Capture the result: `name = name.upper()`. The old string object is simply not editable — by design.",
        },
        {
          mistake: "Copying the outer list of a nested structure and believing it is fully safe.",
          why: "Shallow copies share inner mutable objects; writes through the copy's inner level reach the original (the grid demo did exactly this).",
          fix: "For nested mutables: copy.deepcopy, restructure to immutable innards, or consciously accept and document the shared inner level.",
        },
        {
          mistake: "Confusing `sorted(rows)` with `rows.sort()`.",
          why: "sorted() builds and returns a new list, leaving the original untouched; sort() rewrites the original in place — the mutability distinction wearing sorting clothes.",
          fix: "Want the original kept? `ordered = sorted(rows)`. Want to rewrite it? `rows.sort()` — and know that every name for it sees the new order.",
        },
      ],
      takeaways: [
        "Mutability is the one-column answer to 'can this call change my data?': lists, dicts, sets — yes; numbers, strings, tuples — no.",
        "Function calls bind parameter names to your objects: in-place methods mutate the caller's data with no return needed.",
        "`sorted(x)` returns a new list; `x.sort()` rewrites x. Know which every line of your code is doing.",
        "list(x), x[:], and x.copy() make one honest level of copy — verify with `is`, and remember inner mutables stay shared.",
        "Announce mutation in names and docstrings (_in_place), or copy at the call: silent mutation is the bug, not mutation itself.",
      ],
      quiz: [
        {
          id: "a-02-q1",
          prompt: "A function you cannot edit calls `options.update(new_defaults)` on the dict you pass it. You need your original dict back, unchanged. What is the fix at YOUR call site?",
          options: [
            { text: "Pass the dict and restore it afterwards by reading the function's return value", correct: false, feedback: "It returns nothing useful — and update already wrote on your object." },
            { text: "Pass a copy: `configure(dict(options))` — update rewrites the copy, your original stays whole", correct: true, feedback: "Exactly: dict(options) is a one-level copy, and a dict's values aside, the update lands on the copy. Verify with `is` if in doubt." },
            { text: "Dicts are immutable, so nothing needs doing", correct: false, feedback: "The opposite: dicts are mutable — that is exactly why update() can bite." },
            { text: "Convert to a string and back after the call", correct: false, feedback: "A creative disaster — lossy, slow, and unnecessary when one honest copy exists." },
          ],
          explanation: "Mutating call + unchangeable function = copy at the boundary. dict(options) (or options.copy()) hands over a chalkboard of its own.",
        },
        {
          id: "a-02-q2",
          prompt: "`rows.sort()` versus `ordered = sorted(rows)` — what is the difference in what happens to `rows`?",
          options: [
            { text: "Both change rows; sorted just also returns it", correct: false, feedback: "sorted() never touches the original — that is its whole job description." },
            { text: "sort() rewrites rows in place (every name for it sees the new order); sorted() builds a NEW list, leaving rows untouched and binding it to ordered", correct: true, feedback: "Exactly the mutability pair: in-place method versus new-object function. Same algorithm, opposite side effects." },
            { text: "sorted() is faster because it avoids mutation", correct: false, feedback: "Performance is not the distinction (both are Timsort); behavior is." },
            { text: "sort() only works on numbers", correct: false, feedback: "Both sort anything comparable — the type is not the difference." },
          ],
          explanation: "sort() mutates; sorted() copies. Choosing between them is choosing whether the original order survives — a data-pipeline question, not a style question.",
        },
        {
          id: "a-02-q3",
          prompt: "`grid = [[1, 2], [3, 4]]`, then `snapshot = list(grid)`, then `snapshot[0].append(99)`. What does `grid` print?",
          options: [
            { text: "[[1, 2], [3, 4]] — the copy protected everything", correct: false, feedback: "The copy protected the OUTER level only; the inner lists are shared chalkboards." },
            { text: "[[1, 2, 99], [3, 4]] — snapshot[0] and grid[0] are the same inner list object", correct: true, feedback: "Exactly the shallow boundary: one level of copy, shared innards. (This very run is verified in the lesson.)" },
            { text: "[[1, 2, 99, 99], [3, 4]] — appended twice for both names", correct: false, feedback: "One append is one append; sharing means both SEE it, not that it happens twice." },
            { text: "An error — nested lists cannot be copied", correct: false, feedback: "They can; the question is how deep the copy goes (deepcopy for full separation)." },
          ],
          explanation: "Shallow copies duplicate the container, not its contents. Nested mutable items stay shared — and writes through either name land on the one inner object.",
        },
      ],
    },

    // ------------------------------------------------------------- a-03
    {
      slug: "a-03",
      title: "The Call Stack",
      minutes: 30,
      summary:
        "Watch function calls stack up and unwind, frame by frame — the machine's own bookkeeping, made visible.",
      kind: "coding",
      objectives: [
        "Explain what a call frame is and what it holds: parameters, locals, and the return address",
        "Trace a three-deep call chain and say at every moment which frame is on top",
        "Predict which variables exist in which frame — and why a callee cannot see the caller's names",
        "Read a traceback's frame list as a picture of the stack at the moment of the error",
      ],
      why: "When an error explodes in your data pipeline, the first thing Python shows you is a list of frames — function names, file lines, one per call — and the difference between a five-minute fix and an hour of guessing is whether you can read that list as the machine's own diagram of what it was doing. The call stack is also why local variables do not leak between functions (the question every beginner eventually asks), and it is the mental model recursion will stand on in Module C. This lesson makes the invisible bookkeeping visible — once seen, never unseen.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson a-01 (names bind to objects) and lesson a-02 (mutability — argument passing binds parameter names to the caller's objects). From A1: defining and calling functions with parameters and returns.",
        },
        {
          kind: "heading",
          text: "The stack of trays",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The desk of stacked trays",
          text: "Picture a busy reception desk where each active task gets a paper tray, and trays stack: the newest task's tray sits on top, and only the top tray can be worked on. Starting a subtask puts a new tray on top; finishing a task takes its tray off, and the sheet inside tells you exactly where to resume the task underneath. You can read any tray you like to understand the state — but the desk only ever works the top one. That desk is the call stack, and the trays are call frames.",
        },
        {
          kind: "text",
          text: "Precisely: every time Python calls a function, it pushes a **call frame** — a private workspace holding that call's **parameters**, its **local variables**, and the **return address** (the exact line to resume when the call finishes). The currently running frame is the top of the stack. When a function returns, its frame is popped — parameters and locals vanish with it — and execution resumes in the frame below, at the return address. Let us watch it happen, with prints standing where the frames stand:",
        },
        {
          kind: "code",
          title: "A three-deep call chain, traced as it runs",
          lang: "python",
          code: `def area(w, h):
    print("  entering area with w =", w, ", h =", h)
    result = w * h
    print("  area computed", result, "- returning")
    return result

def report(width):
    print(" entering report with width =", width)
    a = area(width, 2)
    print(" report got back", a)
    return a * 10

def main():
    print("main starts")
    total = report(7)
    print("main received", total)

main()`,
          output: `main starts
 entering report with width = 7
  entering area with w = 7 , h = 2
  area computed 14 - returning
 report got back 14
main received 140`,
          outputNote: "Real executed session — python3 3.12. Indentation in the prints mirrors the stack depth: the deeper the call, the further right.",
          explain: [
            "`main` runs first: one frame on the stack, holding `total`'s slot (empty yet).",
            "`report(7)` pushes a second frame — now `width = 7` lives THERE, invisible to `main`.",
            "`area(width, 2)` pushes a third: `w = 7`, `h = 2`, `result` arriving shortly. Three trays; the top one works.",
            "Returns pop in reverse: `area` returns 14 and vanishes (its `w`, `h`, `result` die with the frame); `report` resumes at its return address, multiplies by 10; `main` receives 140.",
          ],
        },
        {
          kind: "heading",
          text: "Frames are private — the question this answers",
        },
        {
          kind: "text",
          text: "Why can't a function see the caller's variables? Because names live in *frames*, and a function's code only ever looks in its own frame (plus the globals, which stand outside the whole desk). Each call gets a fresh tray even for the same function — call `area` three times and three different trays pass over the desk, one after another. This is not a limitation to work around; it is what makes functions honest: everything they need arrives as parameters, and everything they produce leaves as returns.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The debugging gift",
          text: "When an error raises, Python photographs the desk: the traceback lists every tray still stacked, top frame first, with the file and line each was executing. Read it bottom-up (oldest call at the bottom) and you get the story of how the machine got there — the most useful paragraph in all of debugging.",
        },
        {
          kind: "visual",
          title: "The stack at the moment area() is computing",
          ascii: `  THE CALL STACK, mid-run (frame per tray):

  ┌─────────────────────────────┐
  │ frame: area(w=7, h=2)       │ ◀─ running (top)
  │   locals: result …          │
  │   returns-to: report, line 4│
  ├─────────────────────────────┤
  │ frame: report(width=7)      │   paused, waiting on area
  │   locals: a (pending)       │
  │   returns-to: main, line 3  │
  ├─────────────────────────────┤
  │ frame: main()               │   paused, waiting on report
  │   locals: total (pending)   │
  └─────────────────────────────┘
        pop order: area → report → main
  (each popped frame takes its locals with it)`,
          caption: "Push on call, pop on return. The return address is the machinery that lets each frame resume exactly where it left off.",
        },
        {
          kind: "heading",
          text: "The same story in one line of arithmetic",
        },
        {
          kind: "text",
          text: "You can even watch the frames' lifetimes in the simplest possible chain — every print arriving exactly when its frame is on top:",
        },
        {
          kind: "code",
          title: "Frames in miniature",
          lang: "python",
          code: `def area(w, h):
    result = w * h
    return result

def report(width):
    a = area(width, 2)
    print("area of", width, "x 2 is", a)

report(7)
print("done")`,
          output: `area of 7 x 2 is 14
done`,
          outputNote: "Real executed session — python3 3.12.",
          explain: [
            "`report(7)` pushes; inside it, `area(7, 2)` pushes; `result = 14` lives only in area's frame.",
            "area returns 14 and pops; `a` in report's frame receives it — `a` is report's own private slot.",
            "`report` prints, returns (nothing), pops; the module level — itself a frame — prints 'done'.",
          ],
        },
        {
          kind: "heading",
          text: "Step by step: reading a traceback as a stack photograph",
        },
        {
          kind: "text",
          text: "Take any error you have met (or make one on purpose: call a function that calls another that divides by zero). Read the traceback bottom-up:",
        },
        {
          kind: "steps",
          title: "The bottom-up drill",
          items: [
            "Find the bottom frame: the module-level line where the chain began — the story's opening move.",
            "Walk upward one frame at a time: each line names a function and the line IT was executing when it asked for help — the calls, in order.",
            "Read the top frame last: the exact place the error raised. That is 'where'; the frames below are 'how it got there'.",
            "Say the story out loud in one sentence: 'main called report, which called clean_rows, which crashed at line 12 dividing by len=0.'",
            "Fix at the level that owns the mistake — not always the top frame: a bad argument often originates frames below the crash.",
          ],
        },
      ],
      terms: [
        { term: "call stack", definition: "The machine's stack of active function calls: push a frame on call, pop it on return. Only the top frame runs." },
        { term: "call frame", definition: "One call's private workspace: its parameters, its local variables, and its return address. Popped — locals and all — when the call returns." },
        { term: "return address", definition: "The exact line recorded in a frame where the caller will resume when this call returns." },
        { term: "local variable", definition: "A name that lives inside one frame; invisible to every other frame and destroyed when the frame pops." },
        { term: "traceback", definition: "Python's photograph of the call stack at the moment an error raised: the frame list, top (crash) first, oldest call at the bottom." },
      ],
      mistakes: [
        {
          mistake: "Trying to read a function's local variable after the call, from the caller.",
          why: "The local lived in the callee's frame, which popped on return — the name no longer exists anywhere.",
          fix: "Return what the caller needs. Functions communicate through parameters in and returns out; that channel is the whole design.",
        },
        {
          mistake: "Reading tracebacks top-down and fixing only the crashing line.",
          why: "The top frame says where the error surfaced; the bad data often originates frames below (a wrong argument passed down the chain).",
          fix: "Read bottom-up, tell the one-sentence story, then fix at the level that owns the mistake.",
        },
        {
          mistake: "Assuming the same function called twice shares its locals between calls.",
          why: "Each call pushes a FRESH frame — two calls to area are two different trays, at different times, with different parameter values.",
          fix: "State that must survive between calls either lives outside (passed in and returned) or belongs to an object (A1's classes) — never in 'leftover' locals.",
        },
        {
          mistake: "Believing deep call chains are inherently bad because 'the stack fills up'.",
          why: "Frames are small and plentiful; ordinary call chains of dozens of frames are healthy. (Unbounded RECURSION is the different, later story — Module C.)",
          fix: "Design call depth for clarity, not for stack thrift; the stack is built for exactly this bookkeeping.",
        },
      ],
      takeaways: [
        "Every call pushes a frame (parameters, locals, return address); every return pops it — its locals die with it.",
        "Only the top frame runs; paused frames wait at their return addresses.",
        "Frames are private: functions see their own locals and their parameters, never the caller's names.",
        "A traceback is the stack photographed at the error: read it bottom-up for the story of how the machine got there.",
        "Calls in, returns out — the honest channel between frames, and the design lesson underneath it.",
      ],
      quiz: [
        {
          id: "a-03-q1",
          prompt: "While `area(7, 2)` is executing inside `report(7)`, called from the module level — where does the name `width` (report's parameter) exist?",
          options: [
            { text: "Everywhere — all active frames share one pool of names", correct: false, feedback: "Frames are private workspaces; that privacy is the design, not an accident." },
            { text: "Only in report's frame, which sits paused on the stack beneath area's running frame", correct: true, feedback: "Exactly: width = 7 lives in report's frame — alive, intact, invisible to area — until report pops." },
            { text: "Nowhere until area returns", correct: false, feedback: "Paused frames keep their locals the whole time they wait; they are on the stack, not deleted." },
            { text: "In the module-level frame, which owns all names", correct: false, feedback: "The module level is itself a frame; it holds only its own names." },
          ],
          explanation: "Each name lives in exactly one frame. Paused frames hold their locals frozen; only the running frame's code can look names up.",
        },
        {
          id: "a-03-q2",
          prompt: "What happens to a function's local variables when it returns?",
          options: [
            { text: "They are copied to the caller's frame for later use", correct: false, feedback: "Nothing is copied out except the return value — one object, explicitly returned." },
            { text: "They vanish with the popped frame — which is why callers must capture what they need via the return", correct: true, feedback: "Right: pop the tray, lose the paperwork. The return value is the one thing that rides the pop downward." },
            { text: "They move to the globals for safekeeping", correct: false, feedback: "Locals never migrate; that would make every call pollute the module level." },
            { text: "They stay in a suspended frame until the same function is called again", correct: false, feedback: "A second call builds a FRESH frame — no connection to the old one's locals." },
          ],
          explanation: "Frames are mortal: return pops them and their locals with them. Parameters in, return out — the whole interface.",
        },
        {
          id: "a-03-q3",
          prompt: "An error raises three calls deep. Reading the traceback bottom-up tells you…",
          options: [
            { text: "The order the frames were pushed — the story of how execution reached the crash", correct: true, feedback: "Exactly: bottom frame is the opening call, each line above is the next call, and the top frame is where it raised. A stack photograph, read in push order." },
            { text: "The order in which to fix the lines, top to bottom", correct: false, feedback: "It is a record of how the machine got there, not a repair order — diagnosis first." },
            { text: "Which frame is currently running", correct: false, feedback: "The error already stopped execution; no frame is running. The top of the traceback says where it STOPPED." },
            { text: "The memory address of each frame", correct: false, feedback: "No addresses — names, files, and lines; the useful story, not the internals." },
          ],
          explanation: "Bottom-up is push order: the call chain as it stacked. That story — not just the crashing line — is what locates the level that owns the mistake.",
        },
      ],
    },

    // ------------------------------------------------------------- a-04
    {
      slug: "a-04",
      title: "Tracing Programs by Hand",
      minutes: 30,
      summary:
        "Execute code on paper to build unshakeable mental models — the state table discipline that makes the machine predictable.",
      kind: "coding",
      objectives: [
        "Execute a short program by hand with a state table: one row per step, tracking the line, the frame, and every name's binding",
        "Predict a program's exact printed output before running it, and reconcile every difference honestly",
        "Apply the three rules of the trace: assignments rebind, mutations write on objects, calls push frames",
        "Use paper traces as a debugging tool when the machine's answer makes no sense",
      ],
      why: "The machine never makes mistakes; it executes what you wrote, not what you meant. When the two differ, the fastest debugger you own is a pencil: step through the code by hand, writing down what each line does to the state, and the place where your belief and the paper diverge is the bug. Hand-tracing is also how this course's ideas stop being facts you nod at and become mechanics you can run in your head — every later module (Big-O counts, recursion trees, reference diagrams) is this lesson's discipline wearing new clothes.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons a-01 (names bind to objects), a-02 (mutability — the three moves), and a-03 (frames and the call stack). This lesson is those three, executed slowly, on paper, by you.",
        },
        {
          kind: "heading",
          text: "The pilot's checklist",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Fly the plane on paper first",
          text: "Student pilots rehearse flights in a chair on the ground: touch the throttle, say the callout, move the chart, out loud, in order — because in the air there is no time to build the sequence, only to run it. Tracing a program is the chair on the ground: every line a control, every name a gauge, every step said out loud and written down. Slow, deliberate, unglamorous — and the reason the real flight holds no surprises.",
        },
        {
          kind: "heading",
          text: "The state table",
        },
        {
          kind: "text",
          text: "The tool is a table with one row per executed step. Three columns earn their keep: **the line** (which line just ran), **the move** (rebind, mutate, or call/return), and **the state** (what each name in the current frame points at, plus what has printed so far). On paper you write it free-form; what matters is that every step updates it — no skipping 'obvious' lines, because the bug is always in an obvious line.",
        },
        {
          kind: "table",
          title: "The three moves of every line you will ever trace",
          headers: ["You see", "The move", "You write in the state"],
          rows: [
            ["`x = …` (any assignment, incl. `for` loop variable)", "REBIND the name on the left", "x now points at the new object; the old one is simply unreferenced from x"],
            ["`.append(…)`, `.sort()`, `[i] = …`, `.update(…)`", "MUTATE the object the name points at", "every name for that object sees the change — update them all in your head"],
            ["a call / a return", "PUSH a frame / POP it", "new frame with parameters bound; on return, the value lands where the call happened"],
          ],
          caption: "Three moves — a-01, a-02 and a-03 reduced to table rows. Every line of Python is one of these.",
        },
        {
          kind: "heading",
          text: "A full trace, worked",
        },
        {
          kind: "text",
          text: "Here is the program we will fly on paper — small enough to trace completely, rich enough to use all three moves. Predict its output BEFORE reading the trace below it. Then check your prediction against the machine's own verified answer:",
        },
        {
          kind: "code",
          title: "The exercise — predict these two prints",
          lang: "python",
          code: `def scale(values, factor):
    out = []
    for n in values:
        out.append(n * factor)
    return out

data = [3, 1, 2]
top = scale(data, 10)
top.append(sum(top))
print(top)
print(data)`,
          output: `[30, 10, 20, 60]
[3, 1, 2]`,
          outputNote: "Real executed session — python3 3.12. Predict first, then compare — the trace below explains every line of this answer.",
          explain: [
            "`data` stays `[3, 1, 2]` — scale never mutated it: `out` is a new list, and `n * factor` computes new ints.",
            "`top` is the new list: `[30, 10, 20]`, then `append(sum(top))` mutates it to add 60 — sum computed BEFORE the append completes... trace it carefully below.",
          ],
        },
        {
          kind: "table",
          title: "The state table, line by line",
          headers: ["Step", "Line (move)", "State after the step"],
          rows: [
            ["1", "def scale(…) — definition (no move)", "function object exists; nothing else bound yet"],
            ["2", "data = [3, 1, 2] (rebind)", "data → [3, 1, 2]"],
            ["3", "top = scale(data, 10) (CALL — push frame)", "frame: values → data's list, factor → 10"],
            ["4", "out = [] (rebind, in frame)", "frame: out → [] (a NEW list)"],
            ["5", "for n in values — n = 3 (rebind)", "frame: n → 3"],
            ["6", "out.append(30) (MUTATE out)", "frame: out → [30]"],
            ["7–10", "loop: n = 1 then 2, appends 10, 20", "frame: out → [30, 10, 20]"],
            ["11", "return out (POP — value flows down)", "frame gone; top → [30, 10, 20]"],
            ["12", "top.append(sum(top)) — sum computes 60 from [30,10,20] FIRST, then the append mutates", "top → [30, 10, 20, 60]; data untouched"],
            ["13", "print(top)", "prints [30, 10, 20, 60]"],
            ["14", "print(data)", "prints [3, 1, 2] — scale was honest"],
          ],
          caption: "Fourteen steps, three moves, zero magic. The discipline: every line gets a row, every row updates the state.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one rule that makes tracing work",
          text: "Write EVERY step, including the ones you are sure of. The bug you are hunting lives in a line you considered too obvious to write down. Tracing works precisely because it refuses to let anything be obvious.",
        },
        {
          kind: "heading",
          text: "The trap every tracer meets: mutation in a function",
        },
        {
          kind: "text",
          text: "Here is the second flight — this one hiding a-02's classic. Predict the single printed line, then trace, then verify:",
        },
        {
          kind: "code",
          title: "Predict — then trace with the three moves",
          lang: "python",
          code: `def bump(x):
    x = x + 1
    return x

def grow(items):
    items.append(len(items))

n = 5
n = bump(n)

nums = [1]
grow(nums)
grow(nums)

print(n, nums)`,
          output: `6 [1, 1, 2]`,
          outputNote: "Real executed session — python3 3.12. The trace explains the second half of the line — if you predicted [1, 2], the bug was a-02's, and the paper just caught it.",
          explain: [
            "bump: REBIND only — x = x + 1 binds the FRAME's x to a new 6; the caller's n receives it via return. n prints 6.",
            "grow: MUTATION — items points at the caller's nums, so append writes on the shared object. First call appends len 1 → [1, 1]; second appends len 2 → [1, 1, 2].",
            "Same shape of function, opposite effect — and the state table keeps them straight where guessing does not.",
          ],
        },
        {
          kind: "heading",
          text: "Step by step: your own trace, start to finish",
        },
        {
          kind: "steps",
          title: "The discipline, as a drill",
          items: [
            "Choose a program of 8–15 lines that puzzles you (or take the exercise above and rewrite it with different numbers).",
            "PREDICT first: write the exact output you expect, dated, before any tracing. The prediction is the experiment.",
            "Draw the table: columns for line/move/state; a separate boxed area for each frame (label it with the function name).",
            "Execute one line at a time. Say the move out loud — 'rebind n', 'mutate items', 'push frame' — then write the state change. No skipping.",
            "When a call happens, physically draw the new frame's box, bind its parameters, and continue there; on return, cross the box out and carry the value down.",
            "At the end, compare the table's final state against the machine: run it. Every difference is a lesson — mark which of the three moves you misjudged.",
            "Repeat on the next puzzle. Three honest traces and the moves become reflex; that reflex is the whole reward.",
          ],
        },
        {
          kind: "heading",
          text: "Where hand-tracing shows up in working life",
        },
        {
          kind: "text",
          text: "No professional traces every program — the machine is faster at being itself. But when a pipeline prints a number you cannot justify, when a fix 'should work' and does not, when a code review turns on what a tricky line really does — the fastest reliable tool is a two-minute paper trace of the suspicious span. In interviews for data roles, 'predict what this prints' questions are exactly this lesson; in production, so is every hard bug.",
        },
      ],
      terms: [
        { term: "state table", definition: "The tracer's grid: one row per executed step, recording the line, the move (rebind/mutate/call), and every name's binding in the current frame." },
        { term: "trace", definition: "A complete by-hand execution of a program: every line, every state change, written down — no skipped 'obvious' steps." },
        { term: "prediction", definition: "The written guess at a program's output, made BEFORE tracing or running. The comparison of prediction to reality is where learning happens." },
        { term: "reconciliation", definition: "The step after running: for each difference between prediction and output, name which of the three moves you misjudged." },
      ],
      mistakes: [
        {
          mistake: "Skipping lines that look obvious ('it's just an assignment').",
          why: "Bugs live disproportionately in lines considered too simple to check — precisely because nobody checks them.",
          fix: "The discipline is unconditional: every line gets a row. Obvious is what the bug is counting on.",
        },
        {
          mistake: "Tracing with your beliefs instead of the three moves.",
          why: "'x should be 6 by now' is a hope; the table only accepts 'rebind x to the object returned by…'.",
          fix: "Write the move, then the state. Beliefs predict; moves compute.",
        },
        {
          mistake: "Losing track of which frame you are in during a call.",
          why: "Names with the same text (x in caller and callee) are different bindings in different frames — mixing them corrupts the whole trace.",
          fix: "One boxed area per frame, labeled; cross it out on pop. The paper mirrors the stack.",
        },
        {
          mistake: "Running the code first, then 'predicting' the verified output.",
          why: "That is copying, not predicting — the experiment is ruined and no misconception gets surfaced.",
          fix: "Prediction first, in writing, dated. Then run, then reconcile. The discomfort of a wrong prediction is the lesson working.",
        },
      ],
      takeaways: [
        "Hand-tracing is the chair-flight: every line gets a state-table row — line, move, state — with nothing skipped.",
        "Every line is one of three moves: rebind (tag moves), mutate (object changes, all names see it), call/return (frame pushes and pops).",
        "Predict in writing BEFORE running; reconcile every difference by naming the move you misjudged.",
        "Draw one box per frame and cross it out on return — the paper mirrors the call stack.",
        "Two minutes of tracing beats an hour of guessing whenever the machine's answer makes no sense.",
      ],
      quiz: [
        {
          id: "a-04-q1",
          prompt: "In the traced program, why did `data` print `[3, 1, 2]` and not `[30, 10, 20]`?",
          options: [
            { text: "Because scale made a shallow copy of data", correct: false, feedback: "scale made no copy of data at all — it built a DIFFERENT new list (out) and left data untouched." },
            { text: "Because every change happened by rebinding or on out's own object: n * factor computed new ints into the new list out — data was only read, never mutated", correct: true, feedback: "Exactly: the trace shows zero mutation moves touching data's object. Honest functions read inputs and return new results." },
            { text: "Because lists protect themselves from functions", correct: false, feedback: "No such protection exists — grow() in this same lesson proves mutation through a parameter is perfectly possible." },
            { text: "Because `for n in values` copies values", correct: false, feedback: "The loop reads values' items one at a time; reading never writes." },
          ],
          explanation: "The trace's moves answer it: appends landed on out, factor multiplication computed new ints, and no line ever mutated data's object. Reading is not writing.",
        },
        {
          id: "a-04-q2",
          prompt: "What are the three moves every traced line can be, as this course defines them?",
          options: [
            { text: "Print, input, and loop", correct: false, feedback: "Those are statement kinds, not state effects — and print is the least of the three that matter." },
            { text: "Rebind a name, mutate an object, or push/pop a call frame", correct: true, feedback: "Correct — a-01, a-02 and a-03 as table rows. Every line of Python is one of these three." },
            { text: "Compile, interpret, and execute", correct: false, feedback: "Pipeline stages of the whole program, not per-line state changes." },
            { text: "Import, define, and call", correct: false, feedback: "One of these is close (call), but definitions and imports do not cover mutation and rebinding." },
          ],
          explanation: "Rebind (tag moves), mutate (object changes), call/return (frames push and pop). Every trace row is one of these — which is why three lessons reduce to one table.",
        },
        {
          id: "a-04-q3",
          prompt: "Your prediction said `[1, 2]`; the machine printed `[1, 1, 2]` for the grow(nums) program. What is the proper next step in the discipline?",
          options: [
            { text: "Change the code until it prints [1, 2]", correct: false, feedback: "The code was correct; the prediction was the experiment's subject. Changing the program to match a guess inverts the whole method." },
            { text: "Reconcile: trace the grow calls, find that append used len(items) — a MUTATION on the shared object — and name the move you misjudged", correct: true, feedback: "Exactly: reconciliation converts a wrong prediction into a named misconception (here: forgetting the argument was the caller's object, and that len grows each call)." },
            { text: "Assume the machine is wrong and re-run", correct: false, feedback: "The machine never makes mistakes; it executes what was written. Re-running prints the same truth." },
            { text: "Memorize this exact program's answer", correct: false, feedback: "One program's answer is trivia; the three moves are the transferable skill." },
          ],
          explanation: "Prediction → run → reconcile: the difference is the lesson. Here the misjudged move was mutation-through-argument — a-02's lesson, now personally owned.",
        },
      ],
    },
  ],
  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "a-b1",
      tier: "beginner",
      title: "Name that move",
      prompt:
        "For each line, name THE MOVE it performs on program state — rebind, mutate, or call/return — and in one sentence what changes: (1) `total = sum(rows)` (2) `rows.append(total)` (3) `total = total * 2` (4) `report = format(rows)` (5) `rows[0] = 99`. Then answer: in which of the five lines could a DIFFERENT name for the same object be affected without ever appearing on the line?",
      hint: "Ask of each line: does a tag move, does an object change, or does a frame come and go? Beware line 1 — it holds two moves if you look closely enough, and line 5 is the sneakiest of all.",
      solution: `(1) total = sum(rows) — CALL then REBIND: sum's frame pushes
    and pops, and the name total is bound to the returned object.
    (Two moves, one line — assignments of calls always are.)
(2) rows.append(total) — MUTATE: the list object rows points at
    gains an item. Every other name for that list sees it.
(3) total = total * 2 — REBIND (a new int is computed; ints cannot
    be mutated); the old object is simply left behind.
(4) report = format(rows) — CALL then REBIND, exactly like (1).
(5) rows[0] = 99 — MUTATE, wearing a disguise: item assignment
    writes INTO the object — no tag moves, and every alias sees it.

The alias question: lines (2) and (5) — mutations. If a second name
points at the same list, that name's 'contents' changed although it
appears nowhere in the line. That invisibility is the entire danger
of shared mutable state (lesson a-01's surprise-mutation story).`,
      concepts: ["rebind", "mutate", "call frames", "item assignment"],
    },
    {
      id: "a-b2",
      tier: "beginner",
      title: "The += that wasn't a copy",
      prompt:
        "Predict BOTH printed lines before running — exactly, including the True/False. Then run and reconcile: the two lines differ by one character (`+=` versus `= … +`), and that character decides whether an object is shared. Explain the difference in terms of the three moves.",
      hint: "`+=` on a list is an IN-PLACE extend (a mutation); `x = x + […]` builds a NEW list and rebinds. One writes on the shared chalkboard; the other moves a tag.",
      starter: `left = [1, 2, 3]
right = left
right += [4]
print(left is right, left)
right = right + [5]
print(left is right, left)`,
      solution: `Line 1: True [1, 2, 3, 4]
  right += [4] is list-extend IN PLACE: a MUTATION of the one shared
  object. Both names still point at it (is → True), and both see
  the 4 that arrived.

Line 2: False [1, 2, 3, 4]
  right = right + [5] builds a NEW list and REBINDS right to it.
  The tag moved; the original object (still left's) is untouched —
  left keeps [1, 2, 3, 4] and is now says False: two objects.

One character of syntax, two different moves — mutation versus
rebinding — and every aliasing surprise in real code sits in that
gap.`,
      expectedOutput: `True [1, 2, 3, 4]
False [1, 2, 3, 4]`,
      concepts: ["+ vs +=", "mutation", "rebinding", "predict-output"],
    },
    {
      id: "a-b3",
      tier: "beginner",
      title: "Debug the identity check",
      prompt:
        "A teammate wrote a duplicate detector that keeps flagging fresh copies as 'same list'. Line and fix the one wrong operator, and say in one sentence what the fixed line then correctly tests.\n\nThe buggy core: `if snapshot is original: print('duplicate!')` — run after `snapshot = list(original)`. The detector prints 'duplicate!' even though snapshot is a genuine copy. Find why the check is wrong (what does it ACTUALLY test?), and what check the teammate almost certainly meant to write.",
      hint: "The snippet has no syntax error and no exception — it prints a verdict from the wrong QUESTION. Which operator asks 'same object' and which asks 'same contents'?",
      solution: `The bug is a question mismatch, not a crash. 'is' tests IDENTITY
(same object); after snapshot = list(original) there are two
objects, so 'snapshot is original' is False... but the teammate
wrote the check to fire on identity while MEANING equal contents —
inverted or misapplied, the operator cannot be repaired by
expectations: is answers a different question than the one asked.

What the code almost certainly meant: compare CONTENTS —

    if snapshot == original:
        print('same contents!')

== on two lists asks element-by-element equality — the right
question for a duplicate detector. Keep 'is' for aliasing hunts:
same-object questions, where == would be fooled by equal-but-
separate lists (lesson a-01's two-tools rule).`,
      concepts: ["is vs ==", "identity", "equality", "debug"],
    },
    // ----- intermediate (application) -----
    {
      id: "a-i1",
      tier: "intermediate",
      title: "The safe handoff",
      prompt:
        "`add_totals(rows)` below is a mutation trap: it appends the running total onto the CALLER'S list and returns nothing, so `data` silently gains a row and `result` is None. Rewrite the function so it returns a NEW list with the total appended and never touches the caller's data — without editing the last four lines. The final two prints must produce exactly the target output.",
      hint: "Two honest tools from a-02: build-and-return (`rows + [sum(rows)]`) or copy-then-mutate (`out = list(rows); out.append(...)`). The caller's list must come back exactly as it went in.",
      starter: `def add_totals(rows):
    rows.append(sum(rows))     # <- mutates the caller's list; returns None

data = [10, 20, 30]
result = add_totals(data)
print(data)
print(result)`,
      solution: `def add_totals(rows):
    return rows + [sum(rows)]

data = [10, 20, 30]
result = add_totals(data)
print(data)
print(result)

Why it works: rows + [sum(rows)] builds a NEW list (the + operator
always does), leaving the caller's object untouched; the return
carries the new list down to result. data prints [10, 20, 30] —
safe — and result prints [10, 20, 30, 60].

The copy-then-mutate twin is equally honest:
    out = list(rows)
    out.append(sum(rows))
    return out
Both are 'pure' functions: arguments in, new value out, no side
effects on the caller — the default worth having unless mutation is
the announced design (a-02's naming rule).`,
      expectedOutput: `[10, 20, 30]
[10, 20, 30, 60]`,
      concepts: ["pure function", "build and return", "safe handoff"],
    },
    {
      id: "a-i2",
      tier: "intermediate",
      title: "One line, three names affected",
      prompt:
        "Predict the exact single printed line BEFORE running. Then run it, and reconcile with a state table: track x, y, and the shared object through the call. The final answer hinges on two facts — what mix returns, and what append does to whom.",
      hint: "Trace the moves: the call pushes a frame with a bound to x's object; a.append MUTATES that shared object; the return rebinds y... to which object, exactly? And what does that make `x is y`?",
      starter: `def mix(a, b):
    a.append(b)
    return a

x = [1]
y = mix(x, 2)
y.append(3)
print(x is y, x)`,
      solution: `Printed line: True [1, 2, 3]

The trace:
  x = [1]              rebind: x → a fresh list
  y = mix(x, 2)        CALL: frame pushes with a → x's object, b → 2
      a.append(b)      MUTATE: the shared list becomes [1, 2]
      return a         POP: y is bound to... the SAME object a
                       pointed at — which is x's object!
  y.append(3)          MUTATE the shared object again: [1, 2, 3]
  print(x is y, x)     True — one object, two names — [1, 2, 3]

The subtle sentence: a function that returns its own (mutable)
argument returns the caller's object, chaining the caller into
every later mutation through the new name. Built-ins avoid this on
purpose: sorted(rows) NEVER returns your list — it returns a new
one (lesson a-02's pair).`,
      expectedOutput: `True [1, 2, 3]`,
      concepts: ["returning arguments", "chained aliasing", "predict-output"],
    },
    {
      id: "a-i3",
      tier: "intermediate",
      title: "Frames on paper",
      prompt:
        "Below is a four-function program. WITHOUT running it, draw the call stack at the moment `normalize` is executing inside its second loop iteration: every frame, its parameters, its locals so far, and its return address. Then write the program's exact printed output. Run only after both are written, and reconcile any difference by naming the misjudged move.",
      hint: "One boxed area per frame, labeled with the function name (a-04's drill). Module level is itself a frame. The output question hinges on whether normalize mutates or returns-new.",
      starter: `def normalize(values, floor):
    out = []
    for v in values:
        if v >= floor:
            out.append(v)
    return out

def summarize(readings):
    kept = normalize(readings, 18)
    print("kept:", kept)
    return max(kept), len(kept)

raw = [21, 15, 24, 19, 17, 25]
best, count = summarize(raw)
print(best, count)
print(raw)`,
      solution: `THE STACK at normalize's second kept iteration (v = 24):

  ┌─ frame: normalize(values → raw's list, floor → 18) ── running
  │    locals: out → [21], v → 24
  │    returns-to: summarize, line 'kept = …'
  ├─ frame: summarize(readings → raw's list)
  │    locals: kept (pending), best/count (pending)
  │    returns-to: module, line 'best, count = …'
  └─ frame: module
       locals: raw → [21, 15, 24, 19, 17, 25]

Printed output (verified):
kept: [21, 24, 19, 25]
25 4
[21, 15, 24, 19, 17, 25]

The reconciliation hook: raw prints UNCHANGED — normalize builds
'out' and returns it (a pure function); nothing mutated the
caller's list. Readers who predicted a filtered raw misjudged the
move as mutation when it was build-and-return.`,
      expectedOutput: `kept: [21, 24, 19, 25]
25 4
[21, 15, 24, 19, 17, 25]`,
      concepts: ["call stack drawing", "frames", "pure function", "predict-output"],
    },
    // ----- advanced (transfer / design) -----
    {
      id: "a-a1",
      tier: "advanced",
      title: "Design review: the shared cache",
      prompt:
        "A data team's dashboard loads a big `records` list once, then passes it to three helpers: `clean(records)` (calls records.remove(...) on bad rows), `chart(records)` (reads only), and `export(records)` (calls records.sort() so the export is ordered). Bug reports arrive: the chart sometimes shows rows missing that the export shows, and the export's row order differs week to week. Write the review: name each function's move on shared state, the observed bug each causes, and the fix — including which helper is innocent and why its innocence is a design choice, not luck.",
      hint: "Map each helper to its move: remove() and sort() are mutations (write on the one shared object); reading is not. Then ask: in what ORDER do the calls run, and who sees the object after whom? The fixes are a-02's: copy or restructure — but say which, and where.",
      solution: `REVIEW — three helpers, two mutations, one order-dependent bug
cluster:

1. clean(records) — records.remove(...) is a MUTATION of the shared
   list. Every later reader (chart, export) sees rows deleted.
   OBSERVED BUG: chart missing rows — it ran after clean.

2. export(records) — records.sort() is a MUTATION that REORDERS the
   one shared list in place. OBSERVED BUG: week-to-week order
   differences — whoever runs first decides the order everyone
   else sees. (sort() returns None; sorted() is the non-mutating
   twin the code meant.)

3. chart(records) — reads only: NO move on shared state. INNOCENT.
   But note: its innocence is a design choice — it reads through
   the shared name without writing, which is exactly what 'pure
   reader' functions should do. The bug cluster is that its
   colleagues do not hold the same discipline.

THE FIX (a-02's craft, applied at the right places):
  - clean: return a new list (build-and-return), or if in-place is
    genuinely wanted, rename it clean_in_place and CALL IT LAST.
  - export: use ordered = sorted(records) — never sort() on shared
    data. One character of change, the whole class of order bugs
    gone.
  - chart: keep as-is; it is the pattern the other two should
    follow.

DESIGN RULE the team writes down: shared mutable data is read-only
by convention; anyone wanting a different shape builds and returns
it. Mutation of shared state requires a name that announces it.`,
      concepts: ["design review", "shared state", "sort vs sorted", "conventions"],
    },
    {
      id: "a-a2",
      tier: "advanced",
      title: "The hardest ten lines in the module",
      prompt:
        "Write your OWN 'predict-what-this-prints' puzzle for the next cohort: exactly ten lines or fewer, using at least one aliasing fact, one mutation, one rebinding, and one call — and NO prints before the final line. The output must be something a careful tracer CAN derive but a guesser WILL get wrong. Submit the program, its verified output, the state table that derives it, and one sentence naming the trap you set.",
      hint: "Steal patterns from this module honestly: += versus = … +, a function returning its own argument, an append inside a loop that reads the growing list. Verify your output by RUNNING it — an invented output in a puzzle is the worst possible authoring failure.",
      solution: `A strong submission (this one is verified — run it):

    def keep_adding(target):
        target.append(len(target))
        return target

    a = [7]
    b = keep_adding(a)
    b += [b[0]]
    a = [0]
    print(a is b, b)

Verified output:
    False [7, 1, 7]

The state table that derives it:
  a = [7]                rebind: a → [7]
  b = keep_adding(a)     call: target → a's object
      target.append(1)   mutate shared: [7, 1]
      return target      pop: b → THE SAME object
  b += [b[0]]            mutate in place: [7, 1, 7] (b[0] is 7)
  a = [0]                rebind: a moves to a NEW list
  print(a is b, b)       False — a moved; b kept the old object

The trap I set: 'a = [0]' looks like it changes the shared list's
contents; it MOVES THE TAG. The guesser prints True [0]; the
tracer prints False [7, 1, 7]. The two-different-moves lesson in
one final line — a-01, a-02 and a-03 all required.`,
      concepts: ["puzzle authorship", "rebinding vs mutation", "verified outputs"],
    },
  ],
  assessment: [
    {
      id: "a-as-1",
      prompt: "In Python's memory model, a name is best described as…",
      options: [
        { text: "A box that contains a value", correct: false, feedback: "The box picture fails the moment two names change together — the label/warehouse picture explains that exactly." },
        { text: "A reference bound to an object — assignment points the name at a value without copying anything", correct: true, feedback: "Exactly lesson a-01: names are tags; objects are the things; assignment ties one to the other." },
        { text: "A copy of a value the interpreter keeps for fast access", correct: false, feedback: "No copy is made at assignment — that is the misconception this module exists to remove." },
        { text: "A reserved region of memory sized to the value", correct: false, feedback: "The OBJECT occupies memory; the name is a binding, not a region." },
      ],
      explanation: "Names bind to objects. Every aliasing surprise and every copy decision in this module follows from that one sentence.",
    },
    {
      id: "a-as-2",
      prompt: "`temps = [21, 24]` then `readings = temps` then `readings.append(25)` — what does `temps` print?",
      options: [
        { text: "[21, 24] — assignment protected the original", correct: false, feedback: "Assignment protects nothing: no copy was made." },
        { text: "[21, 24, 25] — both names point at the one list that was just mutated", correct: true, feedback: "Correct — one object, two names; the append changed the shared thing." },
        { text: "An error: cannot append through an alias", correct: false, feedback: "Aliasing is fully legal; its silence is the danger." },
        { text: "[21, 24, 25] but only until temps is next assigned", correct: false, feedback: "The change is in the object, not in any name — it persists as long as the object does." },
      ],
      explanation: "readings = temps binds a second name to the same object. Mutation through either name is visible through both — a-01's five-line demonstration, exactly.",
    },
    {
      id: "a-as-3",
      prompt: "Which operator answers 'do these two names point at the SAME object?'",
      options: [
        { text: "==", correct: false, feedback: "== asks equal CONTENTS — two separate but identical lists answer True." },
        { text: "is", correct: true, feedback: "Correct — identity, the aliasing hunter's one tool. (== is equality: a different, also-legitimate question.)" },
        { text: "=", correct: false, feedback: "That is assignment — it MAKES bindings, it does not test them." },
        { text: "id() is not needed but isinstance() is", correct: false, feedback: "isinstance asks about TYPE, a third question entirely." },
      ],
      explanation: "is tests identity; == tests equality. Aliasing diagnoses need identity.",
    },
    {
      id: "a-as-4",
      prompt: "`x = 42; y = x; x = 43` — y still prints 42 because…",
      options: [
        { text: "Numbers copy on assignment", correct: false, feedback: "No copy occurred; nothing about integers requires one." },
        { text: "x = 43 REBINDS x to a new object — numbers cannot be mutated — so y's binding to 42 is untouched", correct: true, feedback: "Exactly: the tag moved; the objects (42, 43) never changed. Contrast the list case, where mutation changes what every name sees." },
        { text: "y is evaluated before x in every program", correct: false, feedback: "Order of evaluation is irrelevant; binding mechanics are the whole story." },
        { text: "Integers live in a special immutable namespace", correct: false, feedback: "There is one namespace concept here — frames of bindings — and integers are objects in it like everything else." },
      ],
      explanation: "Rebinding moves one tag; mutation changes one shared object. Numbers only ever get the first move; lists get both.",
    },
    {
      id: "a-as-5",
      prompt: "Which statement about function arguments is TRUE?",
      options: [
        { text: "Python copies mutable arguments so callers are safe", correct: false, feedback: "No copy is ever made at a call — parameters are bound to the caller's objects." },
        { text: "A parameter binds to the caller's object, so an in-place method (append, sort, update) changes the caller's data — immutable arguments (ints, strings, tuples) cannot be changed at all", correct: true, feedback: "Exactly the mutability gate: calls share objects; what can be written on depends on the object's type." },
        { text: "Functions cannot see their arguments' contents", correct: false, feedback: "Reading is always possible; the question is writing — which mutability decides." },
        { text: "Arguments pass by value for lists and by reference for numbers", correct: false, feedback: "One mechanism for everything: bind parameter names to the caller's objects. The asymmetry is in the TYPES, not the passing." },
      ],
      explanation: "One passing mechanism (bind to the object); two possible fates (mutable: can be written on; immutable: cannot).",
    },
    {
      id: "a-as-6",
      prompt: "`sorted(rows)` versus `rows.sort()` — which leaves `rows` untouched?",
      options: [
        { text: "sorted(rows): builds and returns a NEW ordered list; rows.sort() rewrites rows in place", correct: true, feedback: "The build-and-return twin versus the in-place twin — a-02's cleanest pair." },
        { text: "rows.sort(): it only reports the sorted view", correct: false, feedback: "Backwards: sort() returns None and REWRITES the object — every alias sees the new order." },
        { text: "Neither touches rows", correct: false, feedback: "One of them exists precisely to touch it." },
        { text: "Both copy; sorted() is just the faster copy", correct: false, feedback: "Neither comparison is about speed — they differ in side effects." },
      ],
      explanation: "sorted() = new list, original safe. sort() = in-place mutation, every name sees it. Choosing between them is choosing whether the original order survives.",
    },
    {
      id: "a-as-7",
      prompt: "`grid = [[1, 2], [3, 4]]`; `snap = list(grid)`; `snap[1].append(99)` — what is `grid`?",
      options: [
        { text: "[[1, 2], [3, 4]] — the copy protected it", correct: false, feedback: "The copy protected the OUTER list only; inner lists are shared objects." },
        { text: "[[1, 2], [3, 4, 99]] — snap[1] and grid[1] are the same inner list; the copy was one level deep", correct: true, feedback: "The shallow boundary, exactly as demonstrated in a-02: new outer container, shared inner objects." },
        { text: "[[1, 2, 99], [3, 4, 99]] — mutation reaches all levels", correct: false, feedback: "One append is one append; sharing makes it VISIBLE, not duplicated." },
        { text: "An error — nested lists cannot be appended through copies", correct: false, feedback: "It works silently — that is the danger, not an error." },
      ],
      explanation: "Shallow copies duplicate the container, not its contents. Inner mutables stay shared; writes through any name land on the one inner object.",
    },
    {
      id: "a-as-8",
      prompt: "What does a call frame hold?",
      options: [
        { text: "The function's code, only", correct: false, feedback: "Code is shared by every call of the function; frames hold the per-CALL data." },
        { text: "That call's parameters, its local variables, and the return address", correct: true, feedback: "Exactly the tray's paperwork — and all of it pops away when the call returns." },
        { text: "The caller's variables, so the callee can read them", correct: false, feedback: "Frames are private: a function sees its own bindings, never the caller's — the design, not a gap." },
        { text: "A copy of the module's globals, for safety", correct: false, feedback: "Globals are shared and referenced directly; no per-frame copies exist." },
      ],
      explanation: "Parameters, locals, return address: the per-call workspace. Pushed on call, popped on return, locals dying with it.",
    },
    {
      id: "a-as-9",
      prompt: "While `normalize(values, 18)` runs inside `summarize(raw)` at module level — which name exists in which frame?",
      options: [
        { text: "values and readings both live in every frame", correct: false, feedback: "Names live in exactly one frame each; sharing happens with OBJECTS, not names." },
        { text: "values and floor live in normalize's frame; readings in summarize's; raw in the module frame — three private workspaces, one shared list object behind values and readings and raw", correct: true, feedback: "Exactly: three frames, each with its own names — and the aliasing means values, readings and raw all point at ONE list. Names, frames, objects: the full picture." },
        { text: "values lives in summarize's frame because that is where the argument came from", correct: false, feedback: "The parameter binding is created in the CALLEE's frame at call time — origin does not transfer ownership." },
        { text: "raw is deleted once passed to a function", correct: false, feedback: "Passing binds a parameter; the caller's binding is untouched." },
      ],
      explanation: "Frames hold names privately; aliasing joins frames through OBJECTS, not names. The stack picture plus the tag picture — a-01 and a-03 together.",
    },
    {
      id: "a-as-10",
      prompt: "A traceback from an error three calls deep is best read…",
      options: [
        { text: "Top-down: fix the top line first", correct: false, feedback: "The top frame says WHERE it stopped — the bad data often originates frames below." },
        { text: "Bottom-up: the bottom frame is the opening call, each line above is the next call, and the top frame is where it raised — the stack photograph in push order", correct: true, feedback: "Exactly a-03's drill: the story of how the machine got there, then fix at the level that owns the mistake." },
        { text: "Left to right within each line", correct: false, feedback: "Within-line details are secondary to the frame story." },
        { text: "By counting frames — odd numbers mean your bug", correct: false, feedback: "Depth is not diagnosis; order is." },
      ],
      explanation: "Bottom-up is push order: the call chain as it stacked. That story locates the level that owns the mistake.",
    },
    {
      id: "a-as-11",
      prompt: "In a hand trace, what are the only three moves any line can make?",
      options: [
        { text: "Print, assign, loop", correct: false, feedback: "Loops and prints are syntax shapes; the state effects underneath are the moves that matter." },
        { text: "Rebind a name, mutate an object, or push/pop a call frame", correct: true, feedback: "The module's whole mechanics in one row of the state table — a-01, a-02 and a-03 as verbs." },
        { text: "Import, define, return", correct: false, feedback: "Definitions and imports are setup, not per-line state moves." },
        { text: "Compile, optimize, execute", correct: false, feedback: "That is the interpreter's pipeline, not the tracer's table." },
      ],
      explanation: "Three moves cover every line: tags move, objects change, frames come and go. The state table is those three, written down per step.",
    },
    {
      id: "a-as-12",
      prompt: "Your trace predicted `[1, 2]`; the machine printed `[1, 1, 2]` from a program whose helper does `items.append(len(items))`. The proper reconciliation names which misjudged move?",
      options: [
        { text: "I misjudged a REBINDING — a tag moved that I thought was fixed", correct: false, feedback: "No tag moved inside the helper; the caller's object changed." },
        { text: "I misjudged a MUTATION — the parameter shared the caller's object, and the appended value (the growing length) was computed on the shared thing", correct: true, feedback: "Exactly: append was a mutation through a shared object, and len(items) read the object state AS IT GREW — both halves of the trap are mutation-side." },
        { text: "I misjudged a CALL — a frame popped that should have stayed", correct: false, feedback: "Frames behaved; the object did the changing." },
        { text: "The machine misjudged — it should print [1, 2]", correct: false, feedback: "The machine executes what was written, never what was meant: the prediction was the subject under test." },
      ],
      explanation: "Reconciliation converts a wrong prediction into a named misconception: here, mutation-through-argument plus state-dependent reads — a-02 and a-04 in one trap.",
    },
  ],
  project: {
    title: "The Prediction Ledger",
    brief:
      "Build your own evidence file for this module's mechanics: eight short programs, each designed to expose one of the traps — aliasing, mutation through arguments, += versus = … +, shallow copies, frames. For each program you write a DATED prediction of its exact output, run it, and reconcile every difference by naming the misjudged move. The deliverable is the ledger: programs, predictions, verified outputs, and one-line reconciliations. Wrong predictions are not failures — they are the findings; a ledger with zero surprises means the puzzles were too gentle.",
    requirements: [
      "Eight programs, each ten lines or fewer, covering at minimum: aliasing through assignment, mutation inside a function, rebinding versus mutation (the x = 43 pattern), += versus = … +, a shallow copy boundary, one call-stack trace (two-deep minimum), one pure build-and-return function, and one free-choice trap of your own design",
      "A written, DATED prediction for each program made BEFORE running it — exact expected output, not a description of it",
      "Each program's verified output pasted from a real run (run them; invented outputs are the one unforgivable ledger entry)",
      "A one-line reconciliation for every prediction that missed, naming the misjudged move: rebind, mutate, or call/return",
      "A closing summary: which trap you personally fell for most, and the sentence you would tell a teammate to save them from it",
    ],
    steps: [
      "Set up the ledger (paper or a file): two columns — prediction (dated) and verified — with a reconciliation line under each.",
      "Write programs 1–4 first, each targeting one trap from lessons a-01 and a-02. Keep them tiny: the smaller the program, the harder it is to hide from the move you misjudged.",
      "Predict all four IN WRITING before running any. Then run, paste, reconcile. Do not repair predictions after the fact — the miss is the finding.",
      "Write programs 5–6 for the shallow-copy boundary and a two-deep call trace; predict, run, reconcile. For the trace, include the frame drawing (one box per frame) as the prediction.",
      "Write program 7 as a PURE function (build-and-return) and program 8 as your own trap — invent it, and make it something a guesser gets wrong. Verify by having someone (or future-you, tomorrow) predict it cold.",
      "Write the closing summary: your most-missed trap, named precisely, and the one-sentence advice that would have prevented each miss.",
      "Keep the ledger — Module B's data structures and Module C's recursion will give you eight more programs' worth of material.",
    ],
    starter: `# The Prediction Ledger — starter (one program shown; replicate ×8)

# Program 1 — aliasing through assignment
# PREDICTION (date: ____): ______________________________
data = [1, 2]
twin = data
twin.append(3)
print(data is twin, data)

# VERIFIED OUTPUT (run it, then paste):
# ______________________________
# RECONCILIATION (only if the prediction missed):
# misjudged move: ____  what I believed: ____________

# Program 2 — mutation inside a function      (target: a-02)
# Program 3 — rebinding versus mutation       (the x = 43 pattern)
# Program 4 — += versus = ... +
# Program 5 — the shallow-copy boundary        (nested lists)
# Program 6 — a two-deep call trace            (draw the frames)
# Program 7 — one pure build-and-return function
# Program 8 — your own trap, invented by you

# Closing summary
# - most-missed trap: ______________________
# - the sentence that saves a teammate: ______________________`,
    concepts: ["prediction discipline", "aliasing", "mutation", "rebinding", "shallow copies", "frames", "reconciliation"],
    extension:
      "Trade ledgers with a peer: each of you predicts the other's program 8 cold, in writing, then reconciles. Then co-author a ninth program that combines TWO traps in ten lines — the one nobody in the room gets right cold becomes the group's trophy puzzle.",
  },
};
