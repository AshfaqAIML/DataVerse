/**
 * PART D — ABSTRACTION AND DESIGN (Module 4 of Programming Fundamentals, A5)
 *
 * The registry's binding module plan (all titles/minutes verbatim):
 *   Chapter 4.1 — Functions as Contracts ("Signatures, preconditions,
 *   and single responsibility")
 *     d-01  Designing Good Signatures      [concept,            30 min]
 *     d-02  Single Responsibility          [guided-practice,    30 min]
 *   Chapter 4.2 — Structure and Style ("Programs a teammate can read")
 *     d-03  Cohesion and Coupling          [concept,            30 min]
 *     d-04  Readable Code Checklist        [review,             30 min]
 *
 * Module outcomes woven through the lessons: design functions as
 * contracts (d-01, d-02) and organize programs into cohesive modules
 * (d-03, d-04). Lesson d-04 is the course's closing review and carries
 * the full 25-lesson outline table.
 *
 * Every `output` field in this file is the REAL stdout of running
 * exactly that code with CPython 3.12 (python3 3.12.16, isolated mode
 * `python3 -I`), captured verbatim during authoring; error blocks carry
 * `expectError` with the genuine final error line instead. The one-file
 * "module" demos in d-03 are honestly labeled as banner-separated
 * sections standing in for real .py files. No output is invented.
 */
import type { Part } from "@/lib/course/types";

