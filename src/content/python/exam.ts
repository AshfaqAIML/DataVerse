/**
 * Python End-of-Subject Assessment — the final exam promised by the
 * registry (45 minutes, 30 questions, pass mark 80%).
 *
 * Scope: every part of the course, weighted evenly — Parts A through J
 * each carry three questions, rising from recall (definitions, outputs)
 * through application (which construct, which fix) to transfer
 * (scenarios, forensics, team policy).
 *
 * Question ids: px-1 … px-30.
 */
import type { FinalExam } from "@/lib/finalcourse/types";

export const PYTHON_FINAL_EXAM: FinalExam = {
  title: "Python End-of-Subject Assessment",
  minutes: 45,
  passMark: 80,
  questions: [
    // ----- Part A: getting started (px-1 … px-3) -----
    {
      id: "px-1",
      prompt: "Python is called an *interpreted* language. In practice, that means when you run a script, Python…",
      options: [
        { text: "Translates the whole file to machine code first, then runs that", correct: false, feedback: "That is the compiled-language flow. Python does the opposite: it reads and executes one statement at a time." },
        { text: "Reads and executes your code statement by statement, top to bottom", correct: true, feedback: "Exactly — and that is why an error on line 40 still lets lines 1-39 run first (lesson a-02)." },
        { text: "Sends your file to an online service that returns answers", correct: false, feedback: "Your Python runs locally; nothing needs the network." },
        { text: "Waits until you have written the entire program before checking anything", correct: false, feedback: "It checks each statement as it reaches it — syntax errors surface line by line, not all at once." },
      ],
      explanation: "Interpretation means execute-as-you-read. The proof you saw: a program that prints two lines and then crashes still shows the two prints before the traceback.",
    },
    {
      id: "px-2",
      prompt: "You type `python3` in a terminal and get a `>>>` prompt. What is that, and what is it for?",
      options: [
        { text: "The Python package installer — you type library names to install them", correct: false, feedback: "That would be pip; `>>>` never installs anything." },
        { text: "A shell session where Python is only listening, not executing", correct: false, feedback: "It executes immediately — that is the entire point." },
        { text: "The REPL: an interactive read-evaluate-print loop for trying single statements and seeing results instantly", correct: true, feedback: "Right — lesson a-06's calculator-in-your-pocket: type, Enter, answer (lesson a-06)." },
        { text: "An error state — the interpreter is waiting for a missing file", correct: false, feedback: "It is a normal, healthy prompt, not a fault." },
      ],
      explanation: "The REPL is the fastest laboratory Python gives you: one statement in, one result out. Scripts are for keeping; the REPL is for asking.",
    },
    {
      id: "px-3",
      prompt: "A traceback ends with `NameError: name 'totl' is not defined`. What is the *first* professional move?",
      options: [
        { text: "Reinstall Python — the interpreter is misbehaving", correct: false, feedback: "The interpreter is behaving perfectly: it is telling you the truth about your code." },
        { text: "Read the traceback top to bottom, take the last line as the error type and message, and the line number as where to look", correct: true, feedback: "Exactly the anatomy from lesson a-09: the last line names the disease, the line number names the address." },
        { text: "Delete the line the traceback mentions", correct: false, feedback: "The line is where the error surfaced, not necessarily the mistake itself — the typo may be in the assignment." },
        { text: "Wrap the whole program in a try/except so it cannot crash", correct: false, feedback: "Silencing an error you have not understood converts a loud bug into a quiet one." },
      ],
      explanation: "Errors are Python talking to you: traceback (what happened, in what order), line number (where), final line (what kind, in plain words). Read, then fix — the calm professional loop from lesson a-09.",
    },
    // ----- Part B: programming fundamentals (px-4 … px-6) -----
    {
      id: "px-4",
      prompt: "What do `int(3.99)` and `int(\"3.5\")` respectively do?",
      options: [
        { text: "4 and 3", correct: false, feedback: "Neither rounds up; and strings that are not whole numbers do not convert at all." },
        { text: "3 and raises ValueError", correct: true, feedback: "Correct — float-to-int truncates toward zero; a string must look like a whole int or int() refuses it (lesson b-06)." },
        { text: "4 and 3.5", correct: false, feedback: "No rounding happens, and no float survives an int() call." },
        { text: "Both raise ValueError", correct: false, feedback: "Only the string does — floats convert (by truncation) just fine." },
      ],
      explanation: "Two different rules learned once: int(3.99) is 3 (truncation, not rounding), while int(\"3.5\") crashes because \"3.5\" is not the text of an integer — ValueError.",
    },
    {
      id: "px-5",
      prompt: "A parking meter charges by started hour: 90 minutes is 2 hours. Which expression honestly computes started hours from `minutes`?",
      options: [
        { text: "minutes / 60", correct: false, feedback: "True division gives 1.5 — a fraction of an hour, not a started-hour count." },
        { text: "minutes // 60 + 1", correct: false, feedback: "That adds an hour even when the stay is exact — 60 minutes would bill as 2." },
        { text: "(minutes + 59) // 60", correct: true, feedback: "Exactly the ceiling-by-floor trick: any started hour pushes the numerator past the next multiple of 60." },
        { text: "round(minutes / 60)", correct: false, feedback: "round() rounds to NEAREST — 90 minutes becomes 2 correctly, but 45 minutes becomes 1... and 30 becomes 0. Started means up, not nearest." },
      ],
      explanation: "Floor division and modulo are the started-time toolkit. (minutes + 59) // 60 is the honest started-hour count; minutes % 60 tells you how far into the last hour you are.",
    },
    {
      id: "px-6",
      prompt: "A teammate writes `count = 0` and later `count = \"zero\"`. Python accepts both. Why?",
      options: [
        { text: "Python converted the 0 to a string automatically — same value, new type", correct: false, feedback: "The silent conversion goes the other way in specific cases, and 0 was never preserved here." },
        { text: "Variables are names that can be rebound to any object; Python is dynamically typed, so the name now points at a string", correct: true, feedback: "Right — the name is a label, not a box with a fixed shape (lessons b-01, b-02)." },
        { text: "It is a bug Python tolerates only in scripts, not in functions", correct: false, feedback: "The rule is the same everywhere: names rebind freely." },
        { text: "\"zero\" overwrote the 0 in place inside the variable", correct: false, feedback: "Nothing is overwritten in place — the name is simply re-pointed at a different object." },
      ],
      explanation: "In Python a variable is a name bound to an object. Assignment re-points the name; the type lives on the object, not the name. That freedom is why type confusion is a real beginner trap — and why the traceback says 'str' and 'int' so plainly.",
    },
    // ----- Part C: decision making (px-7 … px-9) -----
    {
      id: "px-7",
      prompt: "In an `if / elif / elif / else` chain, the second elif's condition is True, and so was the first's. What runs?",
      options: [
        { text: "Both matching branches run, in order", correct: false, feedback: "The chain is a single decision, not a sequence of independent ifs." },
        { text: "Only the second elif's branch — the most specific match wins", correct: false, feedback: "There is no 'most specific' contest; the chain stops at its FIRST true condition." },
        { text: "Only the first matching branch — a taken branch skips the rest of the chain", correct: true, feedback: "Exactly — the chain is checked top to bottom and exits at the first truth (lesson c-03)." },
        { text: "The else branch, because two conditions were true", correct: false, feedback: "else only runs when every condition above it was false." },
      ],
      explanation: "An if/elif chain is one decision: conditions are tested in order, the first true one wins, and everything below it is skipped. Order is therefore part of your logic — put the narrow cases first.",
    },
    {
      id: "px-8",
      prompt: "`safe = count != 0 and total / count > 10` runs without a crash when count is 0. Why?",
      options: [
        { text: "Python checks the right side first and caches the division", correct: false, feedback: "Nothing is cached, and the right side is checked LAST." },
        { text: "Division by zero secretly produces 0 in a boolean context", correct: false, feedback: "Division by zero always raises ZeroDivisionError — if it runs." },
        { text: "and short-circuits: with count != 0 already false, Python never evaluates the division at all", correct: true, feedback: "Correct — the crash-or-not proof from lesson c-05: false and anything is false, so the right operand is skipped." },
        { text: "The comparison raises an error that and silently swallows", correct: false, feedback: "and swallows nothing; it merely declines to look at what it does not need." },
      ],
      explanation: "Short-circuit evaluation: and stops at the first false, or stops at the first true. Ordering the cheap guard first is a real production pattern — the division is only ever attempted when it is safe.",
    },
    {
      id: "px-9",
      prompt: "A cinema prices tickets: under 12 half price, 65 and over quarter price, everyone else full price. A first draft checks `age >= 65` first, then `age < 12`. A tester reports a 70-year-old correctly gets the quarter price. What has NOT yet been tested?",
      options: [
        { text: "Nothing — if the oldest customer is priced right, the chain works", correct: false, feedback: "A single true branch proves only itself; every branch boundary needs its own visitor." },
        { text: "The exact boundaries: ages 12, 64, 65 — and crucially the 11-year-old, because the order that works for 70 must also route children before adults", correct: true, feedback: "Right — boundary-value thinking from lesson c-06: test each edge (11/12, 64/65) and each branch." },
        { text: "Only the else branch, because elif chains are ordered", correct: false, feedback: "The else is one of three branches; it is not the only untested one." },
        { text: "The logical operators — they are unrelated to if/elif", correct: false, feedback: "The conditions themselves (comparisons, and/or) are exactly what the boundaries exercise." },
      ],
      explanation: "Decision code is tested branch by branch and edge by edge: one visitor per branch plus the boundary ages on both sides of every cut. Order matters — the first matching branch wins — so the test list must prove the routing, not just one happy path.",
    },
    // ----- Part D: loops (px-10 … px-12) -----
    {
      id: "px-10",
      prompt: "What does the `else` clause of a `for ... else` loop do?",
      options: [
        { text: "Runs after every iteration, like a loop body suffix", correct: false, feedback: "It has nothing to do with individual iterations." },
        { text: "Runs only if the loop never contained a break — i.e. the loop finished all iterations or was empty", correct: true, feedback: "Exactly — lesson d-04's search pattern: else means 'nothing found, no break fired'." },
        { text: "Runs instead of the loop when the iterable is empty", correct: false, feedback: "Close, but too narrow: it also runs after a full, unbroken loop over a NON-empty iterable." },
        { text: "Runs only when the loop raised an error", correct: false, feedback: "Errors are not caught by else clauses; they propagate." },
      ],
      explanation: "for...else reads as 'searched everywhere, broke nowhere': the else suite runs when the loop completed without break. It is the natural 'not found' handler for search loops.",
    },
    {
      id: "px-11",
      prompt: "A while loop that should count guests down from 10 to 1 hangs forever. The body updates a total but never touches the counter. What happened, and what is the fix?",
      options: [
        { text: "The while condition is broken — replace it with True", correct: false, feedback: "The condition was fine; the loop just never got closer to falsifying it." },
        { text: "Classic infinite loop: the loop variable is never updated, so the condition stays true forever — update the counter inside the body (or restructure as a for loop)", correct: true, feedback: "Right — every while needs visible movement toward its exit; lesson d-02's first rule." },
        { text: "Python while loops need a break statement to be legal", correct: false, feedback: "Legal, yes — just dangerous when nothing moves." },
        { text: "The counter must be declared inside the loop", correct: false, feedback: "Re-declaring inside would reset it every pass — a different infinite loop." },
      ],
      explanation: "A while loop runs while its condition holds. If the body changes nothing the condition reads, the condition holds forever. The fix is progress: update the counter each pass — or use a for loop, whose progress Python guarantees.",
    },
    {
      id: "px-12",
      prompt: "Which numbers does `for i in range(1, 10, 2): print(i)` print?",
      options: [
        { text: "1 3 5 7 9", correct: true, feedback: "Correct — start at 1, step 2, stop BEFORE 10: 1, 3, 5, 7, 9 (lesson d-03)." },
        { text: "1 3 5 7 9 10", correct: false, feedback: "The stop value is exclusive — 10 never appears." },
        { text: "1 2 3 4 5 6 7 8 9 10", correct: false, feedback: "That is range(1, 11) — you would be ignoring the step." },
        { text: "2 4 6 8 10", correct: false, feedback: "That starts at 2 — but the start here is 1, and 10 is excluded anyway." },
      ],
      explanation: "range(start, stop, step): begins at start, advances by step, and never reaches stop. Stop-exclusive is the same convention as slicing — one rule, learned twice.",
    },
    // ----- Part E: data structures (px-13 … px-15) -----
    {
      id: "px-13",
      prompt: "`a = [1, 2, 3]` then `b = a`, then `b.append(4)`. What is `a` now, and why?",
      options: [
        { text: "[1, 2, 3] — assignment copies the list", correct: false, feedback: "Assignment copies nothing but the reference; no new list exists." },
        { text: "[1, 2, 3, 4] — b and a are two names for one list, so the append is visible through both", correct: true, feedback: "Exactly the aliasing trap from lesson e-01: one object, two labels." },
        { text: "[1, 2, 3, 4] — because lists sync with each other automatically", correct: false, feedback: "Right answer, wrong reason: there is no syncing, there is only ONE list." },
        { text: "An error — you cannot append through an alias", correct: false, feedback: "Aliases are ordinary names; appending through either is perfectly legal." },
      ],
      explanation: "b = a points both names at the same object. Mutations through either name are visible through both. The independent copy is a[:] or list(a) — lesson e-06 later shows slicing as the aliasing fix.",
    },
    {
      id: "px-14",
      prompt: "`temps` holds 7 values. What does `temps[5:100]` do?",
      options: [
        { text: "Raises IndexError — 100 is far past the end", correct: false, feedback: "Indexing past the end crashes; slicing never does." },
        { text: "Returns the elements from index 5 to the end — silently, without error", correct: true, feedback: "Correct — slices are forgiving: overruns are clamped to the container (lesson e-06)." },
        { text: "Returns all 7 elements, restarting at 0", correct: false, feedback: "Slices never wrap around; the out-of-range part is just empty." },
        { text: "Returns an empty list, because 100 is out of range", correct: false, feedback: "Only the out-of-range PORTION is empty; indices 5 and 6 still deliver their elements." },
      ],
      explanation: "Slicing never crashes on overruns: [start:stop] clamps to what exists. That forgiveness, plus stop-exclusive counting, is what makes slicing safe for chopping data of unknown length.",
    },
    {
      id: "px-15",
      prompt: "You count word frequencies with `freq[word] += 1` and get KeyError on the first word. The course's two fixes are…",
      options: [
        { text: "Initialize every possible word to 0 first, or use a list instead of a dict", correct: false, feedback: "Pre-initializing works but assumes you know the vocabulary; a list loses the by-name lookup entirely." },
        { text: "freq.get(word, 0) + 1 — or a defaultdict-style check — so missing keys read as 0 instead of crashing", correct: true, feedback: "Right — .get() with a default is the course's counting-pattern fix (lesson e-04)." },
        { text: "Wrap the line in try/except KeyError and retry", correct: false, feedback: "It would stop the crash but counts nothing — treating the symptom, not the cause." },
        { text: "Sort the words first; sorted words cannot raise KeyError", correct: false, feedback: "Order has nothing to do with key existence." },
      ],
      explanation: "A dict raises KeyError only on READING a missing key. The counting pattern survives first contact two ways: freq.get(word, 0) + 1, or setdefault-style initialization. The same pattern powers real data analysis.",
    },
    // ----- Part F: functions (px-16 … px-18) -----
    {
      id: "px-16",
      prompt: "Why is `def add_tag(tag, tags=[])` a trap, and what is the repair?",
      options: [
        { text: "Empty lists are not allowed as parameter defaults — use a tuple", correct: false, feedback: "Any expression is allowed; the problem is not legality but WHEN the default is created." },
        { text: "The default list is created once at function definition, then shared across every call that omits it — so tags accumulate between calls. Repair: default to None and build a fresh list inside", correct: true, feedback: "Exactly the mutable-default trap from lesson f-03 — one list, every call." },
        { text: "It is a syntax error in Python 3 — defaults must be constants", correct: false, feedback: "It compiles fine; the damage is silent, which is what makes it a trap." },
        { text: "Nothing is wrong; each call gets its own fresh list automatically", correct: false, feedback: "That is exactly what people ASSUME — and exactly what does not happen." },
      ],
      explanation: "Default values are evaluated once, at def time. An immutable default (number, string, None) is safe because it cannot be mutated; a mutable one is shared state. The idiom: tags=None, then tags = [] if tags is None else tags.",
    },
    {
      id: "px-17",
      prompt: "Inside a function you do `result = compute()` and the function ends without a return statement. Back at the caller, `value = myfunc()` gives value = …",
      options: [
        { text: "The computed result — Python returns the last expression", correct: false, feedback: "Python returns no such thing; without return, there is nothing to hand back." },
        { text: "None — a function with no return (or a bare return) hands back None", correct: true, feedback: "Correct — and the caller must decide what None means (lesson f-04)." },
        { text: "Zero — Python's neutral value", correct: false, feedback: "Python has no automatic neutral; the absent-value object is None." },
        { text: "An error: functions must return something", correct: false, feedback: "Perfectly legal — the surprise is only for the caller who expected data." },
      ],
      explanation: "Every function call returns something: the value after return, or None when no return executes. 'It printed but returned None' is the classic beginner report — printing is not returning.",
    },
    {
      id: "px-18",
      prompt: "A name assigned inside a function vanishes when the function returns. A teammate expects to read it afterwards. What is the honest explanation and the honest fix?",
      options: [
        { text: "The name was deleted by garbage collection — store it globally to protect it", correct: false, feedback: "GC is not the mechanism, and global-everything is the disease, not the cure." },
        { text: "Function-local names live in the call's local scope, which dies with the call. The fix is to RETURN the value and let the caller keep it under their own name", correct: true, feedback: "Exactly — scope is a lifetime, and the return statement is the door out (lesson f-05)." },
        { text: "Names survive only if declared with global inside the function", correct: false, feedback: "True but beside the point: global is for REBINDING an outside name, not the tool for passing results out." },
        { text: "Python functions cannot share data with callers at all", correct: false, feedback: "They share it constantly — through return values and parameters." },
      ],
      explanation: "Each call gets a local namespace; when it returns, that namespace is gone. Data leaves through the return value. Functions that compute communicate by returning; functions that only mutate hidden globals are how codebases rot.",
    },
    // ----- Part G: intermediate python (px-19 … px-21) -----
    {
      id: "px-19",
      prompt: "Why does the course call `with open(path) as f:` *the only right way* to read a file?",
      options: [
        { text: "It is faster than plain open()", correct: false, feedback: "Speed is not the argument; safety is." },
        { text: "The with block closes the file for you — including when an error interrupts the middle of reading", correct: true, feedback: "Right — the context manager guarantees close, even on the path where you never reach an explicit close() (lesson g-03)." },
        { text: "Plain open() is deprecated and will be removed", correct: false, feedback: "It works; it just leaves the closing discipline to you and your error paths." },
        { text: "with reads the whole file into memory at once", correct: false, feedback: "It changes WHO closes the file, not HOW MUCH is read." },
      ],
      explanation: "Every open() needs exactly one close(). Without with, any error between the two leaks the handle. The with statement makes close() unconditional — the same guarantee reappears in Part I as the context-manager protocol.",
    },
    {
      id: "px-20",
      prompt: "A handler list is `except Exception:` first, then `except ValueError:`. A ValueError arrives. What happens, and why is the bare except called a bug in disguise?",
      options: [
        { text: "ValueError matches its own handler — Python picks the most specific class", correct: false, feedback: "Python picks the FIRST matching handler in source order, not the most specific." },
        { text: "The generic Exception handler catches it first, so the specific one is dead code — order handlers specific-first, and catch narrowly", correct: true, feedback: "Exactly — handler order is match order; broad-first starves the specific (lesson g-04)." },
        { text: "Both handlers run, generic first", correct: false, feedback: "Only one handler runs: the first whose type matches." },
        { text: "Nothing runs; errors cannot be caught twice", correct: false, feedback: "They can be listed twice — the first match simply wins." },
      ],
      explanation: "except clauses are tested top to bottom and the first match wins. A broad handler first makes every specific handler below unreachable, and catching Exception hides bugs you needed to see. Specific first; catch only what you can actually handle.",
    },
    {
      id: "px-21",
      prompt: "`squares = [n * n for n in numbers]` is equivalent to which loop?",
      options: [
        { text: "for n in numbers: squares = n * n", correct: false, feedback: "That rebinds a scalar each pass — no list is ever built." },
        { text: "squares = [] ; for n in numbers: squares.append(n * n)", correct: true, feedback: "Exactly — a comprehension is that loop, folded into one expression (lesson g-05)." },
        { text: "for n in numbers: squares[n] = n * n", correct: false, feedback: "Index-assignment into a list that does not exist — and indices are not the values." },
        { text: "while numbers: squares.append(numbers.pop() ** 2)", correct: false, feedback: "That DESTROYS the source list and reverses order — hardly equivalent." },
      ],
      explanation: "A list comprehension is build-list-append loop, said once. Read it as 'collect n*n for every n in numbers'. Same result, one expression, and the intent (transformation) is visible at a glance.",
    },
    // ----- Part H: object-oriented programming (px-22 … px-24) -----
    {
      id: "px-22",
      prompt: "In `class Ticket: def __init__(self, price):` — what is `self`, and what does `__init__` do?",
      options: [
        { text: "self is the class itself; __init__ constructs the class", correct: false, feedback: "The class exists at the class statement; objects are what gets built." },
        { text: "self is the object being built, passed automatically; __init__ runs right after creation to give the object its starting data", correct: true, feedback: "Right — the constructor's one job: starting state, per object (lesson h-03)." },
        { text: "self is a reserved keyword you must declare", correct: false, feedback: "It is a parameter name by convention — the automatic first argument — not a keyword." },
        { text: "__init__ runs before the object exists and creates it", correct: false, feedback: "The object is created first; __init__ then initializes it. Hence the name." },
      ],
      explanation: "Python passes the new object as the first argument automatically; by convention we call it self. __init__ is the initializer: it runs immediately after creation and attaches the object's starting attributes — self.price = price is the pattern.",
    },
    {
      id: "px-23",
      prompt: "`class SilverTicket(Ticket):` overrides `price_with_fee` but the parent's `__init__` still must run. The correct move is…",
      options: [
        { text: "Copy the parent's __init__ code into the child — inheritance means duplication", correct: false, feedback: "Duplication is what inheritance exists to prevent; copied code drifts." },
        { text: "Call super().__init__(...) as the child's first act, then add the child's own setup", correct: true, feedback: "Exactly — super() reaches the parent so its initialization happens exactly once (lesson h-07)." },
        { text: "Nothing — the child gets __init__ automatically, so never mention it", correct: false, feedback: "True only while the child defines no __init__ of its own; the moment it does, the parent's is replaced, not merged." },
        { text: "Instantiate Ticket inside SilverTicket and store it as an attribute", correct: false, feedback: "That is composition — a valid design sometimes, but it makes a SilverTicket HAVE a ticket instead of BE one." },
      ],
      explanation: "Defining __init__ in the child replaces the parent's. The repair is super().__init__(...): run the parent's initialization, then extend. The is-a test tells you inheritance is right; super() makes it honest.",
    },
    {
      id: "px-24",
      prompt: "A checkout loop calls `item.total()` on a mixed list of Physical and Digital items, each class defining total() differently. What makes that work?",
      options: [
        { text: "The list sorts items by type first so the right function is chosen", correct: false, feedback: "No sorting happens — and no type checks either." },
        { text: "Polymorphism: Python looks up total() on each object's own class at call time, so the same message runs different code", correct: true, feedback: "Right — same method name, per-class behavior, chosen per object (lesson h-08)." },
        { text: "Python runs both versions and averages the results", correct: false, feedback: "Only one method runs — the one on the object's actual class." },
        { text: "It works only if both classes inherit from a common parent that defines total()", correct: false, feedback: "A shared parent is good design, not a requirement — duck typing dispatches on presence, not pedigree." },
      ],
      explanation: "item.total() asks each object to do what IT does. The caller writes one line; each class supplies its own meaning. This is polymorphism — the mechanism that lets new classes join an old loop without touching it.",
    },
    // ----- Part I: advanced python (px-25 … px-27) -----
    {
      id: "px-25",
      prompt: "A dataclass needs a list field that starts empty on every instance. Why `tags: list = field(default_factory=list)` and not `tags: list = []`?",
      options: [
        { text: "Dataclasses forbid list literals for style reasons", correct: false, feedback: "They forbid it for correctness, not style — the same mutable-default trap as functions." },
        { text: "A default of [] would be created once at class definition and shared by every instance; default_factory builds a fresh list per instance", correct: true, feedback: "Exactly — the dataclass version of lesson f-03's trap, with the official escape hatch (lesson i-02)." },
        { text: "default_factory validates the list's contents", correct: false, feedback: "It builds an empty list; validation is a different (nonexistent here) feature." },
        { text: "It is required for frozen dataclasses only", correct: false, feedback: "Mutable defaults are wrong for every dataclass, frozen or not." },
      ],
      explanation: "Same rule as function defaults, one layer up: the class-body default is evaluated once. default_factory=list asks for a NEW list each time an instance is born — fresh state per object, the default you actually meant.",
    },
    {
      id: "px-26",
      prompt: "Your script downloads 200 web pages and is slow. Threads are suggested. When do they actually help?",
      options: [
        { text: "Always — threads run Python code in parallel on multiple cores", correct: false, feedback: "The GIL lets only one thread execute Python bytecode at a time — cores are not the issue here." },
        { text: "When the work is I/O-bound — waiting on network or disk. Threads overlap the waiting; CPU-bound Python work does not speed up", correct: true, feedback: "Correct — the honest GIL picture from lesson i-05: threads re-slice waiting, not computing." },
        { text: "Never — Python has no threading support", correct: false, feedback: "threading.Thread and ThreadPoolExecutor are alive and demonstrated in the course." },
        { text: "Only if you rewrite the code in another language", correct: false, feedback: "For CPU-bound work, multiprocessing is the in-Python answer — separate interpreters, separate GILs." },
      ],
      explanation: "The GIL serializes Python bytecode, so threads help where threads wait: network, disk, sleeps. For CPU-bound number-crunching, the escape is multiprocessing — separate processes with separate interpreters. Diagnose I/O-bound vs CPU-bound before choosing.",
    },
    {
      id: "px-27",
      prompt: "A bug was fixed, and the maintainer added a test that reproduces it before merging the fix. What is that test called, and what is it for?",
      options: [
        { text: "A smoke test — proving the program starts at all", correct: false, feedback: "Smoke tests check the basics run; this test pins one specific past bug." },
        { text: "A regression test — it fails if the same bug ever returns, turning a one-time fix into a permanent guarantee", correct: true, feedback: "Exactly — lesson i-07's story: the test that keeps yesterday's bug dead (lesson i-07)." },
        { text: "A unit test only if it uses unittest.TestCase — otherwise it is not one", correct: false, feedback: "The FORM (unittest, pytest, plain asserts) does not name the PURPOSE; this is regression testing in any style." },
        { text: "An integration test, because it touches the fixed code", correct: false, feedback: "Integration tests check pieces working TOGETHER; the defining feature here is the past bug it guards." },
      ],
      explanation: "Fixed once is not fixed forever — only the test makes it so. A regression test encodes the bug's symptom; if anyone reintroduces the cause, the suite screams. setUp gives each test fresh state so they stay independent and honest.",
    },
    // ----- Part J: python for data science (px-28 … px-30) -----
    {
      id: "px-28",
      prompt: "You read a CSV with `csv.DictReader`. Each row comes back as…",
      options: [
        { text: "A list of strings, one per column, in file order", correct: false, feedback: "That is the plain reader; DictReader does better than position." },
        { text: "A dictionary mapping each column header to its value in that row", correct: true, feedback: "Correct — rows by name instead of by index: row[\"price\"] not row[3] (lesson j-02)." },
        { text: "A tuple of (header, value) pairs", correct: false, feedback: "Items-shaped, but DictReader hands you a dict directly." },
        { text: "A JSON object, because CSV and JSON are the same format", correct: false, feedback: "Different formats, different modules — csv and json each have their own readers." },
      ],
      explanation: "DictReader takes the header row and turns every data row into a dict. Code that says row['amount'] survives column reordering; code that says row[3] does not. For data work, name access is the safety rail.",
    },
    {
      id: "px-29",
      prompt: "Salaries at a 9-person startup: eight earn 60k and the founder earns 1M. A report must convey what a *typical* employee earns. Which pair of numbers tells the honest story?",
      options: [
        { text: "Mean and standard deviation — the standard pair", correct: false, feedback: "The mean here is dragged to 160k by one outlier; the standard pair quietly lies for this shape." },
        { text: "Median (60k) plus the mean (160k) shown together — the gap between them IS the story", correct: true, feedback: "Right — the statistics module's mean() and median() side by side; their distance exposes the skew (lesson j-01)." },
        { text: "Standard deviation alone — it captures spread", correct: false, feedback: "Spread without location says nothing about a typical value." },
        { text: "The maximum — ambitious readers deserve the top figure", correct: false, feedback: "The maximum describes exactly one person, not the typical one." },
      ],
      explanation: "Median resists outliers; mean does not. When mean sits far above median, a long tail is pulling it — that gap is a finding, not a nuisance. The statistics module ships both; honest reporting shows both.",
    },
    {
      id: "px-30",
      prompt: "Your first API script works, but the key sits in the source code, and the repo will be public. What does the course's request-to-report workflow say to do?",
      options: [
        { text: "Encrypt the key inside the script with a password", correct: false, feedback: "Now the password is the secret — and it still lives with the code." },
        { text: "Move the key to an environment variable, read it with os.environ, and keep it out of the file — committed secrets are leaked secrets", correct: true, feedback: "Exactly lesson j-03's rule: the key travels in the environment, never in the source." },
        { text: "Post it in the README so users can test quickly", correct: false, feedback: "A public key in a README is a leaked key with extra steps." },
        { text: "Nothing — API keys cannot be stolen from public repositories", correct: false, feedback: "Bots scrape public repos for keys within minutes of a push." },
      ],
      explanation: "The complete workflow — request, check the status code, parse the JSON, report — starts with the key staying secret: environment variable in, os.environ out, and the source file clean of anything that opens doors.",
    },
  ],
};
