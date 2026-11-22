/**
 * Programming Fundamentals End-of-Subject Assessment — the final exam
 * promised by the registry (45 minutes, 28 questions, pass mark 80%).
 *
 * Scope: every lesson of the course, weighted by the registry's module
 * balance — Part A (memory and execution, 4 lessons) ~5 questions,
 * Part B (data structures and Big-O, 8 lessons) ~8 questions,
 * Part C (algorithms and recursion, 9 lessons) ~10 questions,
 * Part D (abstraction and design, 4 lessons) ~5 questions — rising
 * from recall through application to transfer (scenarios, forensics,
 * and team judgment).
 *
 * Question ids: px-1 … px-28.
 */
import type { FinalExam } from "@/lib/finalcourse/types";

export const FINAL_EXAM: FinalExam = {
  title: "Programming Fundamentals Assessment",
  minutes: 45,
  passMark: 80,
  questions: [
    // ----- Part A: how programs work (px-1 … px-5) -----
    {
      id: "px-1",
      prompt: "`data = [1, 2]`, `twin = data`, `twin.append(3)` — what does `data` print, and why?",
      options: [
        { text: "[1, 2] — assignment copied the list", correct: false, feedback: "Assignment never copies: twin now points at the SAME object." },
        { text: "[1, 2, 3] — one shared list object was mutated through its second name", correct: true, feedback: "Names bind to objects (a-01): two tags, one chalkboard, one change visible through both." },
        { text: "An error — aliasing is not allowed", correct: false, feedback: "Aliasing is legal, common, and silent — which is exactly why it bites." },
        { text: "[1, 2] — append works on a copy", correct: false, feedback: "append works on the object it is called ON — and that object is the one data points at too." },
      ],
      explanation: "Assignment binds, never copies. Mutation through any name changes the one object every name sees.",
    },
    {
      id: "px-2",
      prompt: "A function does `rows.sort()` on its list argument. What must the caller know, and what is the honest fix if the caller needs the original order preserved?",
      options: [
        { text: "The caller's list comes back reordered (mutation through the parameter); the fix is a copy at the call — sorted(rows) or passing list(rows)", correct: true, feedback: "a-02's mutability gate: in-place methods write on the caller's object. sorted() is the build-and-return twin." },
        { text: "Nothing — sort() only affects the function's local copy", correct: false, feedback: "There is no local copy: the parameter points at the caller's object." },
        { text: "The caller must restart the kernel afterward", correct: false, feedback: "Kernel restarts belong to another course — this is a binding, not a session, fact." },
        { text: "The fix is to return rows.sort()", correct: false, feedback: "sort() returns None — that would hand the caller nothing AND lose their original order." },
      ],
      explanation: "Calls share objects; mutating methods write on the shared thing. Preserve originals with sorted() or a copy at the boundary — and announce mutation in names.",
    },
    {
      id: "px-3",
      prompt: "While `normalize(values, 18)` runs inside `summarize(raw)`, where does the name `readings` (summarize's parameter) live?",
      options: [
        { text: "In every frame — names are global to the stack", correct: false, feedback: "Names live in exactly one frame; sharing happens through objects, not names." },
        { text: "In summarize's frame, which sits paused beneath normalize's running frame — alive, intact, invisible to normalize", correct: true, feedback: "a-03's picture: paused frames hold their locals frozen until they resume; privacy is the design." },
        { text: "In normalize's frame, because arguments flow inward", correct: false, feedback: "The parameter VALUES (values) live in normalize's frame; readings belongs to summarize's." },
        { text: "In the module's global frame", correct: false, feedback: "The module frame holds only its own names; parameters never migrate there." },
      ],
      explanation: "Frames are private workspaces; a paused frame keeps its locals. The call stack is push-on-call, pop-on-return.",
    },
    {
      id: "px-4",
      prompt: "Your prediction said [1, 2]; the machine printed [1, 1, 2]. The reconciliation discipline says to…",
      options: [
        { text: "Change the code to match the prediction", correct: false, feedback: "Inverted: the prediction was the experiment's subject, not the standard." },
        { text: "Trace the program with the state table and name the misjudged move — rebind, mutate, or call/return", correct: true, feedback: "a-04's discipline: every line is one of three moves; the difference between prediction and output pins exactly which one you misjudged." },
        { text: "Re-run until the output changes", correct: false, feedback: "The machine executes what was written; re-runs print the same truth." },
        { text: "Delete the prediction and move on", correct: false, feedback: "The wrong prediction is the lesson's raw material — reconciling it is where the model gets fixed." },
      ],
      explanation: "Predict, run, reconcile: converting surprises into named misconceptions is how the three moves become reflex.",
    },
    {
      id: "px-5",
      prompt: "`x = 42; y = x; x = 43` — y prints 42 because…",
      options: [
        { text: "Numbers copy on assignment", correct: false, feedback: "No copy occurred; none was needed." },
        { text: "`x = 43` rebinds x to a new object — numbers cannot be mutated — leaving y bound to the original 42", correct: true, feedback: "The contrast that teaches (a-01): rebinding moves one tag; mutation changes one shared object. Lists get both moves; numbers only the first." },
        { text: "y was evaluated before x", correct: false, feedback: "Evaluation order is irrelevant; binding mechanics are everything." },
        { text: "43 is rejected as a duplicate", correct: false, feedback: "Nothing is rejected; 43 is a perfectly good new object." },
      ],
      explanation: "Rebinding versus mutation — the two moves beginners conflate, separated cleanly by the immutable-number case.",
    },
    // ----- Part B: data structures and Big-O (px-6 … px-13) -----
    {
      id: "px-6",
      prompt: "Why is `temps[3]` instant while `temps.insert(1, 20)` shifts the whole tail?",
      options: [
        { text: "Indexing is used more, so Python optimizes it", correct: false, feedback: "Popularity is not the mechanism — memory layout is." },
        { text: "A list is one contiguous row of slots: an index computes a direct address, while an insertion must open a hole by moving everything after it", correct: true, feedback: "b-01's geometry: address arithmetic (O(1)) versus memory shuffle (O(n))." },
        { text: "insert() sorts the list first", correct: false, feedback: "It sorts nothing; it makes room for one item." },
        { text: "Indexing uses the CPU cache and inserting does not", correct: false, feedback: "Cache behavior is incidental; the guarantee is layout arithmetic." },
      ],
      explanation: "Contiguous layout: index → offset; insertion → the tail physically moves. The whole array story follows from this picture.",
    },
    {
      id: "px-7",
      prompt: "A Python list at capacity receives one more append(). What happens?",
      options: [
        { text: "The append fails until the list is resized manually", correct: false, feedback: "Lists grow themselves — that is what 'dynamic' means (b-02)." },
        { text: "A larger row is allocated with spare slots, the elements are copied over, and the append proceeds — occasional O(n) buys amortized-cheap appends", correct: true, feedback: "Over-allocate and copy: the receipt is the getsizeof growth table from b-02." },
        { text: "The extra element is stored in a hidden side list", correct: false, feedback: "No side lists — one contiguous row, replaced by a bigger one when full." },
        { text: "The list converts to a linked structure", correct: false, feedback: "Python's list stays an array; linking is a different structure entirely." },
      ],
      explanation: "Dynamic lists over-allocate: rare paid copies make append O(1) amortized — the design b-02 measured.",
    },
    {
      id: "px-8",
      prompt: "Which structure does a printer queue need, and which end discipline does it enforce?",
      options: [
        { text: "A stack — LIFO: the last document submitted prints first", correct: false, feedback: "That would be a very unfair printer." },
        { text: "A queue — FIFO: enqueue at the back, dequeue from the front; the structure IS the fairness rule", correct: true, feedback: "b-04: first-come-first-served is queue discipline, built on deque's two cheap ends." },
        { text: "A hash table — documents are looked up by name", correct: false, feedback: "Lookup is not ordering; the queue question is about turn-taking." },
        { text: "An array — indexed access to any document", correct: false, feedback: "Random access serves no fairness rule at all." },
      ],
      explanation: "Queue = FIFO discipline: arrival order is the service order. Stacks undo, queues wait — two order disciplines, two structures.",
    },
    {
      id: "px-9",
      prompt: "The trick behind a hash table's O(1) average lookup is…",
      options: [
        { text: "Keys are kept sorted for binary search", correct: false, feedback: "Sorted keys give O(log n), not O(1) — a different (slower) guarantee." },
        { text: "The key is hashed to a bucket index, and only the short bucket needs checking — the jump skips the whole table", correct: true, feedback: "b-05: hash → index → one near-empty bucket → a handful of entries. Average O(1)." },
        { text: "The table is always small enough to fit in cache", correct: false, feedback: "The guarantee holds at any size; the mechanism is arithmetic, not hardware." },
        { text: "All lookups run in parallel", correct: false, feedback: "No parallelism — one hash computation and one short walk." },
      ],
      explanation: "Hash → bucket → short scan. The average is O(1) because load-factor management keeps buckets near-empty.",
    },
    {
      id: "px-10",
      prompt: "A hash table's load factor is…",
      options: [
        { text: "entries ÷ buckets — the average bucket length, and the number that decides when resizing is worth paying", correct: true, feedback: "b-06: 12 entries in 8 buckets = 1.5. Past a threshold (~0.75), double the buckets and rehash every entry." },
        { text: "buckets ÷ entries", correct: false, feedback: "Inverted — the ratio counts entries per bucket." },
        { text: "The number of collisions this second", correct: false, feedback: "Collisions are events; the load factor is a standing ratio." },
        { text: "The hash function's speed", correct: false, feedback: "Speed of one hash is a constant; the load factor is about crowding." },
      ],
      explanation: "Load factor = entries ÷ buckets: the crowding measure. Keep it low and bucket walks stay short — that is the whole maintenance story.",
    },
    {
      id: "px-11",
      prompt: "Why must every entry be rehashed when a hash table resizes from 8 to 16 buckets?",
      options: [
        { text: "To sort the entries within buckets", correct: false, feedback: "Buckets are never sorted; arrival order rules." },
        { text: "The bucket index is hash(key) % size — a new size gives every key a new address, so each entry must be placed again (the rare O(n) pass that keeps lookups O(1) forever)", correct: true, feedback: "b-06's modulo arithmetic: change the denominator, change every address. Rehash once, jump forever." },
        { text: "To remove duplicates created by collisions", correct: false, feedback: "Collisions never duplicate keys — put() overwrites." },
        { text: "To defragment memory", correct: false, feedback: "The buckets are a plain list; fragmentation is not the issue." },
      ],
      explanation: "The recipe depends on the size: new size, new mapping, one full re-placement — the price schedule behind O(1) averages.",
    },
    {
      id: "px-12",
      prompt: "Counted at n = 100: an algorithm does 7 steps; at n = 1,000,000: 20 steps. Which class, and how do you know?",
      options: [
        { text: "O(n) — work proportional to input", correct: false, feedback: "Proportional work would count ~1,000,000 at a million, not 20." },
        { text: "O(log n) — the work tracks the number of doublings: a thousandfold more input bought ten more steps", correct: true, feedback: "The logarithm's fingerprint (b-08): each doubling costs one step. Binary search's signature." },
        { text: "O(1) — constant", correct: false, feedback: "Close, but the count GREW (7 → 20); constant means flat." },
        { text: "O(n log n) — the sorting class", correct: false, feedback: "That class sits far above these counts at a million items." },
      ],
      explanation: "Doublings, not size: 2^10 ≈ 1,000 and 2^20 ≈ 1,000,000 — seven steps per thousand covers both data points exactly.",
    },
    {
      id: "px-13",
      prompt: "The nested double pass (every i with every j after it) does how many comparisons, and in which class?",
      options: [
        { text: "About n²/2 — O(n²): the all-pairs cost, counted at 4,950 for n = 100", correct: true, feedback: "n(n-1)/2, the arithmetic series b-07 counted: ×10 items → ×100 work. The class that collapses on big data." },
        { text: "2n — O(n)", correct: false, feedback: "Two SEQUENTIAL passes would be 2n; nested passes multiply." },
        { text: "n + n — same thing", correct: false, feedback: "Addition is for sequential work; nesting multiplies." },
        { text: "log n — O(log n)", correct: false, feedback: "Halving strategies earn log; pairing earns squaring." },
      ],
      explanation: "Nested passes multiply: ~n²/2 comparisons. At a million items that is half a trillion — why all-pairs designs are the classic scaling mistake.",
    },
    // ----- Part C: algorithms and recursion (px-14 … px-23) -----
    {
      id: "px-14",
      prompt: "When is linear search the RIGHT choice over binary search?",
      options: [
        { text: "When the data is sorted and searched constantly", correct: false, feedback: "That is exactly binary search's ticket being pre-paid — take the ride." },
        { text: "Unsorted data searched rarely, small lists, or complex match conditions — where the sort's ticket price exceeds the savings", correct: true, feedback: "c-01's frequency arithmetic: preparation costs O(n log n); a couple of scans cost 2n. The arithmetic decides, not fashion." },
        { text: "Never — O(n) is always worse", correct: false, feedback: "Class tables hide ticket prices; binary search's precondition is not free." },
        { text: "Only when the list has exactly one element", correct: false, feedback: "True but comically narrow — the honest answer is about frequency and preparation cost." },
      ],
      explanation: "Sort once, search many pays at high frequency. Rare searches on unsorted data: the ticket never pays for itself — write the loop.",
    },
    {
      id: "px-15",
      prompt: "Binary search on sorted 1,000,000 items needs at most about how many steps?",
      options: [
        { text: "1,000,000", correct: false, feedback: "That is linear's worst case." },
        { text: "500,000 — half", correct: false, feedback: "Halving happens EVERY step, not once." },
        { text: "20 — each step halves the candidates, and 2^20 ≈ 1,048,576", correct: true, feedback: "The doublings arithmetic (c-02's table): a million collapses in twenty halvings." },
        { text: "1,000 — one per thousand", correct: false, feedback: "No such rule; steps count doublings of the SIZE." },
      ],
      explanation: "20 steps: log₂(1,000,000) ≈ 20. The verified 100-item run took 7 — the same arithmetic one row down the table.",
    },
    {
      id: "px-16",
      prompt: "A binary search reports -1 for an item that IS present (the last element). The likeliest bug?",
      options: [
        { text: "The loop condition `lo < hi` skips the fences-meeting case — fix to `lo <= hi` and run the four-corner test", correct: true, feedback: "c-02's demon one: the last item is exactly where the fences meet and the < version quits early." },
        { text: "Integer division rounds mid the wrong way", correct: false, feedback: "Rounding down is safe with both fence moves past mid." },
        { text: "The sentinel should be None, not -1", correct: false, feedback: "The sentinel convention is fine — the bug is a found item reported missing." },
        { text: "The list needs to be reversed", correct: false, feedback: "Direction is irrelevant to the fence mechanics." },
      ],
      explanation: "The < vs <= demon: silent wrong answers at the corners. The four-corner test (first, last, middle, absences) is the ceremony that catches it.",
    },
    {
      id: "px-17",
      prompt: "Which statement about the two simple sorts is TRUE?",
      options: [
        { text: "Both adapt to nearly-sorted data equally", correct: false, feedback: "Their characters diverge exactly here: one takes hints, one never does." },
        { text: "Insertion sort is adaptive (near-linear on nearly-sorted input); selection sort always pays the full n(n-1)/2 scan but moves the fewest items (≤ n-1 swaps)", correct: true, feedback: "c-03's honest comparison: 19 versus 190 comparisons on sorted 20 items, counted live — and selection's minimal writes are its own honest niche." },
        { text: "Selection sort is adaptive; insertion is not", correct: false, feedback: "Exactly backwards — and the counted demo proved it." },
        { text: "Neither can sort in place", correct: false, feedback: "Both sort in place; memory is not where they differ." },
      ],
      explanation: "Same class, different characters: insertion takes hints (adaptivity), selection moves little (fewest writes). Input shape chooses between them.",
    },
    {
      id: "px-18",
      prompt: "Merge sort's cost is n log n because…",
      options: [
        { text: "The merge halves the list before comparing", correct: false, feedback: "The merge is linear — the win is in how many levels of merging happen." },
        { text: "The recursion tree has log n levels (each split halves the problem) and each level touches all n items once — n work × log n levels", correct: true, feedback: "c-04's tree arithmetic: depth log n, width n per level. 356 counted comparisons at n = 100 versus 4,950." },
        { text: "It skips already-sorted runs", correct: false, feedback: "That is Timsort's adaptivity; plain merge sort skips nothing." },
        { text: "It runs the halves in parallel", correct: false, feedback: "The class holds on one core — hardware never changes a class." },
      ],
      explanation: "A tree instead of a square: log n levels of linear merging. The same work, arranged so nothing repeats.",
    },
    {
      id: "px-19",
      prompt: "Quicksort on ALREADY-SORTED input with a last-element pivot does what, and why?",
      options: [
        { text: "It finishes instantly — sorted input is its best case", correct: false, feedback: "Sorted input is its WORST case; nearly-sorted input is insertion sort's best." },
        { text: "It degrades to O(n²): every pivot is its stretch's maximum, every split is edge-of-range, and the recursion becomes a ladder (190 vs 57 counted at n = 20)", correct: true, feedback: "c-05's gamble, demonstrated: the worst pivot choice meets the most common real input. Managed by random or median-of-three pivots." },
        { text: "It detects the sortedness and switches algorithms", correct: false, feedback: "Nothing is detected; the arithmetic simply goes bad." },
        { text: "It raises an error on sorted input", correct: false, feedback: "No error — just quietly quadratic. The dangerous kind of failure: slow, not loud." },
      ],
      explanation: "Edge pivots on sorted data: one-sided splits all the way down — the quadratic wall rebuilt from an unlucky pivot policy.",
    },
    {
      id: "px-20",
      prompt: "In production code, your default sort is…",
      options: [
        { text: "Your hand-rolled merge sort — you understand it", correct: false, feedback: "Understanding is for learning; shipping competes with two decades of Timsort engineering." },
        { text: "sorted() / .sort() — Timsort: guaranteed n log n, stable, adaptive, maintained", correct: true, feedback: "c-05's professional hierarchy: the built-in wins on contract and maintenance. Hand-roll to learn or when an exercise demands it." },
        { text: "Quicksort — it is famously fastest", correct: false, feedback: "'Famously fastest' is an average with a quadratic asterisk — and the built-in beats it on guarantees anyway." },
        { text: "Whatever is shortest to type", correct: false, feedback: "sorted() IS short to type — but the reason is the contract, not the character count." },
      ],
      explanation: "Guarantee, stability, adaptivity, maintenance: sorted() is the working answer, and knowing that IS the professional skill.",
    },
    {
      id: "px-21",
      prompt: "Students sorted by year descending then score descending: `key=lambda s: (-s[1], -s[2])`. Why does one key do two criteria?",
      options: [
        { text: "Tuples compare element by element: year decides, score breaks its ties — and the minus signs flip both to descending", correct: true, feedback: "c-06's pattern two: lexicographic tuple comparison plus numeric negation — a priority list of criteria in one key." },
        { text: "The lambda merges both fields into one number", correct: false, feedback: "Nothing merges — the tuple keeps them separate, which is why ties can be broken at all." },
        { text: "sorted() special-cases two-element tuples", correct: false, feedback: "No special case; tuples are simply comparable values." },
        { text: "The minus signs are required by lambda syntax", correct: false, feedback: "The signs are direction engineering — pure sort logic." },
      ],
      explanation: "Tuple comparison is priority-ordered: first element primary, second breaks ties. Negation flips numeric direction. Two criteria, one key.",
    },
    {
      id: "px-22",
      prompt: "Every terminating recursion must have…",
      options: [
        { text: "A base case answered directly, and a recursive step on strictly smaller input — with the base case actually reachable", correct: true, feedback: "c-07's three-question checklist: exists, every call shrinks, reachable. All three or the fall never ends." },
        { text: "Exactly one recursive call", correct: false, feedback: "Merge sort makes two per level; the count is not the contract." },
        { text: "A try/except for RecursionError", correct: false, feedback: "That is a net after the fall — treating the symptom of a broken contract." },
        { text: "A global counter of call depth", correct: false, feedback: "The stack tracks depth implicitly; the contract is what makes depth finite." },
      ],
      explanation: "Two parts plus reachability: base case, shrinking step, and a path to the floor. RecursionError is the diagnosis of a broken one of the three.",
    },
    {
      id: "px-23",
      prompt: "By SHAPE, which problem wants recursion rather than a plain loop?",
      options: [
        { text: "Summing a million log lines", correct: false, feedback: "A straight chain a million long — the loop's home; recursion would hit the ~1,000-frame ceiling (c-09)." },
        { text: "Walking a JSON structure of unknown depth — objects containing lists containing objects", correct: true, feedback: "Self-similar data, depth in the data: the recursive walker's shape mirrors it exactly (c-08). Loops cannot be written for unknown depth." },
        { text: "Checking one flag per item in a flat list", correct: false, feedback: "Flat and linear — one loop, one flag." },
        { text: "Formatting today's date", correct: false, feedback: "No repetition at all, let alone self-similar repetition." },
      ],
      explanation: "Shape decides: trees and unknown depth want recursion; straight chains want loops. The explicit stack converts either way when you need it.",
    },
    // ----- Part D: abstraction and design (px-24 … px-28) -----
    {
      id: "px-24",
      prompt: "A good function signature earns a caller's trust at a glance by…",
      options: [
        { text: "Accepting as many types as possible and returning whatever fits", correct: false, feedback: "The opposite of trust: the caller cannot predict anything." },
        { text: "Honest parameter names, a consistent return type (or documented None), and no boolean flags that fork the function's meaning", correct: true, feedback: "d-01's contract: the signature says what goes in, what comes out, and what it means — checkable without reading the body." },
        { text: "Using single letters so the line stays short", correct: false, feedback: "Short lines, unread contracts — the opposite of a glanceable promise." },
        { text: "Printing its result instead of returning it", correct: false, feedback: "Printed output cannot be composed; returned values build pipelines." },
      ],
      explanation: "The signature is the contract: names that mean, returns that are predictable, no hidden forks. Trust at a glance is the whole standard.",
    },
    {
      id: "px-25",
      prompt: "The 'and test' for spotting a function that does too much says…",
      options: [
        { text: "If you need the word AND to describe what it does, it is doing two jobs — split them", correct: true, feedback: "d-02's heuristic: 'loads AND formats AND prints' is three functions wearing one name; each deserves its own." },
        { text: "If it uses the AND operator, it is too clever", correct: false, feedback: "A logical and in a condition is perfectly fine — the test is about JOB description, not operators." },
        { text: "If it has two parameters, it needs two functions", correct: false, feedback: "Parameter count is not job count; honest functions take what they honestly need." },
        { text: "If it is longer than five lines", correct: false, feedback: "Length is a smell, not a rule — the test is responsibility, and a 40-line function can be one honest job." },
      ],
      explanation: "Describe the function aloud: one 'and' in the description is one job too many. Split along the 'and'.",
    },
    {
      id: "px-26",
      prompt: "Cohesion and coupling, in one sentence each:",
      options: [
        { text: "Cohesion: things that change together live together. Coupling: modules hand each other data through honest interfaces, not through each other's insides", correct: true, feedback: "d-03's pair: high cohesion (a module is one story), low coupling (a change here does not ripple there). The two dials of design." },
        { text: "Cohesion: functions should be sticky. Coupling: classes should be close friends", correct: false, feedback: "The metaphors without the meaning — friendship between modules is exactly the disease, not the cure." },
        { text: "Cohesion: everything in one file. Coupling: importing only the standard library", correct: false, feedback: "File organization is packaging, not cohesion; and coupling is about interdependence, not import origin." },
        { text: "Both are style preferences with no practical effect", correct: false, feedback: "They are the dials that decide whether a change costs one edit or a hundred — the most practical words in this course." },
      ],
      explanation: "Cohesion groups by shared fate; coupling measures the blast radius of change. Design is turning both dials deliberately.",
    },
    {
      id: "px-27",
      prompt: "The behavior-lock test in the Refactor the Report Generator project is written FIRST and run twice — before and after the refactor. What does that discipline guarantee?",
      options: [
        { text: "That the new code is faster than the old code", correct: false, feedback: "Speed is not what the lock measures — behavior is." },
        { text: "That the refactor changed structure without changing behavior: same outputs before and after, proven by a test that cannot be quietly edited to fit the new code", correct: true, feedback: "d-02's discipline: the lock is written against the ORIGINAL, so the refactor must earn identical behavior — and the unedited test cannot lie to you." },
        { text: "That the code has no bugs at all", correct: false, feedback: "It guarantees behavior is PRESERVED, not that the original was correct — a faithful port of a bug is still locked." },
        { text: "That Python will use the test for optimization", correct: false, feedback: "Nothing so exotic — the test is for you, the human changing the code." },
      ],
      explanation: "Test-first locking: the oracle is fixed before the surgery, so 'same behavior' is evidence rather than belief.",
    },
    {
      id: "px-28",
      prompt: "The course closes with a readable-code checklist. Which item belongs on it?",
      options: [
        { text: "Names that say what they mean — no data2, no x — and comments that explain WHY, not narrate WHAT", correct: true, feedback: "d-04's checklist: names carry the design, comments carry the reasons. The reader the code must serve is future-you." },
        { text: "Every function in a separate file", correct: false, feedback: "File-per-function is packaging dogma, not readability — and it destroys cohesion (d-03)." },
        { text: "As few functions as possible", correct: false, feedback: "The opposite: many small honest functions, each one job (d-02)." },
        { text: "One-letter names inside loops only, full words everywhere else", correct: false, feedback: "A style rule with exceptions is fine — but the checklist item that earns its place is names that say what they mean, everywhere it matters." },
      ],
      explanation: "Readable code: honest names, comments for reasons, small single-job functions, cohesive grouping. Written for the reader who arrives six months late — you.",
    },
  ],
};