export const PART_D: Part = {
  letter: "D",
  title: "Abstraction and Design",
  tagline: "From working code to well-designed code.",
  description:
    "Working code is only half the job; the other half is code a teammate can change without fear. This module turns functions into trustworthy contracts, splits tangled scripts along their natural seams, groups programs so each piece has one reason to change, and closes the course with the naming and layout checklist professionals apply before any code leaves their hands.",
  lessons: [
    // ------------------------------------------------------------- d-01
    {
      slug: "d-01",
      title: "Designing Good Signatures",
      minutes: 30,
      summary:
        "Design a function's surface — name, parameters, return — so a caller can trust it at a glance, with preconditions and postconditions stated in writing.",
      kind: "concept",
      objectives: [
        "Name the three parts of a signature and explain why the body is none of the caller's business",
        "Recognize the three classic signature smells — flag parameters, mixed return types, vague names — and say what each costs the caller",
        "Write a docstring that states a precondition and a postcondition, and read one with help()",
        "Redesign a flag-parameter function as two honest one-job functions and prove the behavior survived",
      ],
      why: "Working code gets read by people who never wrote it — the teammate who calls your function next month, the data engineer who replaces your script's body next year. What they rely on is not your code, because they will not read it; it is your signature. A good one lets them call your work correctly without opening the body. A bad one — a mystery flag, a return that is sometimes a number and sometimes None — forces every caller to become an archaeologist. This lesson is the discipline of designing that surface on purpose: the highest-leverage skill in this module.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two foundations. From **Python from Zero to Advanced (A1)** you can define functions — `def`, parameters, `return` — and call them. From Part A of this course you know what a call does underneath: **The Call Stack (a-03)** showed that each call creates a *frame*, a private workspace holding that call's parameters and local names, which is destroyed the moment the function returns. That picture matters here, because this lesson is about the surface where caller and callee meet. If you want the refresher on names pointing at shared objects first, revisit **Names Bind to Objects (a-01)**.",
        },
        {
          kind: "heading",
          text: "A signature is a plug, not an appliance",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The power socket standard",
          text: "A power socket is an agreement: this shape, this voltage, this spacing. Appliance designers build against the socket — not against your local power plant — and the plant can rewire everything behind the wall as long as the socket stays the same. A function's **signature** is that socket: the fixed agreement — name, inputs, output — that lets the two sides evolve independently. Change the wiring behind the wall (the function's body) and no appliance notices. Change the socket's shape and every appliance in the house breaks at once.",
        },
        {
          kind: "heading",
          text: "What exactly a signature is",
        },
        {
          kind: "text",
          text: "A **signature** is the public face of a function, fixed on the `def` line and readable without opening the body: the function's **name**, the **parameters** it accepts (their names and order), and the kind of value it **returns**. That is the entire agreement. When a call happens, the arguments land in the new frame's parameter slots and the body runs privately (a-03) — the caller never sees the body, only the value that comes back. A well-designed signature works like a **contract**: the caller owes certain inputs, the function owes a certain result, and neither side needs to know more.",
        },
        {
          kind: "text",
          text: "Here is a signature that breaks that trust. Watch what one function hands back, depending on how it is called:",
        },
        {
          kind: "code",
          title: "One signature, three kinds of result",
          lang: "python",
          code: `# One function, two jobs, chosen by a flag; three possible result kinds
def process(prices, fancy):
    if not prices:
        return None
    if fancy:
        return round(sum(prices) / len(prices), 2)
    return sorted(prices)

catalog = [4.5, 9.99, 2.75]
print(process(catalog, True))
print(process(catalog, False))
print(process([], True))`,
          output: `5.75
[2.75, 4.5, 9.99]
None`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "The same name hands back a number, a list, or None — three different shapes out of one socket, and the caller cannot tell which without reading the body.",
            "`True` and `False` say nothing about *what* is being chosen; a flag's meaning lives only in the `if` inside the body.",
            "No single line here is a bug — the problem is the surface the function offers to every future caller.",
          ],
        },
        {
          kind: "text",
          text: "The smells in that example have names. A **flag parameter** is a parameter whose only job is to select between two different behaviors hiding inside one function. **Mixed return types** force every caller to check what kind of thing came back before using it — `x = process(rows, True)` cannot be followed by `round(x, 2)` with confidence. And a vague **name** like `process` promises nothing, so it documents nothing. Each smell makes the caller read the body; each has an honest fix:",
        },
        {
          kind: "table",
          title: "Three signature smells, three honest fixes",
          headers: ["Smell", "What the caller suffers", "Honest fix"],
          rows: [
            ["Flag parameter (`fancy=True`)", "Must read the body to learn what the flag chooses", "Two functions, one job each, names that say which is which"],
            ["Mixed return types (float, list, or None)", "Cannot use the result without first checking its kind", "One return kind per function; failure raises an error instead of returning None quietly"],
            ["Vague name (`process`, `handle`, `run`)", "The name promises nothing, so it documents nothing", "Name the function after its result: `mean_price`, `sorted_prices`"],
          ],
          caption:
            "The test for all three: can a teammate call this function correctly using only the def line? If not, the signature — not the teammate — needs to change.",
        },
        {
          kind: "heading",
          text: "The contract's two clauses: preconditions and postconditions",
        },
        {
          kind: "text",
          text: "A contract has two clauses. A **precondition** is what must already be true before the call — what the caller owes. A **postcondition** is what the function guarantees in return — the promise it makes. You have already met a famous precondition: **binary search (c-02)** only works on sorted input; sorting first is the caller's job, and the halving logic is the postcondition's price. The professional habit is to write both clauses into the function's **docstring** — the string on the first line of the body that Python keeps available for exactly this purpose.",
        },
        {
          kind: "code",
          title: "The smells, redesigned",
          lang: "python",
          code: `# Two honest signatures: one job each, one result kind each
def mean_price(prices):
    """Return the arithmetic mean of prices, rounded to 2 places."""
    return round(sum(prices) / len(prices), 2)

def sorted_prices(prices):
    """Return the same prices ordered from lowest to highest."""
    return sorted(prices)

catalog = [4.5, 9.99, 2.75]
print(mean_price(catalog))
print(sorted_prices(catalog))`,
          output: `5.75
[2.75, 4.5, 9.99]`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Same catalog, same two answers as the flag version.",
          explain: [
            "Each name states its result, so the def line is the whole manual: `mean_price(catalog)` is the only way to ask for the mean.",
            "Both functions return exactly one kind of value — a caller can use the result immediately, with no kind-checking.",
            "The two functions can now evolve separately: optimizing one never risks the other's callers.",
          ],
        },
        {
          kind: "text",
          text: "Now the precondition. `mean_price` divides by `len(prices)`, so an empty list is a call the function cannot honor. Where should that be stated — and what should happen when a caller ignores it? The honest design: state the precondition in the docstring, and let the failure happen *loudly, at the broken call*:",
        },
        {
          kind: "code",
          title: "A violated precondition fails at the scene",
          lang: "python",
          code: `def mean_price(prices):
    """Return the arithmetic mean of prices, rounded to 2 places.

    Precondition: prices is a non-empty list of numbers.
    """
    return round(sum(prices) / len(prices), 2)

print(mean_price([]))`,
          expectError: "ZeroDivisionError: division by zero",
          outputNote:
            "Real executed session — python3 3.12. The call crashes immediately with the true cause, instead of returning None to fail somewhere else later.",
          explain: [
            "The docstring says plainly what the caller owes: a non-empty list.",
            "The crash is honest — it names the line and the arithmetic that broke, so the fix happens where the bug is.",
            "Returning None here would be the dishonest alternative: the failure would drift downstream and explode far from its cause (Part A's debugging lesson in spirit: errors that name what they wanted are helpers).",
          ],
        },
        {
          kind: "visual",
          title: "The wall between caller and body",
          ascii: `   CALLER                      SIGNATURE (the wall)          BODY
   ──────                      ─────────────────────          ────
                                                             free to
   total_with_tax(            name:  total_with_tax          change:
       [4.5, 9.99], 0.08) --► in:   prices, tax_rate        rewrite,
                               out:  float                  optimize,
   15.65                 ◄────────────────────────────       rename ...
   knows the name and          the whole contract           never visible,
   the contract only           is these three lines         never assumed`,
          caption:
            "The signature is the only thing that crosses the wall. Strong signatures are why bodies can change without breaking callers — and why weak signatures break every caller at once.",
        },
        {
          kind: "heading",
          text: "Type hints and docstrings: the contract in writing",
        },
        {
          kind: "text",
          text: "Python lets you write the contract into the def line itself. A **type hint** — the `: list[float]` after a parameter and the `-> float` before the colon — documents what kind of value each slot holds. Python does not enforce hints when the program runs; they are documentation that tools (and teammates) can check separately. The docstring is the other half: prose stating the promise. And you do not have to trust that teammates will read either — Python's `help()` shows the whole contract on demand:",
        },
        {
          kind: "code",
          title: "help() prints the contract",
          lang: "python",
          code: `def total_with_tax(prices: list[float], tax_rate: float) -> float:
    """Return the sum of prices with tax_rate applied, rounded to 2 places.

    Precondition: 0 <= tax_rate <= 1, and prices holds only
    non-negative numbers.
    """
    return round(sum(prices) * (1 + tax_rate), 2)

print(total_with_tax([4.5, 9.99], 0.08))
help(total_with_tax)`,
          output: `15.65
Help on function total_with_tax in module __main__:

total_with_tax(prices: list[float], tax_rate: float) -> float
    Return the sum of prices with tax_rate applied, rounded to 2 places.

    Precondition: 0 <= tax_rate <= 1, and prices holds only
    non-negative numbers.`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. help() reads the def line and the docstring; nothing else.",
          explain: [
            "The first line of output is the computed answer; everything after is `help()`'s rendering of the signature plus the docstring.",
            "`total_with_tax(prices: list[float], tax_rate: float) -> float` — the socket, drawn: two inputs of stated kinds, one float out.",
            "The precondition travels with the function: any teammate who wonders \"can I pass an empty list?\" asks `help()` instead of reading the body.",
          ],
        },
        {
          kind: "code",
          title: "Reading a stranger's contract, for real",
          lang: "repl",
          code: `>>> import statistics
>>> statistics.mean([2, 4, 6])
4
>>> statistics.mean.__doc__.splitlines()[0]
'Return the sample arithmetic mean of data.'`,
          outputNote:
            "Real REPL transcript — executed with python3 3.12. The standard library's own docstring, read through its public name.",
          explain: [
            "You called `statistics.mean` correctly without reading one line of its implementation — that is what a good interface buys.",
            "`__doc__` is the docstring attribute every function carries; `help()` is its pretty-printed version.",
            "The professionals who wrote the standard library obey the same rules this lesson teaches — their names, one result kind, and docstrings are the proof.",
          ],
        },
        {
          kind: "heading",
          text: "Worked refactor: retiring a flag",
        },
        {
          kind: "text",
          text: "Here is the full move on a realistic case: a shop's pricing function with a `vip` flag selecting between two discounts. First the original, running for real — note its two call shapes:",
        },
        {
          kind: "code",
          title: "BEFORE — the flag chooses the discount",
          lang: "python",
          code: `# BEFORE: the flag chooses between two unrelated behaviors
def apply_discount(prices, vip):
    if vip:
        return [round(p * 0.90, 2) for p in prices]
    return [round(p * 0.95, 2) for p in prices]

cart = [10.0, 25.0, 7.5]
print(apply_discount(cart, True))
print(apply_discount(cart, False))`,
          output: `[9.0, 22.5, 6.75]
[9.5, 23.75, 7.12]`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Keep these two lines in view; they are the behavior that must survive.",
          explain: [
            "`apply_discount(cart, True)` — a caller reading this line cannot know what True buys; the answer lives in the body.",
            "The two behaviors are unrelated enough that neither caller of one ever wants the other — the classic sign the flag is hiding two functions.",
          ],
        },
        {
          kind: "steps",
          title: "The redesign, traced",
          items: [
            "List the behaviors the flag selects — here: apply the 0.90 VIP rate; apply the 0.95 member rate. Two behaviors, two functions.",
            "Name each function after its result: `vip_prices` and `member_prices`. A caller now reads the call site and knows which discount applies.",
            "Move each rate next to its function as its own single behavior — one job per function, one return kind (a list) each.",
            "Keep the literals exactly as they were (0.90, 0.95, and the rounding) — this refactor changes the surface, not the arithmetic. Naming those numbers is a separate, later move (lesson d-04).",
            "Run both versions against the same cart and compare the outputs line by line — identical means the behavior survived.",
          ],
        },
        {
          kind: "code",
          title: "AFTER — two honest signatures, same behavior",
          lang: "python",
          code: `# AFTER: two functions, one job each — the caller reads the name and knows
def vip_prices(prices):
    """Return each price with the 0.90 VIP rate applied."""
    return [round(p * 0.90, 2) for p in prices]

def member_prices(prices):
    """Return each price with the 0.95 member rate applied."""
    return [round(p * 0.95, 2) for p in prices]

cart = [10.0, 25.0, 7.5]
print(vip_prices(cart))
print(member_prices(cart))`,
          output: `[9.0, 22.5, 6.75]
[9.5, 23.75, 7.12]`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Byte for byte the same two lines as BEFORE: the redesign changed the interface, not the behavior.",
          explain: [
            "The call sites now say what they mean: `vip_prices(cart)` documents itself; `apply_discount(cart, True)` never could.",
            "The two discounts can now evolve separately — a third tier or a rounding change touches one function, never the other's callers.",
            "Outputs identical to the BEFORE run: proof, on real executions, that the refactor is behavior-preserving.",
          ],
        },
        {
          kind: "heading",
          text: "Designing the next signature before its body",
        },
        {
          kind: "text",
          text: "The professional order is the reverse of the beginner's: design the surface first, fill in the machinery second. The sequence, for any new function:",
        },
        {
          kind: "steps",
          title: "Signature first, body second",
          items: [
            "Write the call you wish existed — `report_total(rows)` — before any `def`. If the wished-for call reads well at the place you need it, the design has a chance.",
            "Name the function after its result (`mean_price`, `best_seller`), not after its steps (`loop_and_sum`).",
            "List only the parameters the result genuinely needs — every extra parameter is a question every future caller must answer.",
            "Decide the return kind and the failure behavior: what comes back on success, and what happens when a precondition is broken (raise — loudly, at the call).",
            "Write the docstring: one line of promise, then the preconditions and postconditions in plain words.",
            "Only now write the body. If the body turns out to need more inputs, that is a design discovery — go back and renegotiate the contract, then update the callers.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "If the docstring will not write itself, the design is not done",
          text: "Try to describe the function in one sentence: \"Returns the mean of prices.\" If your sentence needs the word *and* — \"Returns the mean **and** prints a warning **and** sorts the input\" — you do not have one function; you have two or three wearing one name. That sentence-with-and is the single most reliable design instrument in this course, and lesson d-02 builds an entire refactor loop around it.",
        },
        {
          kind: "heading",
          text: "Common signature mistakes — and their fixes",
        },
        {
          kind: "text",
          text: "The recurring failure mode is designing for the *author's* convenience instead of the caller's: flags because they save a second def, None returns because they avoid a crash, vague names because the author already knows what the function does. Every one of these saves one person one minute and charges every future caller a tax — and the author, six months later, is a future caller too.",
        },
      ],
      terms: [
        { term: "signature", definition: "The public face of a function fixed by the def line: its name, its parameters (names and order), and the kind of value it returns. The contract a caller programs against; everything else is private." },
        { term: "flag parameter", definition: "A parameter whose only purpose is to choose between two different behaviors inside one function. A smell: it moves meaning from the def line into the body, where callers cannot see it." },
        { term: "precondition", definition: "What must already be true before a call for the function to keep its promise — what the caller owes, e.g. 'input is sorted' for binary search. Stated in the docstring; violated preconditions should fail loudly at the call." },
        { term: "postcondition", definition: "What the function guarantees to deliver when its preconditions are met — the promise half of the contract, e.g. 'returns the index of the target or -1'." },
        { term: "docstring", definition: "The string on the first line of a function body, kept by Python as the function's documentation. Carries the contract: one line of promise, then preconditions and postconditions. Readable via help() and __doc__." },
      ],
      mistakes: [
        {
          mistake: "Returning None to signal bad input and letting the caller discover it later (`if result is None:` three functions downstream).",
          why: "The failure drifts away from its cause; by the time it explodes, the stack tells you nothing about the real bug — the call that broke the precondition.",
          fix: "State the precondition in the docstring and let the function fail immediately at the broken call, or raise ValueError yourself with a message naming the problem.",
        },
        {
          mistake: "Adding a flag parameter (`def report(rows, verbose)`, `def apply(prices, vip)`) when a second behavior is needed.",
          why: "The def line stops documenting the function: True/False means nothing without the body, and every caller becomes a reader of internals.",
          fix: "Two functions with names that state which behavior each performs — then each call site documents itself.",
        },
        {
          mistake: "Naming functions after their steps (`loop_and_check`, `process2`) instead of their result.",
          why: "Step-names describe the body, which is exactly the part the caller must not need; they also rot the moment the body changes.",
          fix: "Name the returned value: `mean_price`, `best_seller`, `report_lines`. If there is no result, name the effect: `print_report`.",
        },
        {
          mistake: "Writing type hints and assuming Python will catch wrong argument types when the program runs.",
          why: "Python stores hints but does not enforce them at runtime — `total_with_tax('mug', 0.08)` with a `: list[float]` hint still fails later, inside the body, at the first operation that needs a list.",
          fix: "Treat hints as contract documentation for readers and external checking tools; keep the docstring's preconditions for everything hints cannot express (non-empty, sorted, non-negative).",
        },
      ],
      takeaways: [
        "The signature is the contract — name, parameters, return — and the only thing a caller should ever need; the body is free to change behind it.",
        "Flag parameters and mixed return types force every caller to read the body, which is the opposite of what functions are for.",
        "Precondition: what the caller owes. Postcondition: what the function promises. Write both in the docstring, where help() can show them.",
        "When a precondition is broken, fail loudly at the broken call — an honest crash beats None drifting downstream.",
        "Design the call you wish existed first, then write the def to earn it: signature first, body second.",
      ],
      quiz: [
        {
          id: "d-01-q1",
          prompt: "A teammate's code contains `result = process(catalog, True)`. Judged as a signature, what is the strongest objection to this call site?",
          options: [
            { text: "It is too long — process should be abbreviated to proc", correct: false, feedback: "Length is not the problem; the problem is what the line fails to say." },
            { text: "True does not say what is being chosen, so no reader — including its author in six months — can know the behavior without opening process's body", correct: true, feedback: "Exactly. The flag's meaning lives in an if inside the body; the def line documents nothing, which is the smell called a flag parameter." },
            { text: "Booleans should never be passed as arguments", correct: false, feedback: "Booleans are fine as data (`is_valid`, `has_header`); the smell is a boolean that switches the function between two behaviors." },
            { text: "The variable should be named result2", correct: false, feedback: "Naming the variable better does not fix the call's real problem: the flag hides which job is being requested." },
          ],
          explanation: "A signature should let a caller request behavior by name. `process(catalog, True)` delegates the meaning to an if inside the body — the definition of a flag-parameter smell.",
        },
        {
          id: "d-01-q2",
          prompt: "A function's docstring says \"Precondition: prices is a non-empty list.\" A caller passes an empty list and the program crashes with ZeroDivisionError at that call. Whose bug is this, and is the crash acceptable?",
          options: [
            { text: "The function's bug — it should have returned None for the empty list", correct: false, feedback: "Returning None would move the failure away from its cause and make every caller type-check the result; the contract already assigned this job to the caller." },
            { text: "The caller's bug — the precondition was violated, and the loud crash at the scene of the bad call is the honest outcome", correct: true, feedback: "Right. The contract was public; the caller broke it; the crash names the line and the operation that broke. Fix the caller, not the function." },
            { text: "Python's bug — division by zero should be silently zero", correct: false, feedback: "Silent zero is the most dangerous option of all: wrong numbers that never announce themselves." },
            { text: "Nobody's bug — preconditions are advisory comments with no force", correct: false, feedback: "Preconditions are contract clauses; they assign responsibility precisely so that when they are violated, the fault is unambiguous." },
          ],
          explanation: "Preconditions assign the caller a duty. When the duty is violated, failing loudly at the broken call — with a traceback pointing at it — is the design working, not failing.",
        },
        {
          id: "d-01-q3",
          prompt: "You inherit `def report(rows, to_csv)` — one body that prints a text report when to_csv is False and returns a CSV string when it is True. Which redesign is the honest one?",
          options: [
            { text: "Keep one function; give the flag a default (`to_csv=False`) so most callers type less", correct: false, feedback: "A default hides the smell, not fixes it: the function still has two behaviors, two output kinds, and callers still read the body." },
            { text: "Split it into text_report(rows) and csv_report(rows), each returning one kind of value — the printing happens at the caller or in a tiny announce step", correct: true, feedback: "Correct: one job per function, one result kind each, and each call site now says which format it wants — the flag is retired." },
            { text: "Make it return both: (text, csv) = report(rows)", correct: false, feedback: "Every caller now pays for both formats and ignores half the work; the function still does two jobs with one name." },
            { text: "Rename it generate_report_and_format", correct: false, feedback: "A name that needs 'and' is a confession, not a fix — d-02 turns that word into the refactor's starting point." },
          ],
          explanation: "Two behaviors behind one flag is two functions wearing one name. Split, name each after its result, and let every call site document itself.",
        },
      ],
    },

    // ------------------------------------------------------------- d-02
    {
      slug: "d-02",
      title: "Single Responsibility",
      minutes: 30,
      summary:
        "Spot functions that do too many jobs — the name is the giveaway — and split them safely, locking behavior with a test before you touch anything.",
      kind: "coding",
      objectives: [
        "Apply the 'and test' to a function's name and description to detect hidden multiple jobs",
        "Write a small assert-based test that locks a function's behavior before refactoring it",
        "Extract one responsibility at a time from a tangled function, running the test after each extraction",
        "Judge a proposed split honestly: by responsibilities, not by line count",
      ],
      why: "In real teams, code arrives inherited: a script written by someone who left, correct but tangled, that must change by Friday. The skill is splitting it into pieces one person can hold in their head — without breaking the behavior other people depend on. Professionals do not refactor on confidence; they lock behavior with a test first, then move in small steps, running the test after each one. This lesson turns that loop into a habit you can perform under pressure — and it is the exact loop this module's project is graded on.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson d-01 (Designing Good Signatures): you can name a function's contract and design one honest def line. From **The Call Stack (a-03)** you know each call gets its own frame — which is why extracted functions cannot see each other's local names unless values pass through parameters and returns. From Part C you have already *used* the pattern this lesson teaches: **Merge Sort (c-04)** kept its `merge` helper separate precisely so halving and merging could be reasoned about alone.",
        },
        {
          kind: "heading",
          text: "One station per cook",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The short-order kitchen",
          text: "In a well-run kitchen, nobody grills the steak, answers the phone, and washes pots in the same motion. Stations: a grill cook, a salad station, a dishwasher. Each station does one thing completely; tickets (arguments) go in, plates (results) come out, and the pass in between is the only place they meet. When the menu changes, one station changes — the dishwasher never hears about it. A function doing three jobs is a one-person restaurant: every menu change touches everything, and nothing can be tested, replaced, or understood alone.",
        },
        {
          kind: "heading",
          text: "The and test: hearing two jobs in a name",
        },
        {
          kind: "text",
          text: "A **code smell** is a surface clue that something deeper is probably wrong — not a bug, a suspicion worth checking. The cheapest smell detector for functions is saying the name aloud. If you need the word **and** to describe what the function does, it does two jobs. And the name often confesses already: `parse_and_report`, `load_and_validate`, `check_and_save`. Here is a small one from a data pipeline, running for real:",
        },
        {
          kind: "code",
          title: "The name admits it",
          lang: "python",
          code: `# The name admits it: this function does two jobs
def parse_and_report(row):
    fields = row.split(";")
    name = fields[0]
    amounts = [float(f) for f in fields[1:]]
    print(name, "total:", round(sum(amounts), 2))

parse_and_report("kyoto;4.50;9.99;2.75")`,
          output: `kyoto total: 17.24`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "Job one — *parse*: turn the text `\"kyoto;4.50;9.99;2.75\"` into a name and a list of numbers.",
            "Job two — *report*: print one line about them. Different reasons to change (a new data format vs. a new report look), welded into one body.",
            "The cost is invisible until it bites: a caller who wants just the numbers cannot have them without the print; a caller who wants a different format must re-implement the parsing.",
          ],
        },
        {
          kind: "text",
          text: "The split follows the word *and* exactly. One function per job, values moving between them through parameters and returns — the only road across the frame boundary (a-03):",
        },
        {
          kind: "code",
          title: "Split along the and",
          lang: "python",
          code: `def parse_row(row):
    """Return (name, amounts) parsed from a ';'-separated row."""
    fields = row.split(";")
    return fields[0], [float(f) for f in fields[1:]]

def report_total(name, amounts):
    """Print one line: name, then the total of amounts."""
    print(name, "total:", round(sum(amounts), 2))

name, amounts = parse_row("kyoto;4.50;9.99;2.75")
report_total(name, amounts)`,
          output: `kyoto total: 17.24`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Same line as before the split: the behavior survived.",
          explain: [
            "`parse_row` returns the parsed facts and prints nothing; `report_total` receives facts it did not have to manufacture.",
            "Each function now has one reason to change: a new data format edits `parse_row`, a new report look edits `report_total`.",
            "A third caller can now reuse the parsing without any printing — the option the welded version never offered.",
          ],
        },
        {
          kind: "heading",
          text: "Split safely: lock the behavior first",
        },
        {
          kind: "text",
          text: "To **refactor** is to change a program's structure without changing its behavior. The professional loop never skips a step: *lock* the behavior with a test written against the current code, run it green, and only then start moving pieces — running the test again after every move. The lock here is a small function full of **assert statements** — an `assert condition, message` line does nothing when the condition is true and crashes immediately with the message when it is false. Here is the lock being written for a slightly bigger tangle, before anything changes:",
        },
        {
          kind: "code",
          title: "Step 1 — the behavior lock, written BEFORE the refactor",
          lang: "python",
          code: `def sales_report(rows):
    """Return the one-page sales report for rows of (item, amount)."""
    best = max(rows, key=lambda row: row[1])
    lines = [item + ": " + str(amount) for item, amount in rows]
    lines.append("best seller: " + best[0])
    return "\\n".join(lines)

def test_sales_report():
    sample = [("mug", 4), ("hat", 9), ("pen", 2)]
    expected = "mug: 4\\nhat: 9\\npen: 2\\nbest seller: hat"
    assert sales_report(sample) == expected, sales_report(sample)

test_sales_report()
print("test passed — behavior locked before the refactor")`,
          output: `test passed — behavior locked before the refactor`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. The assert compares the real output against a hand-checked expectation.",
          explain: [
            "The test encodes *what* the function does — sample in, exact expected string out — without caring how the body achieves it.",
            "It runs green on the tangled original: the lock is set. From here, any structural change that breaks the behavior crashes this test.",
            "The expected string was produced by running the original once and reading the answer — never typed from hope.",
          ],
        },
        {
          kind: "steps",
          title: "The refactor loop, traced",
          items: [
            "Write and run the behavior lock against the current code. Green means the current behavior is now pinned.",
            "Pick exactly ONE job to extract — here the body holds 'find the best seller' plus 'build the report lines' plus 'join them'. Start with the smallest: finding the best seller.",
            "Extract it into a function named after its result (`best_seller`), moving any values it needs through parameters. Run the test.",
            "Extract the next job (`report_lines`), letting it call `best_seller`. Run the test.",
            "Leave the original name (`sales_report`) as a thin composer that joins the pieces — callers keep working untouched. Run the test.",
            "Re-read the result top to bottom: every name states its result, every function survives the 'and test'.",
          ],
        },
        {
          kind: "code",
          title: "Steps 2–5 — after the split, the same test still passes",
          lang: "python",
          code: `def best_seller(rows):
    """Return the name of the highest-amount row."""
    return max(rows, key=lambda row: row[1])[0]

def report_lines(rows):
    """Return the report lines for rows of (item, amount)."""
    lines = [item + ": " + str(amount) for item, amount in rows]
    lines.append("best seller: " + best_seller(rows))
    return lines

def sales_report(rows):
    """Return the one-page sales report for rows of (item, amount)."""
    return "\\n".join(report_lines(rows))

def test_sales_report():
    sample = [("mug", 4), ("hat", 9), ("pen", 2)]
    expected = "mug: 4\\nhat: 9\\npen: 2\\nbest seller: hat"
    assert sales_report(sample) == expected, sales_report(sample)

test_sales_report()
print("test passed — same behavior after the split")`,
          output: `test passed — same behavior after the split`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. The identical test, written before the refactor, still green after it.",
          explain: [
            "`best_seller` and `report_lines` each pass the and test — one sentence each, no *and* needed.",
            "`sales_report` survives as a one-line composer, so every existing caller keeps working — the seam changed, the surface did not.",
            "The same assertion passing before and after is the proof of refactor: structure changed, behavior did not.",
          ],
        },
        {
          kind: "visual",
          title: "One blob, three jobs — then a pipeline",
          ascii: `   BEFORE — one function, three jobs      AFTER — three functions, one each

   ┌──────────────────┐                  ┌──────────┐  ┌──────────┐
   │   sales_report   │                  │  best_   │  │  report_ │
   │ ──────────────── │                  │  seller  │─►│  lines   │
   │ pick best seller │                  └──────────┘  └────┬─────┘
   │ build the lines  │                                     ▼
   │ join with \\n     │                  ┌──────────────────────┐
   └──────────────────┘                  │ sales_report (join)  │
   every change touches                  └──────────────────────┘
   everything; nothing reusable            short, testable, reusable —
                                           each name states its one job`,
          caption:
            "The blob must be understood completely before it can be changed safely. Each pipeline piece can be read, tested, and reused alone.",
        },
        {
          kind: "heading",
          text: "Guided practice: make the split yourself",
        },
        {
          kind: "tryIt",
          title: "Split parse_and_average into two functions",
          task:
            "The starter runs and prints one line. Refactor it into `parse_scores(text)` returning the (student, score) pairs and `print_average(pairs)` printing the line — without changing the final output. Follow the loop: write the test first (an assert comparing the pairs you expect from a known text), then extract one function, then the other.",
          hint: "The two jobs are exactly the two words in the name: parse (text to pairs) and average-print (pairs to one line). Values cross between the functions through return and parameters only.",
          code: `# This function does two jobs. Split it into:
#   1) parse_scores(text) -> a list of (student, score) pairs
#   2) print_average(pairs) -> prints "average: <mean score>"
# Keep the final output identical to what this prints now.
def parse_and_average(text):
    pairs = []
    for line in text.splitlines():
        student, score = line.split(":")
        pairs.append((student, int(score)))
    print("average:", sum(s for _, s in pairs) / len(pairs))

parse_and_average("ada:90\\nlinus:70")`,
        },
        {
          kind: "table",
          title: "Smells that whisper 'two jobs'",
          headers: ["Clue", "Why it smells", "What to do"],
          rows: [
            ["The name needs 'and'", "The name is a job list, not a result", "Split exactly along the 'and'"],
            ["It prints AND returns", "Output is split between the terminal and the caller; neither caller is satisfied", "Compute and return the value; let a separate function present it"],
            ["The body is longer than one screen", "You cannot hold the whole job in your head at once", "Look for the seams: parsing, computing, formatting"],
            ["The docstring needs 'and' to describe it", "'Returns the report and prints totals and validates rows' — a confession in prose", "Each 'and' marks one candidate extraction"],
          ],
          caption:
            "None of these is a bug. All of them are places where the next change will be harder than it needs to be.",
        },
        {
          kind: "text",
          text: "One caution before moving on: splitting is judged by *responsibilities*, not by line count. A 20-line function that does one job is healthy; a 5-line function with a vague name used exactly once is noise. The question is never \"how long is it?\" but \"how many reasons does it have to change?\" — which is precisely the idea lesson d-03 lifts from functions to whole programs.",
        },
      ],
      terms: [
        { term: "single responsibility", definition: "The design rule that a function (or module) should have exactly one reason to change — one job, stated by its name, describable without the word 'and'." },
        { term: "code smell", definition: "A surface clue in code — a name needing 'and', a flag parameter, a function that prints and returns — that suggests a deeper design problem worth checking. A smell is a suspicion, not a bug." },
        { term: "decomposition", definition: "Breaking a problem or function into parts, each with one responsibility, connected through signatures — values moving via parameters and returns." },
        { term: "refactor", definition: "Changing code's structure without changing its behavior — safe only when behavior is locked first by a test that runs green before and after." },
        { term: "behavior lock", definition: "A small assert-based test written against the current behavior before refactoring; it must pass before the change and after it, or the refactor broke something." },
      ],
      mistakes: [
        {
          mistake: "Splitting mechanically — cutting a 30-line function into two 15-line halves at an arbitrary line.",
          why: "The seam has to follow responsibilities; a line-count split leaves both halves doing pieces of every job, now with extra plumbing between them.",
          fix: "Split along the 'and's: each new function must survive the one-sentence test without needing the word.",
        },
        {
          mistake: "Refactoring without a test because 'it's only a small change'.",
          why: "Small changes are exactly the ones whose breakage nobody suspects; without the lock, behavior drifts silently and surfaces weeks later in someone else's bug report.",
          fix: "The loop is the rule: test first, green; then one extraction at a time, running the test after each move.",
        },
        {
          mistake: "Extracting a function but leaving the two halves talking through a shared global variable.",
          why: "Values crossing invisibly through globals reintroduce hidden coupling — behavior now depends on call order, and the frames (a-03) are lying about what each function needs.",
          fix: "Move every crossing through parameters and returns, so each signature tells the truth about its inputs.",
        },
        {
          mistake: "Over-splitting: helper1, do_part2, handle_rest — functions used once, named after nothing.",
          why: "Splitting is judged by reasons to change, not by line count; fragments with vague names are harder to read than one honest 20-line function.",
          fix: "Every extracted function must earn its existence: one responsibility, a name that states its result, and ideally a second caller in sight.",
        },
      ],
      takeaways: [
        "The and test: if a function's name or description needs 'and', it holds more than one job — split along the 'and'.",
        "A refactor changes structure, never behavior; behavior must be locked by a test written before and run after.",
        "Extract one responsibility at a time and run the test after each move — small steps, each one green.",
        "Keep the old name alive as a thin composer so existing callers survive the refactor untouched.",
        "Judge splits by reasons to change, not line counts — over-splitting is a smell of its own.",
      ],
      quiz: [
        {
          id: "d-02-q1",
          prompt: "Which of these function names fails the 'and test' — and what does that tell you?",
          options: [
            { text: "format_report — it is two words, so it does two jobs", correct: false, feedback: "Two words are fine; the test is about the word 'and' describing two separate jobs, not word count." },
            { text: "load_and_validate — the 'and' in the name announces two jobs (reading data and checking it), each with its own reason to change", correct: true, feedback: "Exactly. The name is a confession: loading changes when the data source changes; validation changes when the rules change. Two functions." },
            { text: "best_seller — it names a result, which is the smell", correct: false, feedback: "Naming the result is the goal, not the smell — that name passes the test cleanly." },
            { text: "main — it does everything, and its name contains no 'and'", correct: false, feedback: "A fair edge case: 'main' hides its jobs rather than confessing them. The full test is the one-sentence description — main's description will need several 'and's." },
          ],
          explanation: "The and test is about the description, with the name as the cheapest witness: a name (or docstring) needing 'and' marks two responsibilities — the seam for a split.",
        },
        {
          id: "d-02-q2",
          prompt: "You are about to refactor a working 40-line function. What makes the attempt safe?",
          options: [
            { text: "Being careful and re-reading the code twice before starting", correct: false, feedback: "Care helps, but it is not a mechanism — it cannot prove anything when you finish." },
            { text: "A test written against the current behavior, run green before the refactor and run again after every extraction", correct: true, feedback: "Correct: the lock turns 'I think it still works' into 'it provably still produces the same results, every step of the way'." },
            { text: "Keeping the old function commented out below the new one, to compare visually", correct: false, feedback: "Eyeball comparison misses exactly the quiet differences — rounding, ordering, edge cases — that asserts catch mechanically." },
            { text: "Making all the extractions in one pass so the disruption happens once", correct: false, feedback: "One big bang means one big debugging session when the test fails; the loop is one extraction, one green run, repeat." },
          ],
          explanation: "Safe refactoring is a loop with a proof at every step: lock behavior first, then change structure in small moves, each followed by a green run.",
        },
        {
          id: "d-02-q3",
          prompt: "A 30-line function parses rows, computes a total, and prints a report. Which decomposition is the honest one?",
          options: [
            { text: "Three functions named part1, part2, part3, called in sequence", correct: false, feedback: "Mechanical split: the names state nothing, so the reader must re-derive which piece is which — readability got worse." },
            { text: "parse_rows(text), total_of(rows), and print_report(rows, total) — one job each, values crossing through parameters and returns", correct: true, feedback: "Right: the seams follow the jobs, every name states its result, and each piece can be tested and reused alone." },
            { text: "One function per line of the original — maximum decomposition", correct: false, feedback: "Over-splitting is its own smell: thirty fragments with no names worth having; judge by reasons to change, not line count." },
            { text: "Keep it as one function but add section comments (# parse, # compute, # print)", correct: false, feedback: "Comments describe jobs; functions enforce them. The comment version still cannot be tested or reused piece by piece." },
          ],
          explanation: "Honest decomposition follows responsibilities: parse, compute, present — each function one sentence, no 'and', connected through signatures.",
        },
      ],
    },
    // ------------------------------------------------------------- d-03
    {
      slug: "d-03",
      title: "Cohesion and Coupling",
      minutes: 30,
      summary:
        "Group code so each piece has one reason to change (cohesion) and keep the connections between pieces few and explicit (coupling) — programs that survive their second year.",
      kind: "concept",
      objectives: [
        "Define cohesion and coupling, and apply the 'one reason to change' test to a function or module",
        "Recognize hidden coupling — shared mutable globals, reaching into another module's internals — and repair it with explicit parameters and returns",
        "Read and write a leading-underscore name as a module boundary, knowing Python does not enforce it",
        "Organize a flat script into cohesive sections: constants on top, public interface, internal helpers, wiring at the bottom",
      ],
      why: "Requirements move. Tax rates change, report formats change, data sources change. When the things that must change together are scattered, one requirement touches ten places — and the tenth edit gets forgotten, silently, and becomes next quarter's bug. When a program is grouped so every unit has exactly one reason to change, every requirement lands in one place. Cohesion and coupling are the two words that name this discipline, and they are what separate a program that survives its second year from one that gets rewritten.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons d-01 (signatures as contracts) and d-02 (one job per function). From A1 you have used the `import` statement to reach another file's definitions; from **Mutability and Copies (a-02)** you know the difference between rebinding a name and mutating a shared object — that distinction is about to matter again. Nothing else is assumed.",
        },
        {
          kind: "heading",
          text: "A place for everything",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The workshop wall",
          text: "A well-organized workshop hangs tools by the job that needs them: saws and clamps at the wood bench, soldering iron on the electronics bench, paint by the window. When a project moves from wood to metal, one bench changes — the paint shelf never hears about it. A junk drawer is the opposite: everything together, nothing findable, and every project rummages through everything. Code organizes exactly the same way: group by *the change that affects things*, and give every group a name you can point at.",
        },
        {
          kind: "heading",
          text: "Cohesion: one reason to change",
        },
        {
          kind: "text",
          text: "**Cohesion** measures how strongly the things inside one unit — a function, or a whole module — belong together. The working test is not a feeling; it is a question: *name the reason this unit would have to change.* A `pricing.py` whose every function is a tax rule has one reason to change (the tax rules); it is cohesive. A `utils.py` holding a tax rule, a print helper, and a config reader has three unrelated reasons to change; it is not. High cohesion is d-02's single-responsibility rule, lifted from functions to whole files — and it comes with a partner concept that is just as often the villain.",
        },
        {
          kind: "heading",
          text: "Coupling: the wires between units",
        },
        {
          kind: "text",
          text: "**Coupling** is how much one unit must know about another for them to work together. Some coupling is the point — a signature *is* a coupling, the healthy kind, because it is explicit, narrow, and documented (d-01). The unhealthy kind is hidden wiring: state shared invisibly, assumptions about call order, knowledge of another module's insides. Here is the classic case, running for real — watch what the second call prints and why:",
        },
        {
          kind: "code",
          title: "Hidden coupling — the signature is lying",
          lang: "python",
          code: `# Hidden coupling: the function talks to a global behind the caller's back
cart_total = 0.0

def add_and_report(item, price):
    global cart_total
    cart_total += price
    print(item, "added; total now", round(cart_total, 2))

add_and_report("mug", 4.5)
add_and_report("hat", 9.0)`,
          output: `mug added; total now 4.5
hat added; total now 13.5`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "The signature promises a function of (item, price) — but the printed line depends on `cart_total`, a module-level name the caller never passed and cannot see.",
            "The same call now produces different output depending on what ran before it — the order-dependence you last met when tracing mutated lists by hand (a-02, a-04).",
            "The `global` statement is the tell: this function's frame (a-03) is reaching *outside itself* to read and write shared state.",
          ],
        },
        {
          kind: "text",
          text: "The repair makes the wiring explicit: state travels through parameters and returns, and the signature starts telling the truth again. The functions below do the same job — and now the same calls produce the same story no matter what ran before:",
        },
        {
          kind: "code",
          title: "Explicit coupling — state travels through the signature",
          lang: "python",
          code: `# State travels through arguments and return values — nothing is hidden
def add_item(cart, item, price):
    """Return a new cart with (item, price) appended."""
    return cart + [(item, price)]

def cart_total(cart):
    """Return the total price of every item in cart."""
    return round(sum(price for _, price in cart), 2)

cart = []
cart = add_item(cart, "mug", 4.5)
cart = add_item(cart, "hat", 9.0)
print("items:", len(cart), "total:", cart_total(cart))`,
          output: `items: 2 total: 13.5`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12 — same two purchases, same total, but now every input is visible at the call site.",
          explain: [
            "`add_item` takes the whole cart in and hands a new cart back — its signature honestly says 'I need the cart and I cannot work without it'.",
            "No `global`, no call-order dependence: re-run these lines and the answer is identical every time.",
            "The cost is one visible line of wiring (`cart = add_item(cart, ...)`) — that visibility is the point. Hidden wiring is cheap until it breaks.",
          ],
        },
        {
          kind: "visual",
          title: "Where does 'the tax rate changed' take you?",
          ascii: `   ONE REQUIREMENT CHANGES: "the tax rate is now 8%"

   one tangled module               three modules, one reason each
   ┌───────────────────┐            ┌──────────┐ ┌─────────┐ ┌──────┐
   │ a tax rule        │  edit      │ pricing  │ │ report  │ │ main │
   │ a print helper    │ skip?      │tax rules │ │ paper   │ │ wiring│
   │ another tax rule  │  edit      └──────────┘ └─────────┘ └──────┘
   │ some printing     │  edit       exactly 1      0 edits    0 edits
   └───────────────────┘            edit needed
   which lines? search for 0.08,
   hope you find them all            the rule lives in one place,
                                      and the place is named`,
          caption:
            "Cohesion turns 'find every place the rate appears' into 'open pricing.py'. The tangled version's real cost is the edit you miss.",
        },
        {
          kind: "heading",
          text: "Modules: boundaries you can name",
        },
        {
          kind: "text",
          text: "In Python, a **module** is simply a `.py` file, and the `import` statement gives another file access to its definitions — that is the whole mechanism (A1). The design question is where the file boundaries go, and the answer follows cohesion: one module, one reason to change. A module's **interface** is the set of names it offers to outsiders — its public functions and constants — and everything else should be nobody else's business. Here is a small three-module story as it would live on disk:",
        },
        {
          kind: "code",
          title: "The same program, three files (illustration — not executed)",
          lang: "text",
          code: `# ---------- pricing.py — the rules of money ----------
def with_tax(amount, tax_rate):
    """Return amount with tax_rate applied, rounded to 2 places."""
    return round(amount * (1 + tax_rate), 2)

# ---------- report.py — the rules of paper ----------
def money_line(label, amount):
    """Return one report line: label, colon, amount to 2 places."""
    return label + ": " + format(amount, ".2f")

# ---------- monthly.py — the wiring ----------
from pricing import with_tax
from report import money_line

print(money_line("mug with tax", with_tax(4.5, 0.08)))`,
          outputNote:
            "Layout illustration of the three files, exactly as the executed demo below is grouped — shown as text because the course playground runs one file at a time.",
          explain: [
            "`pricing` knows money but nothing about printing; `report` knows paper but no tax rules; `monthly` knows both *names* and wires them together.",
            "One import per dependency, and through signatures only — `monthly` could not reach into pricing's internals even if it wanted to, because it only imported one name.",
            "When the tax rules change, you open pricing.py. When the report look changes, you open report.py. No search required.",
          ],
        },
        {
          kind: "code",
          title: "The same story, executed in one file",
          lang: "python",
          code: `# --- pricing.py — the rules of money (nothing here prints) -------------
def with_tax(amount, tax_rate):
    """Return amount with tax_rate applied, rounded to 2 places."""
    return round(amount * (1 + tax_rate), 2)

# --- report.py — the rules of paper (nothing here knows tax rules) ------
def money_line(label, amount):
    """Return one report line: label, colon, amount to 2 places."""
    return label + ": " + format(amount, ".2f")

# --- monthly.py — the wiring: knows both modules, connects them ---------
print(money_line("mug with tax", with_tax(4.5, 0.08)))`,
          output: `mug with tax: 4.86`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. In the single-file playground the 'modules' are banner-separated sections standing in for real files; the seams are exactly where file boundaries would go.",
          explain: [
            "`format(amount, '.2f')` formats a number with exactly two decimal places — a cousin of the f-string formatting you met in A1.",
            "The wiring line reads like the story: compute the taxed price with pricing's rule, then hand it to report's formatter.",
            "Each section passes the and test at module scale: money, paper, wiring — one reason to change each.",
          ],
        },
        {
          kind: "table",
          title: "Three kinds of coupling, ranked by cost",
          headers: ["Kind", "Example", "What it costs"],
          rows: [
            ["Through signatures (healthy)", "with_tax(4.5, 0.08) — values in, value out", "Cheap and explicit: the callee may change freely behind its contract, and the compiler of human attention never needs more than the def line"],
            ["Shared global state", "Two functions both reading and writing one module-level variable", "Behavior depends on call order; every function secretly knows every other; testing any one in isolation is impossible"],
            ["Reaching into internals", "Importing another module's _helper, or poking the dict it keeps", "The other module cannot change internally without breaking you — its interface was never the agreement, just its current shape"],
          ],
          caption:
            "Coupling cannot be eliminated — programs are things wired together. The discipline is keeping every wire visible, narrow, and crossing at a signature.",
        },
        {
          kind: "heading",
          text: "Naming the boundary: the leading underscore",
        },
        {
          kind: "text",
          text: "Python has one convention that makes a module's interface explicit in the code itself: a **leading underscore** on a name (`_rate`, `_parse_internals`) says *internal — not part of the interface*. It is a promise between people, not a lock: Python will happily let another file import `_rate`, and nothing crashes — the underscore just tells an honest teammate 'this can change or vanish without notice; depend on it and you are on your own.' Here is the convention doing its job:",
        },
        {
          kind: "code",
          title: "One public function, one private helper",
          lang: "python",
          code: `RATES = {"standard": 0.08, "reduced": 0.04}

def _rate(label):
    """Look up a tax rate. Internal helper — not part of the interface."""
    return RATES[label]

def price_with_tax(price, label):
    """Return price with the tax rate for label applied."""
    return round(price * (1 + _rate(label)), 2)

print(price_with_tax(10.0, "standard"))
print(price_with_tax(10.0, "reduced"))`,
          output: `10.8
10.4`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12.",
          explain: [
            "`price_with_tax` is the interface — the name callers may use; `_rate` is plumbing, free to be renamed or restructured tomorrow.",
            "`RATES` at module top is a named constant — the *good* kind of module-level state, set once, read by the module's own functions, never reassigned.",
            "If a future refactor replaces `_rate` with a direct `RATES[label]` lookup, no caller anywhere notices — that is what 'internal' buys.",
          ],
        },
        {
          kind: "text",
          text: "And the payoff of a good interface is that you can use a stranger's module without opening it. You have done this since A1; now you can see the design underneath:",
        },
        {
          kind: "code",
          title: "Consuming a real module through its interface",
          lang: "python",
          code: `import statistics

prices = [4.5, 9.99, 2.75, 7.25]
print("mean:", round(statistics.mean(prices), 2))
print("spread:", round(statistics.stdev(prices), 2))`,
          output: `mean: 6.12
spread: 3.17`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Two public names, two answers; the module's internals were never opened.",
          explain: [
            "`statistics.mean` and `statistics.stdev` are interface names — the standard library's public promises, documented and stable.",
            "You did not read, and will never need to read, how `stdev` computes its result — that is the whole point of the boundary.",
            "The module's own internal helpers live behind leading underscores, exactly like `_rate` above; using them would couple you to code its authors may rewrite any day.",
          ],
        },
        {
          kind: "heading",
          text: "Organizing a flat script, step by step",
        },
        {
          kind: "steps",
          title: "From pile to sections",
          items: [
            "Read the script and mark every job it does (parse, compute, format, print, load) — the and test from d-02 works on whole scripts too.",
            "Group by reason to change, not by type: money rules together, paper rules together, wiring together. Resist a 'utils' pile — that is the junk drawer with a professional name.",
            "Move constants to the top with UPPER_CASE names — they are the module's tuning knobs, and they belong above everything that uses them.",
            "Order the file: constants, public functions (the interface), `_underscore` helpers below the functions they serve, and the wiring — the code that runs the story — at the very bottom.",
            "When a section grows until it dwarfs the others, graduate it to its own file: move the section, add one `import`, and run the program end to end.",
            "Finish with the change test from the sketch above: pick the next likely requirement and confirm it lands in exactly one section.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The change test",
          text: "You cannot predict the future, but you can test for it cheaply. Ask: *the tax rate changes — which file do I open? The report format changes — which file? The data source changes?* One file per answer is the target. If any answer is 'several places' or 'I would have to search', the grouping — not the future — is the problem.",
        },
        {
          kind: "heading",
          text: "Common grouping mistakes — and their fixes",
        },
        {
          kind: "text",
          text: "The most common failure is not missing structure but *dishonest* structure: a `utils.py` that mimics organization while collecting everything unrelated; a global that makes two functions look decoupled while binding them tighter than any parameter could; a file split performed by line count rather than by seams. Named structure that lies is worse than a flat script, because readers trust the labels.",
        },
      ],
      terms: [
        { term: "cohesion", definition: "How strongly the contents of one unit (function, module) belong together, tested by naming the unit's single reason to change. High cohesion: one reason. Low cohesion: a junk drawer of unrelated reasons." },
        { term: "coupling", definition: "How much one unit must know about another to work with it. Healthy coupling is explicit and crosses at signatures; unhealthy coupling is hidden (shared globals, call-order assumptions, poking internals)." },
        { term: "module", definition: "In Python, a .py file whose definitions other files can reach via import. The unit at which cohesion applies: one module, one reason to change." },
        { term: "interface", definition: "The set of names a module offers to outsiders — its public functions and constants. Everything else should be internal and free to change." },
        { term: "leading underscore", definition: "The convention of starting a name with _ (as in _rate) to mark it internal — not part of the interface. A promise between people that Python documents but does not enforce." },
      ],
      mistakes: [
        {
          mistake: "Creating a utils.py (or common.py, misc.py) as the place for 'shared' code.",
          why: "Shared-ness is not a design; the file collects unrelated reasons to change, becoming the junk drawer every future edit rummages through.",
          fix: "Group by reason to change — pricing, report, wiring. A name like utils is a confession that the grouping question was skipped.",
        },
        {
          mistake: "Letting two functions share a module-level variable as their meeting point.",
          why: "The signatures stop telling the truth: behavior now depends on call order, and each function secretly knows the other exists — testing either alone is impossible.",
          fix: "Move the shared value through parameters and returns; keep module-level names for constants only (set once, never reassigned).",
        },
        {
          mistake: "Importing another module's _underscore helper 'just this once, it's faster'.",
          why: "You have coupled yourself to internals the author explicitly marked as changeable; their next refactor breaks you in ways no interface contract ever promised to prevent.",
          fix: "Use public names only. If the module is missing a public function you need, that is a conversation with its author — the right kind of coupling to add.",
        },
        {
          mistake: "Splitting one file into five before any section has a clear reason to change.",
          why: "Premature file boundaries multiply imports without multiplying clarity; every simple change now crosses files, and the seams guess wrong about the future.",
          fix: "Keep sections in one file with banner comments until a section's reason to change proves itself distinct — then graduate it to a module.",
        },
      ],
      takeaways: [
        "Cohesion is measured by reasons to change: one reason per unit — the d-02 rule lifted from functions to files.",
        "Coupling is inevitable; the discipline is wires that are visible, narrow, and crossing at signatures — never hidden globals or reached-in internals.",
        "Shared mutable module state makes behavior call-order-dependent and signatures dishonest; constants (set once, never reassigned) are the good kind of module-level name.",
        "A module's interface is its public names; the leading underscore marks everything else as free to change.",
        "The change test: pick the next likely requirement and count the places it touches — one place per change is the target.",
      ],
      quiz: [
        {
          id: "d-03-q1",
          prompt: "Two files hold identical functions. `pricing.py` contains with_tax, price_duty_free, and _rate_lookup. `utils.py` contains with_tax, print_header, and read_config. Which file is cohesive, and by what test?",
          options: [
            { text: "Both — same functions, same amount of code, same cohesion", correct: false, feedback: "Cohesion is not about quantity but about reasons to change; the two files could not differ more on that measure." },
            { text: "pricing.py — every name answers to one reason to change (the pricing rules), while utils.py answers to three unrelated ones", correct: true, feedback: "Right: a tax-rule change touches pricing.py and nothing else; utils.py changes when the tax rules OR the report header OR the config format changes." },
            { text: "utils.py — a general-purpose file is more reusable, therefore more cohesive", correct: false, feedback: "Reusability of individual functions does not make the *grouping* cohesive; utils is the junk drawer pattern with a professional name." },
            { text: "Neither — cohesion only applies to functions, not files", correct: false, feedback: "The same reason-to-change test scales from functions (d-02) to modules; that scaling is this lesson's whole point." },
          ],
          explanation: "Cohesion is decided by the reasons-to-change test, and pricing.py has exactly one. File names that say nothing (utils, misc, common) are the classic symptom of failing it.",
        },
        {
          id: "d-03-q2",
          prompt: "Function A does `global total; total += x` and prints it. Function B calls A three times and reports different totals depending on how many times A ran earlier in the session. What is the core problem, and the repair?",
          options: [
            { text: "A prints too much; the repair is returning instead of printing", correct: false, feedback: "Printing is a real smell, but not this one — the deeper fault is that A's behavior depends on invisible state outside its frame." },
            { text: "Hidden coupling: A's signature pretends it needs only x, while reading and writing a shared global — repair by passing the total in and returning the new total out", correct: true, feedback: "Exactly. The wiring becomes visible, call-order dependence disappears, and the signature starts telling the truth about what A needs." },
            { text: "The global statement is illegal in Python; it should crash", correct: false, feedback: "`global` is perfectly legal — which is exactly why this trap is common. Legality and good design are different questions." },
            { text: "A needs a docstring; that fixes the total", correct: false, feedback: "Documentation makes hidden coupling *findable*; only rerouting the value through parameters and returns makes it gone." },
          ],
          explanation: "Hidden coupling through shared globals makes behavior call-order-dependent while the signature claims otherwise. The repair is explicit wiring: values in, values out.",
        },
        {
          id: "d-03-q3",
          prompt: "You review a teammate's module and find `def _parse_rates(raw):` at the bottom. Another team's script contains `from rates import _parse_rates`. What does the import violate, and what happens at runtime?",
          options: [
            { text: "Nothing — leading underscores are required by Python syntax, so the import is sanctioned", correct: false, feedback: "Underscores are convention, not syntax; the import runs fine — which is precisely why the violation is easy to commit." },
            { text: "At runtime, exactly nothing — Python allows it. The violation is against the interface promise: _parse_rates is marked internal, so the other team has coupled themselves to code that may change without notice", correct: true, feedback: "Right: the underscore is a promise between people. The repair is a conversation — request a public function — not an import of internals." },
            { text: "Python raises an InterfaceError at import time", correct: false, feedback: "No such enforcement exists; Python documents the convention and leaves the policing to reviewers." },
            { text: "The import works but _parse_rates runs slower outside its own module", correct: false, feedback: "Performance is untouched; the cost is coupling — the internal may be renamed or removed and silently break the other team." },
          ],
          explanation: "The leading underscore marks a name as not part of the interface. Importing it couples you to internals their author may freely change — a promise broken, not a rule broken.",
        },
      ],
    },
    // ------------------------------------------------------------- d-04
    {
      slug: "d-04",
      title: "Readable Code Checklist",
      minutes: 30,
      summary:
        "Apply the naming, constants, docstring and layout conventions professionals expect — and close the course with the two-minute read-through ritual and the full 25-lesson map.",
      kind: "concept",
      objectives: [
        "Rewrite vague names (x, data2, tmp) into names that say what the value means, proving behavior is unchanged",
        "Replace magic numbers with named constants at the top of the module — one home per number",
        "Choose the right altitude for explanation: name, docstring, or comment — and write comments that say why, not what",
        "Run the two-minute read-through ritual on any piece of code before sharing it",
        "Place every lesson of this course (a-01 through d-04) on the map of what it built toward",
      ],
      why: "Every rule in this checklist exists because someone lost real time without it: the 2 a.m. bug hunt caused by 0.95 and 0.9 meaning two different discounts; the report nobody dared modify because every name was d, f and t; the correct solution rejected in review because no reviewer could read it. Readability is not decoration on working code — it is how working code stays working, because the person who keeps it correct has to be able to read it first. The checklist is short, mechanical and reason-backed: two minutes at the end of any change, and everything this course taught becomes visible in the code itself.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "This closing review stands on all three lessons of this module: d-01 (contracts in signatures and docstrings), d-02 (one job per function), d-03 (modules, interfaces, constants at the top). It also reaches back over the whole course — Parts A (how programs run), B (data structures and their costs) and C (algorithms) — because the final table of this lesson maps every one of those 25 lessons to its purpose. No new Python mechanics appear; only discipline.",
        },
        {
          kind: "heading",
          text: "The pilot's checklist",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Experienced pilots still run the checklist",
          text: "A pilot with 20,000 hours still walks the same printed checklist before every single flight — not because they do not know the plane, but because they know themselves: under pressure, tired, or interrupted, memory skips steps and the checklist does not. Code reviews work the same way. The read-through checklist in this lesson is deliberately short and mechanical — names, numbers, docstrings, layout — so it survives exactly the days when you are in a hurry, which are the days it matters most.",
        },
        {
          kind: "heading",
          text: "Code is read far more often than it is written",
        },
        {
          kind: "text",
          text: "You write a function once; after that it is read by reviewers, by teammates wiring it into their code, by whoever fixes the bug filed against it next quarter, and by you — six months older, remembering nothing. The economics are brutal: one minute saved writing cryptic code costs hours across every future reading. The professional answer is a **style guide**: a shared agreement on names and layout so that every file in a project reads the same way. Python's is **PEP 8** — the community's official conventions document (snake_case function names, 4-space indentation, and more). You do not need to memorize PEP 8 today; you need the handful of rules that pay for themselves every single file — which is exactly the checklist of this lesson.",
        },
        {
          kind: "heading",
          text: "Naming: the cheapest documentation",
        },
        {
          kind: "text",
          text: "A good name is a docstring you get for free. The two functions below compute the same thing; run them side by side and confirm the behavior is identical — then notice which one you did not have to explain to yourself:",
        },
        {
          kind: "code",
          title: "Same computation, two reading experiences",
          lang: "python",
          code: `# BEFORE: correct, and unreadable
def f(d):
    t = 0
    for k in d:
        t += d[k]
    return t / len(d)

# AFTER: the same computation, named honestly
def average_price(prices_by_city):
    return sum(prices_by_city.values()) / len(prices_by_city)

data = {"kyoto": 4.5, "osaka": 5.25, "nara": 3.75}
print(f(data))
print(average_price(data))`,
          output: `4.5
4.5`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Identical answers: the refactor changed reading, not behavior.",
          explain: [
            "`f(data)` gives a reviewer nothing — the body must be executed in their head before they can trust the call.",
            "`average_price(prices_by_city)` carries its own documentation; the body is a one-line confirmation of what the name promised.",
            "The AFTER body is shorter *because* good names remove the need for helper variables like t and k to make sense of the loop.",
          ],
        },
        {
          kind: "table",
          title: "Python's naming conventions — the working set",
          headers: ["Thing", "Convention", "Example", "What it signals to a reader"],
          rows: [
            ["Function / variable", "snake_case", "mean_price, cart_total", "an action or a value — lowercase words joined by underscores"],
            ["Module", "snake_case, short", "pricing, report", "a file with one reason to change (d-03)"],
            ["Constant", "UPPER_SNAKE_CASE", "TAX_RATE, HEAVY_FEE", "set once at the top, never reassigned — a tuning knob, not a variable"],
            ["Class", "PascalCase", "SalesReport", "a type — the classes you met in A1 announce themselves this way"],
            ["Internal name", "leading underscore", "_rate", "module plumbing, not part of the interface (d-03)"],
          ],
          caption:
            "PEP 8's core message in one table: the shape of a name tells the reader what kind of thing it is before a single body is read.",
        },
        {
          kind: "heading",
          text: "Magic numbers become named constants",
        },
        {
          kind: "text",
          text: "A **magic number** is a literal whose meaning is not in the code — `if weight > 5:` might mean five kilograms, five items, or five days; only the author's memory knows. The fix is not a comment but a **named constant**: a module-level name in UPPER_SNAKE_CASE, defined once, at the top, above everything that uses it. Here is the whole move, proven behavior-preserving:",
        },
        {
          kind: "code",
          title: "The numbers introduce themselves",
          lang: "python",
          code: `# BEFORE: what do 5, 9.5 and 4.5 mean? Nobody knows
def shipping_fee_v1(weight):
    if weight > 5:
        return 9.5
    return 4.5

# AFTER: the numbers introduce themselves
HEAVY_THRESHOLD_KG = 5
HEAVY_FEE = 9.5
STANDARD_FEE = 4.5

def shipping_fee(weight):
    """Return the shipping fee for a parcel of the given weight."""
    if weight > HEAVY_THRESHOLD_KG:
        return HEAVY_FEE
    return STANDARD_FEE

print(shipping_fee_v1(3), shipping_fee_v1(8))
print(shipping_fee(3), shipping_fee(8))`,
          output: `4.5 9.5
4.5 9.5`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Both versions agree on every input; only the reader's experience changed.",
          explain: [
            "The constants live at module top — the tuning knobs of the whole file gathered in one place (d-03's rule for ordering).",
            "When the carrier raises the heavy fee, exactly one line changes — the change test from d-03, satisfied by construction.",
            "The names carry units (`HEAVY_THRESHOLD_KG`) — the detail that prevents the classic kilogram-versus-pound bug.",
          ],
        },
        {
          kind: "heading",
          text: "Names, docstrings, comments: three altitudes",
        },
        {
          kind: "text",
          text: "Explanation in Python happens at three altitudes, and confusing them is the classic beginner mistake. The **name** says *what* — chosen well, it ends most questions. The **docstring** says *the contract* — what the function promises, its preconditions and postconditions (d-01). The **comment** says *why* — the reason a line does what it does, when the reason cannot be expressed in code at all: a workaround, a data quirk, a link to the decision. A comment that repeats the code (`i += 1  # add one to i`) is noise wearing a helpful costume; a comment that explains a why (`# round to 2 places: the ledger API truncates beyond that`) is worth its bytes in gold.",
        },
        {
          kind: "heading",
          text: "Worked review: two minutes on a teammate's function",
        },
        {
          kind: "text",
          text: "Here is the whole checklist applied at once, on one small inherited function. Read the BEFORE, then the review, then the AFTER — and watch the outputs stay identical:",
        },
        {
          kind: "code",
          title: "BEFORE — the inherited function, running",
          lang: "python",
          code: `# BEFORE: a teammate's function, reviewed
def calc(x, y, u):
    t = x * 1.1
    if u:
        print("total:", round(t + y, 2))
    else:
        return round(t + y, 2)

calc(10.0, 5.0, True)
print(calc(10.0, 5.0, False))`,
          output: `total: 16.0
16.0`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Two calls, two exit paths — one prints, one returns. Keep both lines in view.",
          explain: [
            "The flag `u` chooses between printing and returning — two behaviors, two output kinds, the d-01 smell in miniature.",
            "`1.1` is a magic number with a story nobody wrote down (it is a weekend surcharge, as it happens).",
            "The names x, y, u, t force every reader to reconstruct the roles the author already had in mind.",
          ],
        },
        {
          kind: "steps",
          title: "The review, in severity order",
          items: [
            "Find the behavior risk first: one function prints OR returns depending on a flag. Split along the flag (d-01/d-02): `weekend_total` computes and returns; `announce` prints. The caller — not the flag — now chooses the outcome.",
            "Hoist the magic number: `1.1` becomes `WEEKEND_MULTIPLIER = 1.1` at module top, above its only user (d-03 ordering rule).",
            "Rename for meaning: x → base_price, y → extra, t disappears entirely once the expression fits on one honest line.",
            "Add the docstrings: one line of promise each (d-01) — every public function now states its contract.",
            "Run both versions against the same calls and compare outputs line by line — identical means behavior survived; anything else means the review introduced a bug.",
          ],
        },
        {
          kind: "code",
          title: "AFTER — same behavior, different reading experience",
          lang: "python",
          code: `# AFTER: one function computes, one announces — names say which is which
WEEKEND_MULTIPLIER = 1.1

def weekend_total(base_price, extra):
    """Return base_price scaled by WEEKEND_MULTIPLIER, plus extra."""
    return round(base_price * WEEKEND_MULTIPLIER + extra, 2)

def announce(label, amount):
    """Print one report line in the standard format."""
    print(label + ":", amount)

announce("total", weekend_total(10.0, 5.0))
print(weekend_total(10.0, 5.0))`,
          output: `total: 16.0
16.0`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Byte for byte the same two lines as BEFORE.",
          explain: [
            "The print-versus-return flag is gone: the caller announces or doesn't, by choosing which function to call.",
            "`WEEKEND_MULTIPLIER` turns the surcharge into policy — visible, named, changed in one place.",
            "Both calls read as sentences now, and the two exit paths of the original became two names a reviewer can grep for.",
          ],
        },
        {
          kind: "visual",
          title: "How a stranger meets your code, in order",
          ascii: `   1. reads the names -------> mean_price, TAX_RATE, best_seller
        90% of understanding happens here, or never
   2. reads the docstring ----> the contract (d-01), consulted
        only when the name leaves a question open
   3. reads the body ---------> short, one-job bodies (d-02),
        read rarely and understood fast
   4. reads a comment -------> only for the WHY code cannot say:
                                  "# round to 2: the ledger API
                                   truncates beyond that"`,
          caption:
            "Each layer exists so the next layer is needed less often. A reader forced to step 3 for every question is reading d-01's smells, not your design.",
        },
        {
          kind: "heading",
          text: "The two-minute read-through ritual",
        },
        {
          kind: "steps",
          title: "Before any code leaves your hands",
          items: [
            "Names: every name says what the thing means — no x, no data2, no tmp; the conventions table holds (snake_case, UPPER_SNAKE_CASE, PascalCase).",
            "Numbers: no magic numbers — every constant named at module top, one home per number, units included.",
            "Contracts: every public function carries a one-line docstring; preconditions stated where they exist (d-01).",
            "Jobs: every function passes the and test (d-02); no flag parameters choosing between behaviors.",
            "Boundaries: constants at top, public interface, _underscore helpers, wiring at the bottom (d-03); no utils junk drawer.",
            "Layout: consistent 4-space indentation, blank lines between functions, imports at the top — the PEP 8 basics, applied uniformly.",
            "Run it once more, top to bottom, and read the output as a stranger would. Two minutes. Every time.",
          ],
        },
        {
          kind: "heading",
          text: "The community's own checklist",
        },
        {
          kind: "text",
          text: "Python ships the community's design philosophy inside the language itself: `import this` prints the Zen of Python — nineteen aphorisms written in 1999 and still the shortest honest summary of Python style. Several lines of it are this module verbatim: *Explicit is better than implicit* is d-03's visible wiring; *Errors should never pass silently* is d-01's fail-loudly rule; *Readability counts* is this lesson. Here is the real output, exactly as Python prints it:",
        },
        {
          kind: "code",
          title: "import this — the Zen of Python, verbatim",
          lang: "python",
          code: `import this`,
          output: `The Zen of Python, by Tim Peters

Beautiful is better than ugly.
Explicit is better than implicit.
Simple is better than complex.
Complex is better than complicated.
Flat is better than nested.
Sparse is better than dense.
Readability counts.
Special cases aren't special enough to break the rules.
Although practicality beats purity.
Errors should never pass silently.
Unless explicitly silenced.
In the face of ambiguity, refuse the temptation to guess.
There should be one-- and preferably only one --obvious way to do it.
Although that way may not be obvious at first unless you're Dutch.
Now is better than never.
Although never is often better than *right* now.
If the implementation is hard to explain, it's a bad idea.
If the implementation is easy to explain, it may be a good idea.
Namespaces are one honking great idea -- let's do more of those!`,
          outputNote:
            "Real executed session — this exact code run with python3 3.12. Deterministic: every Python 3 prints these nineteen lines.",
          explain: [
            "Line 7 of the poem — *Readability counts* — is the one this lesson operationalizes into a checklist.",
            "*Errors should never pass silently* is d-01's loud-crash rule, stated by the language's own authors thirteen words.",
            "*If the implementation is hard to explain, it's a bad idea* is the and test from d-02, wearing poetry's clothes.",
          ],
        },
        {
          kind: "heading",
          text: "The course in one table",
        },
        {
          kind: "text",
          text: "This course promised four things, one per module: explain where values live and how names point at them; trace program execution precisely; choose structures by their strengths and explain costs in Big-O terms; implement the canonical algorithms and break problems down recursively; and — this module — design functions as contracts and organize programs into cohesive modules. Here is every one of the 25 lessons mapped to the goal it served:",
        },
        {
          kind: "table",
          title: "Course outline — all 25 lessons, all goals",
          headers: ["Lesson", "What it taught", "Goal served"],
          rows: [
            ["a-01 Names Bind to Objects", "Names, objects, references; why two names can be one object", "Explain where values live and how names point at them"],
            ["a-02 Mutability and Copies", "Mutability, shallow copies, aliasing surprises", "Explain where values live and how names point at them"],
            ["a-03 The Call Stack", "Frames, parameters, returns; calls stacking and unwinding", "Trace program execution precisely"],
            ["a-04 Tracing Programs by Hand", "State tables, dry runs, executing code on paper", "Trace program execution precisely"],
            ["b-01 Arrays Under the Hood", "Contiguous memory; instant index access, costly inserts", "Choose structures by their strengths and costs"],
            ["b-02 Dynamic Lists", "How Python lists grow; amortized append", "Choose structures by their strengths and costs"],
            ["b-03 Stacks: LIFO", "Push and pop; undo, parsing, backtracking", "Choose structures by their strengths and costs"],
            ["b-04 Queues: FIFO", "Enqueue and dequeue; scheduling, buffering", "Choose structures by their strengths and costs"],
            ["b-05 Hashing and Buckets", "Hash functions, buckets, the O(1) trick", "Choose structures by their strengths and costs"],
            ["b-06 Collisions and Load Factor", "Chaining, resizing, the fine print of hash tables", "Choose structures by their strengths and costs"],
            ["b-07 Counting Operations", "Step counts as input grows; dropping constants", "Explain growth rates in Big-O terms"],
            ["b-08 The Common Complexity Classes", "O(1) to O(n^2); recognizing the shapes on sight", "Explain growth rates in Big-O terms"],
            ["c-01 Linear Search", "The obvious scan; best and worst cases", "Implement and explain the canonical algorithms"],
            ["c-02 Binary Search", "Halving on sorted input; the off-by-one demons", "Implement and explain the canonical algorithms"],
            ["c-03 Selection and Insertion Sort", "Two quadratic sorts, felt in the fingers", "Implement and explain the canonical algorithms"],
            ["c-04 Merge Sort", "Divide and conquer; the n log n breakthrough", "Implement and explain the canonical algorithms"],
            ["c-05 Quicksort and Built-ins", "Partitioning; why Timsort wins in practice", "Implement and explain the canonical algorithms"],
            ["c-06 Sorting in Practice", "key functions, stability, multi-criteria sorts", "Implement and explain the canonical algorithms"],
            ["c-07 Recursive Functions", "Base cases, recursive cases, termination", "Break problems down recursively"],
            ["c-08 Recursion on Data", "Trees and nested structure — recursion's home turf", "Break problems down recursively"],
            ["c-09 Recursion vs Iteration", "Converting between the two forms deliberately", "Break problems down recursively"],
            ["d-01 Designing Good Signatures", "Contracts, preconditions, honest returns", "Design functions as contracts"],
            ["d-02 Single Responsibility", "The and test; test-locked, behavior-preserving splits", "Design functions as contracts"],
            ["d-03 Cohesion and Coupling", "Group by reason to change; keep the wires visible", "Organize programs into cohesive modules"],
            ["d-04 Readable Code Checklist", "Naming, constants, docstrings; the closing ritual", "Organize programs into cohesive modules"],
          ],
          caption:
            "Twenty-five lessons, four modules, one arc: from understanding what the machine does (A) to doing it well by design (D).",
        },
        {
          kind: "heading",
          text: "Where you go next",
        },
        {
          kind: "text",
          text: "This was the last lesson of Programming Fundamentals — and the last course of School A (Programming). Two doors open from here. The first is the course's final assessment: 28 questions across all four modules, taken without notes — take it soon, while Parts A and B are still fresh. The second is School E (Python Libraries), where NumPy and Pandas are waiting — and where you will discover that this module was secretly a reading course: every professional library you will ever `import` is a set of modules with designed interfaces, written by people obeying d-01 through d-04. You will read `pandas.read_csv`'s docstring the way you read `statistics.mean`'s in this module — as a contract, held to the standards you now know how to apply to your own code.",
        },
      ],
      terms: [
        { term: "style guide", definition: "A shared agreement on names and layout so every file in a project reads the same way. Python's official one is PEP 8: snake_case functions, 4-space indents, UPPER_SNAKE_CASE constants." },
        { term: "magic number", definition: "A literal whose meaning is not in the code (if weight > 5:). The fix is not a comment but a named constant — the meaning moves into a name, defined once at module top." },
        { term: "named constant", definition: "A module-level name in UPPER_SNAKE_CASE (TAX_RATE, HEAVY_FEE), defined once above everything that uses it and never reassigned — the file's tuning knobs, gathered in one place." },
        { term: "comment", definition: "The # note inside code, for the WHY a line does what it does — workarounds, data quirks, decisions. It says why, never what: i += 1 # add one to i is noise." },
        { term: "read-through ritual", definition: "The two-minute closing checklist before code leaves your hands: names, magic numbers, docstrings, one job per function, boundaries, layout — then one final run, top to bottom." },
      ],
      mistakes: [
        {
          mistake: "Writing comments that narrate the code: `total = a + b  # add a and b`.",
          why: "The comment repeats what the line already says, so readers learn to skip comments — and the one comment that mattered gets skipped with them.",
          fix: "Comments carry the why only (\"# tax excluded: invoice line 42\"). If the what needs explaining, fix the names instead — a good name is documentation that cannot go stale.",
        },
        {
          mistake: "Names that encode types or sequence instead of meaning: data2, tmp_f, x1 and x2.",
          why: "They tell a reader nothing about the value's role, and they lie gracefully: data2 becomes data3 after the next change and nobody notices.",
          fix: "Name the meaning the value carries — input_prices, tax_total. If two values genuinely differ by role, the names must say which is which.",
        },
        {
          mistake: "Fixing a magic number in one of its three appearances and shipping.",
          why: "The other two occurrences still carry the old value; the program now applies two different policies at once — a bug that no error message will ever report.",
          fix: "Hoist the constant first, replace every occurrence, then search the file for the literal to prove none survived.",
        },
        {
          mistake: "Treating the checklist as decoration to apply 'when there's time'.",
          why: "There is never time later: the next task starts, the code ships readable-later, and the reader who pays is the one debugging it at 2 a.m. — often you.",
          fix: "Bind the ritual to a trigger: before every commit, every hand-off, every 'done'. Two minutes, same order, every time — like the pilot's checklist.",
        },
      ],
      takeaways: [
        "Code is read far more often than written: naming is the cheapest documentation, and it never goes stale.",
        "Magic numbers become named constants — UPPER_SNAKE_CASE, module top, one home per number, units in the name.",
        "Three altitudes of explanation: names say what, docstrings state the contract, comments explain why — never the what.",
        "The review runs severity order: behavior risks (flags, mixed outputs) before clarity risks (names, numbers, layout).",
        "The ritual is short and bound to a trigger — two minutes before code leaves your hands, every time.",
      ],
      quiz: [
        {
          id: "d-04-q1",
          prompt: "A script prices shipping with `if weight > 5:` and three separate functions each containing `return 9.5`. What is the honest repair, and why is a comment not it?",
          options: [
            { text: "Add a comment where the numbers appear: # 5 means kilograms, 9.5 is the heavy fee", correct: false, feedback: "A comment documents the three copies but leaves them as three copies — the next fee change edits one and ships the other two unchanged." },
            { text: "Define HEAVY_THRESHOLD_KG = 5 and HEAVY_FEE = 9.5 at module top and use the names everywhere — one home per number", correct: true, feedback: "Right: the meaning moves into the name, all occurrences share one source, and the next change is a one-line edit that cannot miss a copy." },
            { text: "Move the numbers into a config.txt file next to the script", correct: false, feedback: "Externalizing values helps some deployments, but the magic-number problem — meaningless literals at use sites — survives the move unless a name carries it." },
            { text: "Round the fees to integers so they are easier to read", correct: false, feedback: "Readability of a digit is not the problem; the problem is that neither 5 nor 9.5 says what it means or where its siblings live." },
          ],
          explanation: "Magic numbers are cured by names, not by comments: a named constant states the meaning once, at the top, and every use site reads it — and the next change touches exactly one line.",
        },
        {
          id: "d-04-q2",
          prompt: "Your function contains the line `prices = [round(p * 0.08, 2) for p in raw]` and you want to explain that 0.08 is the VAT rate introduced by the April regulation. Where does that explanation belong?",
          options: [
            { text: "In the function's docstring, replacing its contract description", correct: false, feedback: "The docstring's job is the function's contract (d-01) — inputs, promise, preconditions — not the history of individual lines." },
            { text: "In a name plus, if the regulation matters, a short why-comment: TAX_RATE = 0.08 at module top, and at most a one-line note citing the rule where the story is needed", correct: true, feedback: "Correct: the meaning (it is the tax rate) goes into the name; the *why this value* — the regulation — is exactly what comments are for, when that context matters to a reader." },
            { text: "In the variable name: prices = [round(p * vat_rate_april_regulation, 2) ...]", correct: false, feedback: "Stuffing history into a name makes it unreadable and wrong in May; names say what the value is, not why it was chosen." },
            { text: "Nowhere — good code explains itself completely", correct: false, feedback: "Code can say what it does; it cannot say why 0.08 and not 0.09 — that context exists only in the world outside the program, and comments are the only seat it has." },
          ],
          explanation: "Names carry what, comments carry why, docstrings carry the contract. The VAT rate needs all three instruments used at their own altitudes.",
        },
        {
          id: "d-04-q3",
          prompt: "You inherit `def calc(x, y, u)` which prints when u is true and returns when u is false, contains the magic number 1.1, and has no docstring. Following this module's severity order, what do you fix first?",
          options: [
            { text: "The missing docstring — undocumented code is the highest risk", correct: false, feedback: "A docstring on a function with two exit paths documents a design that still needs to change; clarity fixes come after behavior fixes." },
            { text: "The mixed print/return flag behavior — it is the risk that makes results wrong or lost, so the function must be split before anything is polished", correct: true, feedback: "Correct: severity order puts behavior risks first (d-01/d-02), then the magic number (one-line fix, next), then names and docstrings last — polish on a stable shape." },
            { text: "The magic number 1.1 — constants before everything", correct: false, feedback: "Hoisting the constant is real and cheap, but it is a clarity fix on a function whose behavior is still split; split first, hoist onto the stable result." },
            { text: "Nothing — the function is inherited and working, so the checklist does not apply", correct: false, feedback: "Inherited-and-working is exactly the situation the ritual exists for: every future reader pays the reading cost until someone runs the two minutes." },
          ],
          explanation: "Severity order from this module: fix what can make results wrong or lost (flags, mixed outputs, hidden state) before what makes them unclear (names, numbers, docstrings).",
        },
      ],
    },
  ],
  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "d-b1",
      tier: "beginner",
      title: "Anatomy of a contract",
      prompt:
        "Here is a function's public face: `def price_with_tax(price: float, label: str) -> float` with the docstring \"Return price with the tax rate for label applied. Precondition: label is a key of RATES.\" Question 1: Name the three parts of the signature. Question 2: What does the caller owe before calling (the precondition, in plain words)? Question 3: What does the function promise in return (the postcondition)? Question 4: A teammate calls it with label='legacy' and gets a KeyError — whose bug is that, and where did the crash happen?",
      hint: "Lesson d-01: signature = name + parameters + return kind; precondition = the caller's duty; postcondition = the function's promise. A violated precondition is the caller's bug, and an honest function fails loudly at the broken call.",
      solution: `(1) The signature's three parts: the name (price_with_tax),
    the parameters (price: float, label: str — two inputs, in order),
    and the return kind (-> float, one kind of value out).

(2) Precondition — the caller's duty: label must be one of the keys
    of RATES (the module's table of rates). Passing anything else is
    a call the function never promised to honor.

(3) Postcondition — the function's promise: given a float price and
    a valid label, it returns the price with that label's tax rate
    applied, as a float.

(4) The caller's bug. The contract was published (in the docstring),
    the caller broke it, and the function did the honest thing:
    it failed immediately, at the broken call, with an error naming
    the missing key. The fix belongs at the call site — pass a valid
    label (or ask the module's author for one).`,
      concepts: ["signature", "precondition", "postcondition", "contract"],
    },
    {
      id: "d-b2",
      tier: "beginner",
      title: "Predict the mixed returns",
      prompt:
        "Predict exactly what each of the four print lines below outputs (remember: print shows None as the word None). Then answer: which lesson d-01 smell does this function commit, and what is the honest redesign? Assume the code runs top to bottom as one script:\n\n`def normalize(value, strict):`\n`    if value < 0:`\n`        if strict:`\n`            return None`\n`        return 0`\n`    if value > 100:`\n`        return 100`\n`    return value`\n\n`print(normalize(-5, True))`  /  `print(normalize(-5, False))`  /  `print(normalize(250, False))`  /  `print(normalize(42, True))`",
      hint: "Trace each call through the branches in order; note that two different kinds of thing can come back (an int or None). For the redesign: one function, one behavior — what would you do with the strict branch?",
      solution: `The four outputs (all verified by running the code):
    print(normalize(-5, True))    -> None
    print(normalize(-5, False))   -> 0
    print(normalize(250, False))  -> 100
    print(normalize(42, True))    -> 42

The smell: mixed return types (sometimes an int, sometimes None)
    driven by a flag parameter (strict) that chooses between two
    behaviors. Every caller must check what kind of thing came back
    before using it, and the flag's meaning lives in the body, not
    the def line.

The honest redesign: two functions, one behavior each —
    normalize_or_zero(value)  -> clamps negatives to 0, caps at 100
    normalize_strict(value)   -> returns the clamped value, or raises
                                 ValueError on negative input
Then no caller ever receives a surprise None, and the def lines
    document both behaviors without reading a single body.`,
      concepts: ["predict output", "mixed return types", "flag parameter", "redesign"],
    },
    {
      id: "d-b3",
      tier: "beginner",
      title: "Retire the flag",
      prompt:
        "The starter contains a working one-job-per-behavior violation in miniature: a tax flag choosing between taxed and duty-free pricing. Replace the two TODO bodies so that price_with_tax applies TAX_RATE (add it on top, round to 2 places) and price_duty_free returns the price unchanged, also rounded to 2 places. Do not change the driver below the line — the autograder compares its output.",
      hint: "Each function is one expression: round(price * (1 + TAX_RATE), 2) for the taxed one, round(price, 2) for the duty-free one. The flag is already gone — that was the point of the redesign.",
      starter: `TAX_RATE = 0.08

def price_with_tax(price):
    """Return price with TAX_RATE applied, rounded to 2 places."""
    ...  # TODO: replace this line with the real body

def price_duty_free(price):
    """Return price rounded to 2 places, with no tax applied."""
    ...  # TODO: replace this line with the real body

# --- driver: do not change below this line ---
print(price_with_tax(10.0))
print(price_duty_free(19.99))`,
      solution: `TAX_RATE = 0.08

def price_with_tax(price):
    """Return price with TAX_RATE applied, rounded to 2 places."""
    return round(price * (1 + TAX_RATE), 2)

def price_duty_free(price):
    """Return price rounded to 2 places, with no tax applied."""
    return round(price, 2)

# --- driver: do not change below this line ---
print(price_with_tax(10.0))
print(price_duty_free(19.99))`,
      expectedOutput: `10.8
19.99`,
      concepts: ["flag parameter", "honest signatures", "write code"],
    },
    // ----- intermediate (application) -----
    {
      id: "d-i1",
      tier: "intermediate",
      title: "Design review: the and confession",
      prompt:
        "Review this inherited function from a data pipeline (assume it works): `def read_and_score(path):` — it opens the file at path, skips lines starting with '#', converts each remaining line to a number, prints 'skipped N header lines', computes the mean of the numbers, prints 'mean: M', and returns the mean. Question 1: List every distinct responsibility it holds. Question 2: Propose a decomposition — name and signature for each function, one job each. Question 3: What must you write BEFORE changing anything, and what must it do?",
      hint: "The name confesses with 'and', but the body holds more than two jobs: reading, filtering/parsing, counting skips, computing, and printing twice. For question 3, remember d-02's loop: the lock comes first.",
      solution: `(1) Five distinct responsibilities, tangled in one body:
      a. read the file (input handling)
      b. parse and filter lines (skip '#', convert to numbers)
      c. count what was skipped (bookkeeping)
      d. compute the mean (the actual analysis)
      e. print two report lines (presentation)

(2) A decomposition with one job each — signatures proposed:
      read_lines(path) -> list of raw lines from the file
      parse_scores(lines) -> (scores, skipped_count)
      mean(scores) -> float  (raises on empty — precondition stated)
      print_summary(skipped_count, mean_value) -> None
    The pipeline becomes four honest calls; every name states its
    result, and a future caller can have the mean WITHOUT any
    printing — impossible today.

(3) The behavior lock, written first: a small test function with
    asserts against the current outputs — e.g. a sample file's
    parsed scores, its skip count, and its mean. It must run GREEN
    on the untouched original, and it must be run again after every
    extraction. Identical results before and after are the only
    honest proof the refactor changed structure, not behavior.`,
      concepts: ["design review", "single responsibility", "decomposition", "behavior lock"],
    },
    {
      id: "d-i2",
      tier: "intermediate",
      title: "Split the counter from the reporter",
      prompt:
        "The starter's driver is wired but the two functions are empty stubs — until you implement both, running it prints nothing at all. Implement count_words(text) to return the number of whitespace-separated words in text (str.split does the splitting), and report(count) to print exactly one line: 'word count: ' followed by the count. One function computes and returns; the other presents — do not let either do the other's job. The driver must stay unchanged; the autograder compares its output.",
      hint: "count_words is one return expression built around len(text.split()); report is one print. If you find yourself printing inside count_words or returning from report, you have crossed the jobs.",
      starter: `def count_words(text):
    """Return the number of whitespace-separated words in text."""
    ...  # TODO: implement this function

def report(count):
    """Print the fixed report line: "word count: <count>"."""
    ...  # TODO: implement this function

# --- driver: do not change below this line ---
n = count_words("the quick brown fox")
report(n)`,
      solution: `def count_words(text):
    """Return the number of whitespace-separated words in text."""
    return len(text.split())

def report(count):
    """Print the fixed report line: "word count: <count>"."""
    print("word count:", count)

# --- driver: do not change below this line ---
n = count_words("the quick brown fox")
report(n)`,
      expectedOutput: `word count: 4`,
      concepts: ["single responsibility", "decomposition", "write code"],
    },
    {
      id: "d-i3",
      tier: "intermediate",
      title: "Case analysis: the drifting summary",
      prompt:
        "Two analysts share a script. It has a module-level list RECORDS, a function load_more(rows) that does RECORDS.extend(rows), and a function summarize() that prints the average of RECORDS. Analyst A calls load_more twice, then summarize, and gets 4.5. Later, analyst B (new to the script) opens the file fresh, calls summarize once to 'see what the data looks like', then calls load_more once and summarize again — and gets a different first number than A's script ever showed, plus a second number after loading more. Using d-03's vocabulary, explain exactly what happened, why summarize's signature is lying, and what the repair looks like.",
      hint: "Whose memory holds RECORDS between calls? What does summarize's empty parameter list claim about what it needs? And what does the honest version take in and hand back?",
      solution: `What happened: RECORDS is shared mutable module-level state, so both
    functions are secretly coupled to it and to each other through
    it. The output of summarize() depends on how many times load_more
    ran before it — call-order dependence, the signature invisible.

Why the signature lies: summarize() takes no arguments, which
    promises 'I need nothing from you' — while it actually reads a
    global that other code changes. A caller cannot see the
    dependency at the call site, so the two analysts ran what looked
    like the same code and got different numbers (exactly the
    order-dependence traced by hand in Part A).

The repair: make the wiring explicit —
    load_more(current, new_rows) -> a NEW extended list (or mutate
    a list that is passed in and returned)
    summarize(records) -> prints the average of exactly the records
    handed to it
Now every input is visible at the call site, the same calls always
    produce the same story, and each function can be tested alone.
    Module-level names go back to being constants only.`,
      concepts: ["case analysis", "hidden coupling", "shared state", "call-order dependence"],
    },
    // ----- advanced (transfer / design) -----
    {
      id: "d-a1",
      tier: "advanced",
      title: "Design review: the inherited order handler",
      prompt:
        "You inherit this working function, called from three places in a live order system:\n\n`def process_orders(orders, quick):`\n`    n = 0`\n`    tot = 0.0`\n`    for o in orders:`\n`        if o[2] > 100:`\n`            tot += o[2] * 0.9`\n`        else:`\n`            tot += o[2]`\n`        n += 1`\n`    if not quick:`\n`        print('orders:', n)`\n`        print('total:', round(tot, 2))`\n`    if tot > 1000:`\n`        print('qualifies for free shipping')`\n`    return tot`\n\nWrite the review you would hand back: every design problem you can find (there are at least six), each tagged with the lesson that governs it (d-01 to d-04), listed in severity order — behavior risks before clarity risks — followed by your proposed decomposition and the exact first move you would make before touching anything.",
      hint: "Count the smells: a flag that suppresses printing, magic numbers 100 / 0.9 / 1000, names n / tot / o / orders-tuples-by-position, printing AND returning, no docstring, and a body holding three jobs. Severity order: what can make results wrong or lost comes first.",
      solution: `The review, severity-ordered:

1. MIXED OUTPUT PATHS (d-01) — the function prints AND returns,
   and the quick flag decides which. One caller wants the number,
   another wants the report; neither can be sure what they got.
   Split: computing vs announcing.

2. FLAG PARAMETER (d-01) — 'quick' means 'skip the report' only to
   someone who has read the body. Three call sites each need an
   archaeologist. Fix: two call shapes, named functions.

3. THREE JOBS IN ONE BODY (d-02) — discount policy, counting, and
   reporting are welded together. Proposed decomposition, one job
   each:
       discounted_total(orders) -> float   (the pricing policy)
       order_count(orders) -> int          (or len(orders) inline)
       print_order_summary(count, total) -> None   (presentation)
   with process_orders kept as a thin composer so the three live
   call sites survive untouched.

4. MAGIC NUMBERS (d-04) — 100, 0.9 and 1000 are three policies
   wearing literals. Hoist: BULK_THRESHOLD = 100,
   BULK_DISCOUNT_RATE = 0.9, FREE_SHIPPING_THRESHOLD = 1000 —
   at module top, one home each.

5. NAMES (d-04) — n, tot, o say nothing, and o[2] accesses a tuple
   by position, which breaks silently if the tuple's shape changes.
   Rename to order_count, total, order; unpack tuples where read.

6. NO DOCSTRING (d-01) — the contract (what orders must look like,
   what comes back) is nowhere. One line of promise plus the
   precondition ('orders are (id, customer, amount) tuples').

First move, before touching anything: write the behavior lock —
   a test with asserts on discounted totals for a known sample
   (including one order above 100 and one below, plus the
   free-shipping boundary) — and run it green on the untouched
   original. Then extract one piece at a time, test after each.`,
      concepts: ["design review", "flag parameter", "magic numbers", "single responsibility", "severity order"],
    },
    {
      id: "d-a2",
      tier: "advanced",
      title: "Rebuild the pipeline under the lock",
      prompt:
        "The starter contains a DATA blob and a driver that fails politely until two functions exist. Write load_rows(text) to parse text into a list of (name, amount) tuples — one per non-empty line, splitting each line on ',' with the amount as a float — and report_total(rows) to print exactly one line: the row count, the word 'rows,', the word 'total', and the total of all amounts rounded to 2 places. The driver must stay unchanged and its output is autograded. Bonus discipline (not graded): before writing the functions, write down the expected line on paper — your prediction is the behavior lock in miniature.",
      hint: "str.splitlines() walks the lines, line.split(',') cuts each one, float() converts the amount, and round(sum(...), 2) finishes the report. Skip empty lines so stray newlines cannot create a crash row. If the driver still prints the starter line, one of the two names is missing or misspelled.",
      starter: `DATA = "mug,4.5\nhat,9.0\npen,2.75"

# TODO 1: write load_rows(text) -> a list of (name, amount) tuples,
#         one per non-empty line, splitting each line on ",".
# TODO 2: write report_total(rows) -> prints "<count> rows, total <total>"
#         with the total rounded to 2 places.

# --- driver: do not change below this line ---
try:
    rows = load_rows(DATA)
    report_total(rows)
except NameError:
    print("starter: define load_rows and report_total to see the report")`,
      solution: `DATA = "mug,4.5\nhat,9.0\npen,2.75"

def load_rows(text):
    """Return a list of (name, amount) tuples parsed from text."""
    rows = []
    for line in text.splitlines():
        if line:
            name, amount = line.split(",")
            rows.append((name, float(amount)))
    return rows

def report_total(rows):
    """Print the row count and the total of all amounts, rounded."""
    total = sum(amount for _, amount in rows)
    print(len(rows), "rows, total", round(total, 2))

# --- driver: do not change below this line ---
try:
    rows = load_rows(DATA)
    report_total(rows)
except NameError:
    print("starter: define load_rows and report_total to see the report")`,
      expectedOutput: `3 rows, total 16.25`,
      concepts: ["write code", "decomposition", "honest signatures", "prediction as lock"],
    },
  ],
  assessment: [
    {
      id: "d-as-1",
      prompt: "In lesson d-01's terms, what are the three parts of a function's signature?",
      options: [
        { text: "The name, the parameters (names and order), and the kind of value it returns", correct: true, feedback: "Correct — those three facts, fixed on the def line, are the entire public agreement; everything else is private." },
        { text: "The name, the body, and the comments", correct: false, feedback: "The body and comments are behind the wall — the caller programs against the def line, not the implementation." },
        { text: "The imports, the def keyword, and the return statement", correct: false, feedback: "Those are syntax elements of the file, not facts a caller relies on at the call site." },
        { text: "The file it lives in, its tests, and its docstring", correct: false, feedback: "Useful neighbors, but the signature itself is only the name, the parameters, and the return kind." },
      ],
      explanation: "Signature = name + parameters + return kind. It is the contract: the only thing that crosses the wall between caller and body.",
    },
    {
      id: "d-as-2",
      prompt: "Which of these parameter lists contains a flag parameter in the d-01 sense?",
      options: [
        { text: "is_adult(age) — it eventually returns True or False", correct: false, feedback: "A boolean *return* is a value like any other; the smell is a boolean *parameter* that switches the function between two behaviors." },
        { text: "report(rows, verbose) — verbose decides whether the body prints extra lines", correct: true, feedback: "Exactly: the parameter selects between two behaviors, and its meaning lives in the body where callers cannot see it." },
        { text: "round(x, 2) — the 2 is a number, not a name", correct: false, feedback: "The 2 is a value the function uses, not a switch between two different jobs; round does one thing with both arguments." },
        { text: "mean(prices) — prices can be any length", correct: false, feedback: "Variability of data is normal; a flag parameter is about choosing behavior, not carrying data." },
      ],
      explanation: "A flag parameter is an input whose only job is to choose which behavior the function performs — moving meaning from the def line into the body.",
    },
    {
      id: "d-as-3",
      prompt: "You redesign a flag function into two one-job functions. What proves the redesign safe?",
      options: [
        { text: "The two new functions are shorter than the original", correct: false, feedback: "Length is not the standard — a shorter function can still behave differently; proof needs execution, not line counts." },
        { text: "Running both versions against the same calls and comparing outputs line by line — identical results, behavior preserved", correct: true, feedback: "Right: this is exactly how d-01 retired the discount flag, with both runs shown real and byte-for-byte identical." },
        { text: "Adding type hints to the new functions", correct: false, feedback: "Hints document the contract; they prove nothing about behavior — Python does not even enforce them at runtime." },
        { text: "The new names read well at the call sites", correct: false, feedback: "Good names are necessary and were the point — but readability cannot prove the numbers did not change. Execution can." },
      ],
      explanation: "Behavior preservation is proven by execution: same inputs, same outputs, before and after. Names and hints are documentation, not evidence.",
    },
    {
      id: "d-as-4",
      prompt: "Which function name fails the 'and test' from lesson d-02?",
      options: [
        { text: "format_report(rows)", correct: false, feedback: "One sentence, one job: it returns the formatted report. The name passes cleanly." },
        { text: "load_and_validate(path)", correct: true, feedback: "Correct — the 'and' is a confession: reading the file and checking it are two jobs with two different reasons to change." },
        { text: "best_seller(rows)", correct: false, feedback: "Named after its result, one job: finding the best seller. It passes." },
        { text: "print_summary(stats)", correct: false, feedback: "One job (presenting), stated honestly in the name. Passing, not confessing." },
      ],
      explanation: "The and test: if the name — or the one-sentence description — needs 'and', the function holds more than one job, and the word marks the seam to split along.",
    },
    {
      id: "d-as-5",
      prompt: "In d-02's refactor loop, when exactly does the behavior-lock test run?",
      options: [
        { text: "Once, after the whole refactor is finished", correct: false, feedback: "One run at the end tells you something broke, but not which of the five extractions did it — and it lets you drift for the entire session." },
        { text: "Before the first change (green on the original) and again after every single extraction", correct: true, feedback: "Exactly: lock first, then after each small move. A failure names the move that caused it within seconds." },
        { text: "Only if the original function was already tested by someone else", correct: false, feedback: "Inherited code usually has no tests — which is precisely why writing the lock yourself, first, is the professional move." },
        { text: "Never — asserts are for grading, not for refactoring", correct: false, feedback: "Asserts are the mechanism that turns 'I think it still works' into a mechanical proof, every step of the way." },
      ],
      explanation: "The loop is test → green → extract → test → green → extract. Each step is provable; no drift accumulates; a failure points at the one move just made.",
    },
    {
      id: "d-as-6",
      prompt: "A 30-line function parses rows, computes a total, and prints a report. Which decomposition follows d-02 honestly?",
      options: [
        { text: "Three functions of 10 lines each, named part1, part2, part3", correct: false, feedback: "Mechanical splitting by length: the names state nothing, and each piece may still hold fragments of all three jobs." },
        { text: "parse_rows(text), total_of(rows), and print_report(rows, total) — one job each, connected through parameters and returns", correct: true, feedback: "Right: the seams follow the jobs, every name states its result, and each piece can be tested and reused alone." },
        { text: "One function that takes a do_parse flag, a do_total flag, and a do_print flag", correct: false, feedback: "Three flags are three smells — every caller now answers three questions whose meanings live in the body." },
        { text: "Keep the 30 lines and add section comments (# parse, # compute, # print)", correct: false, feedback: "Comments describe jobs; functions enforce them. The comment version still cannot be tested or reused piece by piece." },
      ],
      explanation: "Honest decomposition follows responsibilities, named after results, wired through signatures — not line counts, not flags, not comments.",
    },
    {
      id: "d-as-7",
      prompt: "By d-03's working test, when is a module cohesive?",
      options: [
        { text: "When all its functions are short", correct: false, feedback: "Short functions help readability, but cohesion is about reasons to change, not length — a module of short unrelated functions is still a junk drawer." },
        { text: "When you can name exactly one reason the module would have to change", correct: true, feedback: "That is the test: one reason to change — the pricing rules, the report format, the data loading. One reason, one module." },
        { text: "When it contains the largest number of shared helpers", correct: false, feedback: "Sharing is not belonging: a pile of shared helpers (utils.py) is the classic LOW-cohesion failure." },
        { text: "When it imports as few other modules as possible", correct: false, feedback: "That describes low coupling, the partner concept — a module can be uncoupled from everything and still be a junk drawer inside." },
      ],
      explanation: "Cohesion is tested by reasons to change: name the one reason. If you need several, the unit holds several responsibilities and should be split.",
    },
    {
      id: "d-as-8",
      prompt: "Function A does `global total; total += x`. Function B calls A three times and gets a different answer each session depending on what ran earlier. What does d-03 call this, and what is the repair?",
      options: [
        { text: "Recursion — A should stop calling itself", correct: false, feedback: "No self-call is involved; the issue is invisible state outside A's frame, invisible in A's signature." },
        { text: "Hidden coupling through shared global state — repair by passing the total in and returning the new total out", correct: true, feedback: "Correct: the wiring becomes visible at the call site, order-dependence disappears, and the signature starts telling the truth." },
        { text: "A type error — total should be a float from the start", correct: false, feedback: "The type is irrelevant; even a perfectly typed global makes behavior depend on call order." },
        { text: "Normal Python behavior with no repair available", correct: false, feedback: "It is normal Python *behavior* — which is why it is a design trap — and d-03's repair (explicit in/out) is completely available." },
      ],
      explanation: "Shared mutable globals couple functions invisibly and make behavior call-order-dependent. The repair: state travels through parameters and returns, never behind the signature's back.",
    },
    {
      id: "d-as-9",
      prompt: "A teammate's module ends with `def _parse_rates(raw):`. Your script says `from rates import _parse_rates`. What happens at runtime, and what have you actually violated?",
      options: [
        { text: "Python blocks the import with a protection error", correct: false, feedback: "No enforcement exists — the import runs cleanly, which is exactly why this trap is easy to fall into." },
        { text: "The import runs fine; you have violated the interface promise — the underscore marks the name internal, so its author may change or delete it without warning you", correct: true, feedback: "Right: the underscore is a promise between people, not a lock. The right move is to ask the author for a public function." },
        { text: "Nothing is violated — importing any name is always legitimate", correct: false, feedback: "Legitimate for the interpreter, illegitimate by the convention the underscore encodes: you coupled yourself to internals." },
        { text: "The import works but _parse_rates returns None outside its own module", correct: false, feedback: "The function works identically anywhere; the cost is not breakage today but coupling — silent breakage the day the author refactors." },
      ],
      explanation: "The leading underscore is the boundary between interface and internals. Crossing it is a promise broken, not a rule broken — and the bill arrives at the author's next refactor.",
    },
    {
      id: "d-as-10",
      prompt: "A script contains `if weight > 5:` and, in three separate functions, `return 9.5`. What is d-04's honest repair?",
      options: [
        { text: "Comment each occurrence: # 5 is kilograms, 9.5 is the heavy fee", correct: false, feedback: "Comments document the copies but leave three copies — the next fee change edits one and ships two stale values." },
        { text: "Define HEAVY_THRESHOLD_KG = 5 and HEAVY_FEE = 9.5 once at module top, and use the names at every use site", correct: true, feedback: "One home per number: meaning moves into names, every use site shares one source, and the next change is a one-line edit." },
        { text: "Replace 9.5 with 9.50 so the money reads correctly", correct: false, feedback: "Cosmetic — the literal still says nothing about what it means or where its siblings are." },
        { text: "Move the numbers into the function that runs first", correct: false, feedback: "Relocating literals does not name them; the use sites stay magic and the copies stay separate." },
      ],
      explanation: "Magic numbers are cured by named constants — UPPER_SNAKE_CASE, module top, one home per number — not by comments, formatting, or relocation.",
    },
    {
      id: "d-as-11",
      prompt: "Your line reads `amount = round(amount * 0.07, 2)` and the 0.07 is a bank fee set by a 2023 regulation. Where does the explanation belong, by d-04's three altitudes?",
      options: [
        { text: "The meaning goes into a named constant (BANK_FEE = 0.07); if the regulation's story matters to readers, one short why-comment beside the constant", correct: true, feedback: "Correct: names carry what, comments carry why. The constant fixes the magic number; the comment preserves the one fact code cannot express — where the number came from." },
        { text: "The whole story goes into the function's docstring", correct: false, feedback: "The docstring states the function's contract (d-01); the history of one constant is not the contract." },
        { text: "The story goes into the variable name: amount_times_bank_fee_2023_regulation", correct: false, feedback: "Names say what a value is, not why it was chosen — and this one turns wrong the day the regulation changes." },
        { text: "Nowhere — code should explain itself", correct: false, feedback: "Code can say what it does; it cannot say why 0.07 and not 0.06. That context lives only outside the program — comments are its one seat." },
      ],
      explanation: "Three altitudes: names say what, docstrings state the contract, comments say why. The fee needs its meaning in a constant and, where the history matters, a one-line why.",
    },
    {
      id: "d-as-12",
      prompt: "You inherit a working 60-line function that loads data, computes three metrics using two undocumented thresholds, prints a report, and returns a CSV string — all names are single letters. It feeds a monthly summary and must keep behaving identically. Which plan follows this module?",
      options: [
        { text: "Rewrite it from scratch in clean style by Friday, then swap it in — fresh code is safer than old code", correct: false, feedback: "The riskiest possible move: a rewrite has no proof of equivalence, and the monthly summary inherits every silent difference." },
        { text: "Write a behavior-lock test against the current outputs first; then split one responsibility at a time, running the test after each move; hoist the thresholds as named constants; rename everything; end with the test green and a golden-run diff of the output", correct: true, feedback: "Exactly the module in one plan: d-02's loop, d-01's honest signatures, d-03's constants and boundaries, d-04's ritual — with proof at every step." },
        { text: "Add comments above each section explaining what it does, and leave the code untouched", correct: false, feedback: "Comments narrating the what are noise (d-04), and they leave every behavior risk — flags, mixed outputs, magic numbers — exactly where it is." },
        { text: "Leave it alone: it works and ships, and refactoring working code is a luxury", correct: false, feedback: "This is the module's whole argument: inherited-and-painful is the normal condition of real code, and the test-first refactor is how professionals change it without breaking it." },
      ],
      explanation: "This is the module's project in miniature: lock behavior first, then restructure in small proven moves — signatures, splits, constants, names — with the test green after every one.",
    },
  ],
  project: {
    title: "Refactor the Report Generator",
    brief:
      "You inherit a working-but-painful script: one god-function that loads a small embedded sales dataset, computes three metrics (per-product revenue with a bulk discount, the total, the best seller), prints a text report, and formats a CSV — all tangled, every name a single letter, three magic numbers, and a format flag. The behavior is CORRECT and a monthly summary depends on it. Your job is to restructure it without changing what it does: split by responsibility, design honest signatures, name everything, hoist the constants, add docstrings — and prove the behavior never changed with a behavior-lock test you write FIRST and run before and after the refactor. This is the exact situation every working programmer meets in their first month on a real codebase.",
    requirements: [
      "Behavior identical before and after — proven by the behavior-lock test, written first, run green on the untouched original, and run again after every change",
      "No function longer than roughly 15 lines or doing more than one job: every function passes the 'and test' from d-02",
      "Every name says what it means: no d, f, x, t, a or m; constants in UPPER_SNAKE_CASE at the top",
      "The magic numbers (the bulk-order threshold, the discount rate, the free-shipping threshold, and the format flags) become named constants with one home each",
      "Every public function carries a docstring: one line of promise, plus preconditions where they exist",
      "The final script runs standalone with python3 report.py and produces the same output as the original — save the original run to a file first and diff against it for the full proof",
    ],
    steps: [
      "Read and understand before touching anything: run the script, run the test, and read the god-function top to bottom until you can say what each block of lines does in one sentence.",
      "Write the golden run: python3 report.py > before.txt — the original's exact output, frozen. This file is the final arbiter of 'behavior never changed'.",
      "Confirm the behavior lock passes on the untouched original, then extend it as you go: every time a responsibility becomes a function, add asserts for that function directly (the starter's TODO shows the pattern).",
      "List the responsibilities you see (load/hold the data, apply the pricing rules, find the best seller, format the text report, format the CSV, print) — this list is your extraction order.",
      "Split one at a time, running the test after each move: extract the metrics first (they return values, easy to assert), then the text formatter, then the CSV formatter — run() shrinks each time until it is a thin chooser.",
      "Rename everything and hoist the constants: BULK_ORDER_THRESHOLD, BULK_DISCOUNT_RATE, FREE_SHIPPING_THRESHOLD at the top; every parameter and local gets a name that says what it means.",
      "Final full run: python3 report.py > after.txt, then compare before.txt and after.txt — identical output plus a green test is the completed proof.",
      "Self-review against d-04's ritual: names, numbers, docstrings, one job per function, boundaries and layout — two minutes, severity order, then hand it back.",
    ],
    starter: `# report.py -- inherited from a colleague who left the team.
# it works. the numbers feed a monthly summary. do not break it.

D = [
    ["mug", 4.50, 62],        # name, unit price, units sold
    ["hat", 9.00, 24],
    ["jacket", 59.90, 24],
    ["pen", 2.75, 130],
    ["notebook", 3.25, 88],
]

def run(d, f):
    a = []
    t = 0.0
    m = ("", 0.0)
    for x in d:
        v = x[1] * x[2]
        if v > 1000:
            v = v * 0.95
        v = round(v, 2)
        a.append(v)
        t = t + v
        if v > m[1]:
            m = (x[0], v)
    t = round(t, 2)
    if f == 1:
        print("== SALES ==")
        for i in range(len(d)):
            print(d[i][0] + ": " + str(a[i]))
        print("total: " + str(t))
        print("top: " + m[0] + " (" + str(m[1]) + ")")
        if t > 1000:
            print("shipping: free (over 1000)")
    else:
        s = "product,revenue"
        for i in range(len(d)):
            s = s + "\\n" + d[i][0] + "," + str(a[i])
        s = s + "\\nTOTAL," + str(t)
        return s

# --- behavior lock: written FIRST, run before and after every change ----

def test_report():
    csv_out = run(D, 2)
    assert isinstance(csv_out, str), "csv mode must return a string"
    lines = csv_out.splitlines()
    assert lines[0] == "product,revenue"
    assert lines[1] == "mug,279.0"
    assert lines[2] == "hat,216.0"
    assert lines[3] == "jacket,1365.72"
    assert lines[-1] == "TOTAL,2504.22"
    # TODO: as you extract functions, assert on them directly, e.g.
    #   assert product_revenues(D) == [279.0, 216.0, 1365.72, 357.5, 286.0]
    print("behavior lock passed")

test_report()

# --- main: the output the monthly summary depends on ---------------------
run(D, 1)
print()
print(run(D, 2))`,
    concepts: [
      "single responsibility",
      "behavior lock",
      "honest signatures",
      "named constants",
      "naming",
      "docstrings",
    ],
    extension:
      "Make the metrics pure and testable in isolation: per-product revenue, total, and best seller as three functions that take the rows and return values — no printing, no flags — each with its own asserts in the lock. Then add a second report format (a fixed-width text table) that reuses the same pipeline, still protected by the same test-first discipline: lock the new format's expected output before you write it.",
  },
};
