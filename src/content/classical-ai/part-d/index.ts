/**
 * PART D — Knowledge Representation & Reasoning (registry subject J4).
 *
 * Three lessons: truth tables and equivalence; quantifiers and
 * unification (in code); knowledge graphs and ontologies.
 */
import type { ClassicalPart, ClassicalLesson } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

const LESSON_D_02: ClassicalLesson = {
  slug: "d-02",
  title: "Truth Tables and Equivalence",
  minutes: 30,
  summary:
    "Systematic evaluation: equivalence laws, tautologies and contradictions, including the de Morgan and implication identities.",
  kind: "coding",
  objectives: [
    "Build truth tables systematically, column by subexpression",
    "Classify formulas as tautologies, contradictions or contingencies",
    "Verify the de Morgan and implication identities by complete evaluation",
    "Say what satisfiability means — and why it is computationally hard in general",
  ],
  why: "Truth tables are logic's calculator: a mechanical, complete procedure for settling any question about a propositional formula — equivalence, validity, satisfiability — by checking every possible world at once. For small formulas the table IS the argument; for large ones it is the exponential adversary that motivates everything else in the subject: equivalence laws for rewriting, resolution for refuting, and the whole apparatus of Parts E and F. Learning to read a table fluently — and to distrust an intuition that a four-row check could have corrected — is the discipline this lesson installs.",
  blocks: [
    {
      kind: "text",
      text: "A truth table is brute force made honest: one row per possible assignment to the variables, one column per subexpression, filled in mechanically. Two formulas are **equivalent** when their columns match on every row; a formula is a **tautology** when its column is all T; a **contradiction** when all F. Nothing smarter is required — only care with the order of evaluation.",
    },
    {
      kind: "definition",
      term: "Logical equivalence",
      informal: "Two formulas that are true in exactly the same worlds — interchangeable everywhere without changing meaning.",
      formal: "\\alpha \\equiv \\beta \\iff \\alpha \\models \\beta \\text{ and } \\beta \\models \\alpha",
      why: "Equivalence licenses substitution: rewriting any subformula by its equivalent leaves the whole formula's meaning untouched — the basis of every simplification and every conversion to normal form.",
    },
    { kind: "heading", text: "Two identities worth owning" },
    {
      kind: "truthTable",
      title: "Material implication, rewritten",
      columns: ["P", "Q", "P \\rightarrow Q", "\\neg P", "\\neg P \\vee Q"],
      rows: [
        [true, true, true, false, true],
        [true, false, { v: false, highlight: true }, false, { v: false, highlight: true }],
        [false, true, true, true, true],
        [false, false, true, true, true],
      ],
      verdict: "equivalent",
      verdictNote:
        "P → Q and ¬P ∨ Q agree on all four rows — including the two that surprise beginners: implication is VACUOUSLY true whenever P is false.",
      caption:
        "The highlighted row is the one intuition gets wrong: P true, Q false — the only row where implication fails. Every other combination holds.",
    },
    {
      kind: "truthTable",
      title: "de Morgan: negation crosses the connective",
      columns: ["P", "Q", "\\neg(P \\wedge Q)", "\\neg P", "\\neg P \\vee \\neg Q"],
      rows: [
        [true, true, false, false, false],
        [true, false, true, false, true],
        [false, true, true, true, true],
        [false, false, true, true, true],
      ],
      verdict: "equivalent",
      verdictNote: "¬(P ∧ Q) ≡ ¬P ∨ ¬Q — negation flips AND to OR. Its dual, ¬(P ∨ Q) ≡ ¬P ∧ ¬Q, is the same table with ∧ and ∨ swapped.",
      caption:
        "De Morgan is the workhorse of normal-form conversion: push negations inward until they sit on variables, flipping connectives as they pass.",
    },
    {
      kind: "propositions",
      title: "The equivalence laws",
      entries: [
        { formula: "P \\rightarrow Q \\equiv \\neg P \\vee Q", name: "implication", reading: "the rewrite that removes → in favor of ¬ and ∨ — the first step of every CNF conversion.", tone: "law" },
        { formula: "\\neg(P \\wedge Q) \\equiv \\neg P \\vee \\neg Q", name: "de Morgan", reading: "negation inverts the connective it crosses; dually for ∨.", tone: "law" },
        { formula: "P \\rightarrow Q \\equiv \\neg Q \\rightarrow \\neg P", name: "contraposition", reading: "the contrapositive is the safest rewrite for proving implications.", tone: "law" },
        { formula: "(P \\rightarrow Q) \\wedge (P \\wedge \\neg Q) \\equiv \\text{F}", name: "contradiction with the evidence", reading: "an implication plus its violated consequent is unsatisfiable — the shape behind modus tollens and every refutation.", tone: "law" },
        { formula: "P \\rightarrow Q \\equiv Q \\rightarrow P", name: "the converse error", reading: "FALSE in general — the swap changes meaning; row P=F, Q=T is the counterexample.", tone: "fallacy" },
      ],
      caption: "Five identities, four true and one seductive. The fifth — confusing a conditional with its converse — is the most common reasoning error in informal argument.",
    },
    { kind: "heading", text: "Reading the verdict" },
    {
      kind: "math",
      title: "The three classifications",
      displays: [
        { expr: "\\models \\alpha \\quad \\text{(all rows T: tautology / valid)}" },
        { expr: "\\models \\neg \\alpha \\quad \\text{(all rows F: contradiction / unsatisfiable)}" },
        { expr: "\\text{some T, some F: contingent — the ordinary case}" },
      ],
      caption:
        "Satisfiability — at least one T — is the computational pivot: deciding it for arbitrary propositional formulas is NP-complete, which is why a 2^n table is not a loophole but a warning.",
    },
    {
      kind: "example",
      title: "Settling the converse dispute in four rows",
      problem: "A colleague insists: 'If the sensor fires, the valve opened' licenses 'the valve opened, therefore the sensor fired.' Settle it with a table.",
      steps: [
        { text: "Formalize both directions.", detail: "F → V (the claim) and V → F (the colleague's converse)." },
        { text: "List the four worlds: (F,V) = (T,T), (T,F), (F,T), (F,F).", detail: "Sensors and valves are independent in the table — that is the point of exhaustive evaluation." },
        { text: "Evaluate F → V: fails only in (T,F) — sensor fired, valve stuck.", detail: "True in (F,T): a quiet sensor with an open valve (manual override, say) violates nothing." },
        { text: "Evaluate V → F: fails in (F,T) — exactly the world the original claim allows.", detail: "The two conditionals disagree in (F,T); neither entails the other." },
      ],
      result: "The converse is not equivalent: the world (sensor quiet, valve open) satisfies the claim and falsifies the colleague's reading. Four rows, dispute closed.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "d-02-e1",
      exerciseKind: "predict-output",
      prompt:
        "A tiny evaluator walks all assignments of P, Q and counts rows where (P ∧ Q) → ¬P is true. How many of the 4 rows are T? Type the count.",
      expectedOutput: "3",
      solution: "3",
      explanation:
        "Rows: (T,T): P∧Q = T, ¬P = F → F. (T,F): antecedent F → T. (F,T): antecedent F → T. (F,F): antecedent F → T. Three of four — the formula is contingent, and its one failing row is the classic 'evidence contradicts the claim' world.",
      concepts: ["truth tables", "implication"],
    },
    {
      kind: "exercise",
      id: "d-02-e2",
      exerciseKind: "trace",
      prompt:
        "Prove or refute by complete table: (P → Q) → R ≡ P → (Q → R). If not equivalent, name the witnessing row.",
      solution:
        "Eight rows (three variables). The critical divergence: (P, Q, R) = (T, F, F). Left: P→Q is F, so (P→Q)→R is T (vacuously — false antecedent). Right: Q→R is T (vacuously), P→(T) is T. Both T here, keep scanning... the actual witness is (F, T, F): Left: P→Q = T, T→R = F. Right: Q→R = F, P→(F) = T (vacuous). Left F, Right T — NOT equivalent, witnessed by P false, Q true, R false. The asymmetry: the left formula's antecedent is about P and Q, the right's consequent is about Q and R; vacuous truth fires on different sides.",
      explanation:
        "The exercise trains the eye: when tables disagree, name the ROW — the counterexample world — not just the verdict. That habit is exactly what resolution refutations automate.",
      concepts: ["truth tables", "equivalence", "counterexample"],
    },
    {
      kind: "exercise",
      id: "d-02-e3",
      exerciseKind: "concept-check",
      prompt:
        "SAT solvers decide satisfiability for a living. Why doesn't the truth table make them trivial to build?",
      options: [
        { text: "It does — 2^n rows is fine because n is always small", correct: false, feedback: "n is routinely in the hundreds of thousands; 2^n rows exceeds the atom count of the universe before n reaches 400." },
        { text: "The table is exponential in the number of variables, so it only settles toy formulas; real solvers search the space of assignments cleverly, exploiting structure the table ignores", correct: true, feedback: "Correct — and the same tension powers the whole subject: complete-and-exponential (tables, resolution) versus incomplete-and-fast (local search over assignments)." },
        { text: "Truth tables cannot handle negation", correct: false, feedback: "Negation is a column like any other." },
        { text: "SAT is undecidable", correct: false, feedback: "Propositional SAT is decidable — NP-complete, which is hard but decisively decidable. Undecidability waits for first-order logic's entailment." },
      ],
      solution: "2^n rows is the wall; SAT solvers exist because the space has exploitable structure — unit clauses, propagation, learned conflicts.",
      explanation: "Every complete procedure for propositional logic pays exponentially in the worst case (unless P = NP): tables pay it row-wise, resolution clause-wise. Engineering lives in the average case.",
      concepts: ["satisfiability", "NP-completeness", "exponential blowup"],
    },
  ],
  terms: [
    {
      term: "tautology",
      definition: "A formula true under every assignment — valid by form alone, like P ∨ ¬P. Its column is all T.",
    },
    {
      term: "contingency",
      definition: "A formula true in some worlds and false in others — the ordinary case; meaning depends on the facts.",
    },
    {
      term: "satisfiability",
      definition: "The property of having at least one satisfying assignment; deciding it for propositional formulas is NP-complete, the parent problem of a thousand others.",
    },
    {
      term: "vacuous truth",
      definition: "An implication with a false antecedent is true — the row convention that makes P → Q equivalent to ¬P ∨ Q and powers the contrapositive.",
    },
  ],
  mistakes: [
    {
      mistake: "Reading P → Q as 'P causes Q' or as the converse Q → P.",
      why: "Material implication is a truth-function, not a causal or biconditional claim; the (F, T) row is true, and the converse is a different formula.",
      fix: "When in doubt, write the four rows. Two minutes of table settles what an hour of intuition argues about.",
    },
    {
      mistake: "Negating a conjunction by negating its parts: ¬(P ∧ Q) becomes ¬P ∧ ¬Q.",
      why: "de Morgan flips the connective too; the 'broken mirror' version fails whenever exactly one conjunct is true.",
      fix: "Negation crossing ∧ becomes ∨, and vice versa. Say the law aloud while rewriting: 'not both' is 'either not or not'.",
    },
  ],
  takeaways: [
    "Truth tables are complete and mechanical: equivalence, validity and satisfiability all fall to exhaustive evaluation — at exponential cost.",
    "P → Q ≡ ¬P ∨ Q and the de Morgan laws are the rewriting engine behind normal forms and every later algorithm in this subject.",
    "Verdicts come in three kinds: tautology, contradiction, contingency — and only the third depends on the world.",
    "Name the counterexample row when formulas disagree; the habit is the human version of what resolution does automatically.",
    "SAT's NP-completeness is why the table cannot scale — and why the subject's smarter procedures exist at all.",
  ],
  quiz: [
    {
      id: "d-02-q1",
      prompt: "The single row where P → Q is false:",
      options: [
        { text: "P true, Q false", correct: true, feedback: "Correct — the only failing world for an implication: the promise made and broken." },
        { text: "P false, Q true", correct: false, feedback: "That row is vacuously TRUE — the antecedent never fired." },
        { text: "P false, Q false", correct: false, feedback: "Also vacuously true." },
        { text: "P true, Q true", correct: false, feedback: "The happy path — true, of course." },
      ],
      explanation: "One failing row out of four: implication is the weakest connective that still forbids that row — which is exactly what ¬P ∨ Q encodes.",
    },
    {
      id: "d-02-q2",
      prompt: "¬(P ∨ Q) is equivalent to:",
      options: [
        { text: "¬P ∨ ¬Q", correct: false, feedback: "That is the mirror-error: fails whenever exactly one of P, Q is true." },
        { text: "¬P ∧ ¬Q", correct: true, feedback: "Correct — de Morgan's dual: 'not either' is 'neither'. Check the table: both are false unless P and Q are both false." },
        { text: "P ∧ Q", correct: false, feedback: "The negation of a disjunction is not the conjunction — that would make P ∨ Q ≡ ¬(P ∧ Q), a different (and false) claim." },
        { text: "¬P → ¬Q", correct: false, feedback: "Expanding: ¬¬P ∨ ¬Q = P ∨ ¬Q — true in rows where ¬(P∨Q) is false. Not equivalent." },
      ],
      explanation: "De Morgan comes in duals; internalize both and negation-pushing becomes reflexive.",
    },
  ],
};

const LESSON_D_06: ClassicalLesson = {
  slug: "d-06",
  title: "Quantifiers and Unification",
  minutes: 35,
  summary:
    "For all and there exists, with the scope discipline that keeps translations honest — then unification, pattern matching with variables.",
  kind: "coding",
  objectives: [
    "Translate quantified statements between English and first-order logic without scope errors",
    "Apply the quantifier negation equivalences",
    "Compute most general unifiers by hand, including the occurs-check failure",
    "Implement a unifier and verify it on worked pairs",
  ],
  why: "First-order logic buys objects, relations and quantifiers at the price of two new ways to be wrong: scope errors in translation (the 'every student who studies passes' trap that flips a universal into an existence) and unification failures in deduction. Unification — finding the most general substitution that makes two atoms identical — is the single computation underneath resolution, logic programming and type inference; it is first-order logic's inner loop. Getting fluent at both, by hand and in code, is what makes the resolution prover of the next lesson possible rather than magical.",
  blocks: [
    { kind: "heading", text: "Quantifiers, and the discipline of scope" },
    {
      kind: "definition",
      term: "Quantifiers",
      informal:
        "∀ x — 'for every x'; ∃ x — 'there exists an x'. They bind a variable over a FORMULA, and the formula's extent is the scope.",
      formal: "\\forall x\\ \\phi \\quad \\exists x\\ \\phi \\quad \\text{where } x \\text{ is bound in } \\phi",
      why: "Almost every translation error is a scope error: what the quantifier governs, and where the negation sits.",
    },
    {
      kind: "predicateLogic",
      title: "The translation trap, both readings",
      entries: [
        {
          formula: "\\forall x \\ (Student(x) \\rightarrow Studies(x))",
          name: "every student studies",
          reading: "For each thing: IF it is a student THEN it studies. The implication is INSIDE the universal.",
          tone: "law",
        },
        {
          formula: "\\forall x \\ (Student(x) \\wedge Studies(x))",
          name: "everything is a studying student",
          reading: "Same quantifier, connective swapped: this asserts everything in the universe is a student who studies — the classic mistranslation of 'every'.",
          tone: "fallacy",
        },
        {
          formula: "Student(x) \\wedge Studies(x)",
          name: "free variable",
          reading: "No quantifier at all: x is FREE, and the formula's truth depends on what x names — a statement about a specific but unnamed thing.",
        },
      ],
      caption: "'Every' translates as ∀ with an implication; 'some' as ∃ with a conjunction. Mixing the pairs — ∀ with ∧, ∃ with → — is the four-way error that scope discipline prevents.",
    },
    {
      kind: "math",
      title: "Quantifier negation",
      displays: [
        { expr: "\\neg \\forall x\\ \\phi \\equiv \\exists x\\ \\neg \\phi", label: "not all = some don't" },
        { expr: "\\neg \\exists x\\ \\phi \\equiv \\forall x\\ \\neg \\phi", label: "none = all don't" },
      ],
      caption:
        "Negation flips the quantifier as it crosses — de Morgan's law for ∀ and ∃. These two lines are half of every normal-form conversion in first-order logic.",
    },
    { kind: "heading", text: "Unification: matching with variables" },
    {
      kind: "text",
      text: "Deduction needs to match formulas against formulas: does 'everything mortal dies' apply to 'Socrates dies'? **Unification** is the computation that answers such matches: given two expressions, find the most general substitution σ of terms for variables making them syntactically identical. 'Most general' matters — a more specific unifier (say, binding x to a constant when a variable would do) throws away generality that later resolutions could have used.",
    },
    {
      kind: "definition",
      term: "Most general unifier",
      informal:
        "The least-committal substitution making two atoms identical — bind only what must be bound, and only to what it must be bound to.",
      formal: "\\sigma: \\text{Unify}(a, b) = \\sigma \\Rightarrow a\\sigma = b\\sigma, \\text{ and } \\sigma \\text{ factors through every other unifier}",
      why: "Resolution's completeness depends on MGUs; ad-hoc matchers that over-commit silently lose proofs.",
    },
    {
      kind: "predicateLogic",
      title: "Unification, worked",
      entries: [
        {
          formula: "P(x, y) \\doteq P(a, z)",
          name: "two variables, two directions",
          reading: "The canonical first example: bind x to the constant a, and y to the variable z.",
        },
      ],
      unification: [
        {
          lhs: "P(x, y)",
          rhs: "P(a, z)",
          result: "{x/a, y/z}",
          steps: [
            "match P = P: same predicate, same arity — proceed",
            "x vs a: x is a variable, a a constant — bind {x/a}",
            "y vs z: both variables, neither bound — bind {y/z}",
          ],
        },
        {
          lhs: "Q(f(x), b)",
          rhs: "Q(y, b)",
          result: "{y/f(x)}",
          steps: [
            "f(x) vs y: y is an unbound variable — bind {y/f(x)}",
            "b vs b: identical constants — nothing to do",
          ],
        },
        {
          lhs: "P(x)",
          rhs: "P(f(x))",
          result: "no unifier — occurs check fails",
          steps: [
            "x vs f(x): x is a variable, but x OCCURS inside f(x)",
            "binding {x/f(x)} would build an infinite term — x = f(x) = f(f(x)) = ⋯",
            "the occurs check rejects it: no finite substitution works",
          ],
        },
      ],
      caption:
        "The third pair is the one naive implementations get wrong: without the occurs check, unification 'succeeds' by building an infinite term, and the prover either loops or lies.",
    },
    {
      kind: "pythonImpl",
      title: "A unifier over term tuples",
      intent:
        "Terms as nested tuples — ('P', 'x', 'y') — with lowercase strings as variables; the unifier returns the MGU dict or None, and the occurs check is explicit.",
      code: `def unify(a, b, s={}):
    """Term tuples like ('P', 'x', ('f','y')). Returns MGU dict or None."""
    if a == b:
        return dict(s)
    if isinstance(a, str) and a.islower():          # variable
        return bind(a, b, s)
    if isinstance(b, str) and b.islower():
        return bind(b, a, s)
    if isinstance(a, tuple) and isinstance(b, tuple) and a[0] == b[0] and len(a) == len(b):
        for x, y in zip(a[1:], b[1:]):
            s2 = unify(x, y, s)
            if s2 is None:
                return None
            s = s2
        return dict(s)
    return None

def bind(var, term, s):
    if var in s:
        return unify(s[var], term, s)
    if occurs(var, term, s):
        return None                                # occurs check
    out = dict(s); out[var] = term
    return out

def occurs(var, term, s):
    if term == var:
        return True
    if isinstance(term, tuple):
        return any(occurs(var, t, s) for t in term[1:])
    if isinstance(term, str) and term in s:
        return occurs(var, s[term], s)
    return False

print(unify(("P", "x", "y"), ("P", "a", "z")))
print(unify(("Q", ("f", "x"), "b"), ("Q", "y", "b")))
print(unify(("P", "x"), ("P", ("f", "x"))))`,
      output: `{'x': 'a', 'y': 'z'}
{'y': ('f', 'x')}
None`,
      walkthrough: [
        "Variables are lowercase strings, constants and function names uppercase — the Prolog convention, compact and readable.",
        "bind() is where substitution composition hides: if the variable is already bound, unify the BINDING with the new term — that is what makes chains like x→y, y→a collapse correctly.",
        "The occurs check is one function and one call; skipping it is the classic bug, and the third print shows the None it should return.",
        "None — not an exception, not a partial dict — is the honest 'no unifier'; the resolution prover treats it as 'this pair cannot resolve'.",
      ],
      project: "This unifier drops into the Part D project's resolution prover unchanged — it is the engine's only nontrivial part.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "d-06-e1",
      exerciseKind: "predict-output",
      prompt:
        "Extend the program with one more pair: unify(('R', 'x', 'x'), ('R', 'a', 'b')). What does it print?",
      expectedOutput: "None",
      solution: "None",
      explanation:
        "The first argument binds x to a; the second then requires x (now a) to unify with b — constant against constant, no substitution possible. Unification is sequential: earlier bindings constrain later positions, and equal-variables-in-one-atom encode an equality demand.",
      concepts: ["unification", "MGU"],
    },
    {
      kind: "exercise",
      id: "d-06-e2",
      exerciseKind: "trace",
      prompt:
        "Translate, with correct scope: 'Not every bird flies' and 'No bird that flies is a penguin that swims.' Then negate the second and push the negation inward as far as it goes.",
      solution:
        "(1) ¬∀x (Bird(x) → Flies(x)) ≡ ∃x (Bird(x) ∧ ¬Flies(x)) — 'some bird doesn't fly'. (2) ∀x ((Flies(x) ∧ Bird(x)) → ¬(Penguin(x) ∧ Swims(x))) — careful with the reading: no flying bird is a swimming penguin. Negating: ¬∀x(...) ≡ ∃x((Flies(x) ∧ Bird(x)) ∧ (Penguin(x) ∧ Swims(x))) — 'some flying bird is a swimming penguin'. The negation crossed the ∀ (flipping it to ∃), turned the implication into a conjunction (¬(A→B) ≡ A ∧ ¬B), and crossed the inner ¬(P∧S) into ¬P ∨ ¬S before the outer ¬... the final form depends on how deep you push; both one-step and fully-pushed forms are correct answers to different questions — state which you are giving.",
      explanation:
        "Quantifier negation plus the implication law are the whole toolkit: every prenex-form conversion (next lesson's Skolemization pipeline) is these two moves, applied repeatedly and in the right order.",
      concepts: ["quantifier scope", "quantifier negation"],
    },
    {
      kind: "exercise",
      id: "d-06-e3",
      exerciseKind: "concept-check",
      prompt: "Why does resolution NEED most general unifiers, not just any unifier?",
      options: [
        { text: "Speed: MGUs are cheaper to compute", correct: false, feedback: "MGU computation and specific unification cost the same order — the reason is semantic, not performance." },
        { text: "Completeness: over-committed substitutions can block derivations that a general one would find — the empty clause may be reachable only through the general route", correct: true, feedback: "Correct: bind x to a when a variable would do, and every later resolution through that clause is restricted to a-specific facts. Resolution with MGUs is refutation-complete; with arbitrary unifiers it is not." },
        { text: "Soundness: non-general unifiers derive false conclusions", correct: false, feedback: "Any genuine unifier keeps resolution SOUND — the risk is missed proofs (incompleteness), not wrong ones." },
        { text: "It is a convention with no technical consequence", correct: false, feedback: "It is the difference between Prolog working and Prolog silently losing theorems." },
      ],
      solution: "Generality preserves proof paths; over-commitment prunes them. MGU keeps every option the syntax allows.",
      explanation: "Lifted resolution's completeness theorem is stated over MGUs — the same reason type inference keeps metavariables as long as possible.",
      concepts: ["MGU", "refutation completeness"],
    },
  ],
  terms: [
    {
      term: "scope",
      definition: "The formula a quantifier governs — the extent of its binding. Mis-set scope is the root of translation errors.",
    },
    {
      term: "substitution (σ)",
      definition: "A finite map from variables to terms, applied to expressions simultaneously; unifiers are substitutions that make two expressions identical.",
    },
    {
      term: "occurs check",
      definition: "The refusal to bind a variable to a term containing it — preventing infinite terms like x = f(x). The most-skipped, most-regretted line in naive unifiers.",
    },
    {
      term: "lifted inference",
      definition: "Inference with variables — propositional rules applied 'for all instantiations at once' via unification; how resolution generalizes to first-order logic.",
    },
  ],
  mistakes: [
    {
      mistake: "Translating 'every A is B' as ∀x (A(x) ∧ B(x)).",
      why: "The conjunction asserts everything is an A; the implication is the shape that says: IF an A, THEN a B.",
      fix: "'Every' pairs with →; 'some' pairs with ∧. Chant the pairs until they are reflexive.",
    },
    {
      mistake: "Skipping the occurs check for speed.",
      why: "The unifier 'succeeds' on x vs f(x) by building an infinite term; the prover then loops or diverges on inputs the textbook says are unifiable-free.",
      fix: "Keep the check. If a benchmark genuinely needs it off (rare, controlled data), document the invariant that makes it safe.",
    },
  ],
  takeaways: [
    "'Every' is ∀ with an implication; 'some' is ∃ with a conjunction — the four-way pairing that keeps translations honest.",
    "Negation flips quantifiers as it crosses them: ¬∀ ≡ ∃¬, ¬∃ ≡ ∀¬ — de Morgan for the first order.",
    "Unification finds the most general substitution making two atoms identical; generality is what preserves completeness.",
    "The occurs check is one function standing between you and infinite terms.",
    "This lesson's unifier is the entire nontrivial core of the resolution prover — the next lesson just adds clause bookkeeping around it.",
  ],
  quiz: [
    {
      id: "d-06-q1",
      prompt: "∃x (Student(x) → Studies(x)) is best read as:",
      options: [
        { text: "Some student studies", correct: false, feedback: "That would be ∃x (Student(x) ∧ Studies(x)) — the conjunction. With → the formula is nearly vacuous." },
        { text: "There is something which, if a student, studies — a claim trivially true whenever anything is a non-student", correct: true, feedback: "Correct — the ∃-with-→ combination is the classic vacuity: any non-student in the universe satisfies it. Existentials want conjunctions." },
        { text: "Every student studies", correct: false, feedback: "That is the ∀ reading." },
        { text: "No student studies", correct: false, feedback: "That is ¬∃x(Student(x) ∧ Studies(x))." },
      ],
      explanation: "Quantifier–connective pairing is not stylistic: ∃ with → is almost always a translation bug, and this row of the table is why.",
    },
    {
      id: "d-06-q2",
      prompt: "Unify P(x, f(y)) with P(g(z), x). The MGU is:",
      options: [
        { text: "{x/g(z), y/z}... binding x twice", correct: false, feedback: "x appears in both positions — the second occurrence constrains the first: after {x/g(z)}, the second x is g(z), which must unify with f(y) — and g(z) vs f(y) are different function symbols. No unifier at all, in fact: the answer is None." },
        { text: "No unifier: the first binding x↦g(z) forces the second argument to unify g(z) with f(y) — different function heads", correct: true, feedback: "Correct — and well traced. The two occurrences of x create an equality demand that the distinct function symbols cannot meet." },
        { text: "{x/f(y), x/g(z)} — a two-binding substitution", correct: false, feedback: "One variable, one binding: substitutions are functions, not multisets." },
        { text: "{y/g(z)}", correct: false, feedback: "That leaves both x positions unresolved against each other." },
      ],
      explanation: "Repeated variables are the unifier's equality constraints — the detail that separates tracing from guessing.",
    },
  ],
};

const LESSON_D_08: ClassicalLesson = {
  slug: "d-08",
  title: "Knowledge Graphs and Ontologies",
  minutes: 30,
  summary:
    "Logic as engineering: triples, schemas, inheritance and queries — what graph databases enforce and what they quietly don't.",
  kind: "concept",
  objectives: [
    "Represent knowledge as subject-predicate-object triples",
    "Read an ontology: classes, domain/range constraints, subsumption",
    "Distinguish what a schema enforces from what it merely documents",
    "Say where knowledge graphs and logic each win",
  ],
  why: "The knowledge graph is where the ideas of this subject meet the systems the industry actually runs: search engines' entity panels, enterprise data fabrics and recommendation pipelines are all triple stores wearing product names. The engineering trade is deliberate and honest: graphs give up logic's deduction for scale and inspectability — a billion triples join in milliseconds, but 'everything the graph implies' is not a query a graph database can answer. Knowing exactly which side of that line your question sits on is the difference between a knowledge engineer and a triple plumber.",
  blocks: [
    {
      kind: "text",
      text: "Strip first-order logic to its atoms and you get **triples**: (subject, predicate, object) — Ada teaches Programming, Programming covers Recursion, Ada advises Bilal. A knowledge graph is a set of such triples, nothing more; its power comes from what you build on top: a schema that constrains, and queries that join.",
    },
    {
      kind: "knowledgeGraph",
      title: "An academic domain as a knowledge graph",
      graph: {
        nodes: [
          { id: "ada", label: "Ada", sub: "Professor", x: 18, y: 22 },
          { id: "grace", label: "Grace", sub: "Professor", x: 62, y: 12 },
          { id: "prog", label: "Programming", sub: "Course", x: 44, y: 38 },
          { id: "nlp", label: "Symbolic NLP", sub: "Course", x: 82, y: 36 },
          { id: "dv", label: "DataVerse", sub: "University", x: 12, y: 62 },
          { id: "bilal", label: "Bilal", sub: "PhDStudent", x: 40, y: 68 },
          { id: "chen", label: "Chen", sub: "MScStudent", x: 72, y: 72 },
          { id: "planner", label: "RoutePlanner", sub: "Paper", x: 22, y: 88 },
        ],
        edges: [
          { from: "ada", to: "prog", label: "teaches" },
          { from: "grace", to: "nlp", label: "teaches" },
          { from: "ada", to: "dv", label: "affiliatedWith" },
          { from: "grace", to: "dv", label: "affiliatedWith" },
          { from: "ada", to: "bilal", label: "advises" },
          { from: "bilal", to: "planner", label: "authorOf" },
          { from: "ada", to: "planner", label: "authorOf" },
          { from: "chen", to: "nlp", label: "enrolledIn" },
          { from: "bilal", to: "prog", label: "teachingAssistantFor" },
          { from: "prog", to: "nlp", label: "prerequisiteOf" },
        ],
        caption:
          "Eight entities, ten typed relations: the whole department, machine-readable. Node subtitles are the entity types the schema defines.",
      },
      queries: [
        "Which professors teach a course that is a prerequisite of Symbolic NLP?",
        "Who co-authored a paper with their own advisor?",
        "Which PhD students TA for a course their advisor teaches?",
        "List every course reachable from Programming through prerequisiteOf chains (transitivity!).",
      ],
      schemaNote:
        "The schema states: teaches has domain Professor and range Course; advises has domain Professor and range PhDStudent; PhDStudent ⊑ Person and Professor ⊑ Person. A triple storing teaches(ada, bilal) would violate the range constraint — IF the store enforces ranges, which bare triple stores do not.",
    },
    { kind: "heading", text: "The schema: what it enforces, what it documents" },
    {
      kind: "text",
      text: "An **ontology** is the knowledge graph's type system: classes for entities (Professor, Course), domain and range constraints for relations (teaches: Professor → Course), and subsumption — PhDStudent ⊑ Person, so every PhD-student fact is also a person fact. Here is the honest ledger: a bare triple store enforces NOTHING (any triple is storable); schema-aware stores reject domain/range violations on write; and subsumption-backed queries — 'all persons affiliated with DataVerse' — require the engine to REASON over ⊑ chains, which is deduction, not lookup. The moment your query needs inference (transitivity, inheritance, implied facts), you have left the graph database and rejoined this subject's logic.",
    },
    {
      kind: "propositions",
      title: "The schema, said in logic",
      entries: [
        { formula: "\\forall x \\ (Professor(x) \\rightarrow Person(x))", name: "subsumption", reading: "⊑ is implication over classes: every professor IS a person, and every query about persons must include them.", tone: "law" },
        { formula: "\\forall x, y\\ (teaches(x, y) \\rightarrow Professor(x) \\wedge Course(y))", name: "domain and range", reading: "The constraint as a logical claim — enforced schemas make it true by rejection; unenforced schemas merely print it.", tone: "law" },
        { formula: "\\forall x, y\\ (ancestorOf(x, y) \\leftrightarrow parentOf(x, y) \\vee \\exists z (parentOf(x, z) \\wedge ancestorOf(z, y)))", name: "transitive closure, defined", reading: "Ancestor-hood is a RECURSIVE rule, not a stored relation: computing it is inference, every time.", tone: "law" },
      ],
      caption:
        "Everything a knowledge graph 'knows beyond its triples' is exactly the formulas its schema could not store — the boundary between data and deduction, drawn precisely.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "The silent gap",
      text: "Product literature blurs the line between storing knowledge and reasoning over it. The test is mechanical: if answering your query requires WALKING more triples than you wrote — transitivity, inheritance chains, rule application — the graph store alone cannot answer it; something (a rule engine, an OWL reasoner, or code you wrote) is doing logic on top. That something is where correctness lives or dies, and it is invisible in the architecture diagram.",
    },
    {
      kind: "table",
      title: "Where each formalism wins",
      headers: ["", "Logic (FOL + resolution)", "Knowledge graph (triples + schema)"],
      rows: [
        ["Core operation", "deduction: entailment, refutation", "lookup and join: pattern matching"],
        ["Scale", "thousands of clauses, then it strains", "billions of triples, routinely"],
        ["Answers questions that are…", "implied by what is written", "literally written"],
        ["Failure mode", "intractability", "confident silence: no match ≠ no fact"],
        ["Your subject's home", "Parts D & E: provers, planners", "this lesson: engineered knowledge"],
      ],
      caption: "The two are complements, not competitors: graphs store what is known; logic derives what follows. Production systems chain them.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "d-08-e1",
      exerciseKind: "predict-output",
      prompt:
        "A tiny triple query in Python: given the lesson's graph as (subject, predicate, object) triples, count how many distinct subjects are objects of an advises triple AND subjects of an authorOf triple — i.e., advisees who write papers. Run the program and type its output.",
      expectedOutput: "1",
      solution: "1",
      explanation:
        "Only Bilal is both advised (by Ada) and an author (of RoutePlanner). One join, no inference — a question the graph store answers alone. Add 'and whose co-author is the advisor' and you have a two-hop join, still no logic; add 'descendants of a course through prerequisite chains' and you need transitivity — inference territory.",
      concepts: ["triple store", "joins"],
    },
    {
      kind: "exercise",
      id: "d-08-e2",
      exerciseKind: "trace",
      prompt:
        "Your product manager asks: 'Show every person in the DataVerse graph.' Write the query two ways — as a bare-triple lookup, and as a schema-aware query over the class hierarchy — and explain why the answers differ.",
      solution:
        "Bare triples: there is no `type: Person` triple for anyone — the graph stores Professor and PhDStudent types. The naive query returns NOTHING. Schema-aware: Person is a superclass of Professor, PhDStudent, MScStudent (⊑ chains), so the query expands: every entity typed as any subclass of Person — Ada, Grace, Bilal, Chen. The answers differ because the second query performs inference: class membership implied by subsumption, not stored anywhere. One line of ⊑ in the schema is worth a thousand stored type-triples — IF something walks the hierarchy at query time.",
      explanation:
        "This is the silent gap in one exercise: 'show all persons' is either an inference problem (schema) or a data-hygiene problem (denormalize types into the graph). Knowing which one your system chose is the engineering.",
      concepts: ["subsumption", "inference vs lookup"],
    },
    {
      kind: "exercise",
      id: "d-08-e3",
      exerciseKind: "concept-check",
      prompt:
        "The team decides to enforce teaches' range constraint (Course) on writes. A month later, a report shows teaches(Ada, Bilal) in production anyway. Most likely explanation?",
      options: [
        { text: "The ontology is wrong — range should be Person", correct: false, feedback: "Arguably a modeling question, but the DATA violated the declared constraint; the model was not the thing that failed." },
        { text: "Enforcement was per-write in one ingestion path; another path (a bulk load, a legacy script, a manual insert) bypassed it — unenforced paths are the standard leak", correct: true, feedback: "Correct — schema enforcement is only as wide as its narrowest write path. The honest fix is validating at the boundary AND sweeping periodically for violations." },
        { text: "Subsumption made it legal: PhDStudent ⊑ Person ⊑ ... Course?", correct: false, feedback: "No hierarchy makes a student a course — ⊑ chains are acyclic and typed." },
        { text: "Triples cannot be deleted, so old data survived", correct: false, feedback: "Triple stores update fine; immutability is not the issue." },
      ],
      solution: "Constraints live at write paths; every unguarded path is a hole. Validate at the boundary and audit the stock, not just the flow.",
      explanation: "Schema enforcement is an architectural promise, not a law of storage — the audit query ('find triples violating declared ranges') is a knowledge-graph's unit test.",
      concepts: ["schema enforcement", "data hygiene"],
    },
  ],
  terms: [
    {
      term: "triple",
      definition: "The atom of a knowledge graph: (subject, predicate, object) — one fact, joinable with every other fact sharing an endpoint.",
    },
    {
      term: "ontology",
      definition: "The graph's type system: classes, domain/range constraints on relations, and subsumption (⊑) links between classes.",
    },
    {
      term: "subsumption",
      definition: "Class inclusion — PhDStudent ⊑ Person — the hierarchy that makes 'all persons' a query about implied, not stored, membership.",
    },
    {
      term: "confident silence",
      definition: "A graph database's no-match answer: absence of a triple is not evidence of absence of the fact — unless the schema and ingestion promise it is.",
    },
  ],
  mistakes: [
    {
      mistake: "Treating no-match as no-fact.",
      why: "Triple stores answer what is WRITTEN; the world contains what is TRUE. A missing prerequisiteOf triple means the data is incomplete, not that the courses are unrelated.",
      fix: "Pair every 'negative' answer with its provenance: is absence meaningful (closed world, validated writes) or accidental (open world, partial ingestion)?",
    },
    {
      mistake: "Storing what the schema implies.",
      why: "Denormalizing implied facts (every Person-type triple next to every Professor-type triple) makes queries fast and updates inconsistent — change the hierarchy and the stored copies go stale silently.",
      fix: "Denormalize deliberately, with a rebuild pipeline; or answer from the schema at query time and pay the inference. Both are defensible; neither is free.",
    },
  ],
  takeaways: [
    "Knowledge graphs are logic's atoms industrialized: triples join at scale, schemas constrain, ontologies organize.",
    "The enforcement ledger: bare stores constrain nothing; validated writes constrain paths; subsumption answers require inference.",
    "If answering needs more triples than you wrote — transitivity, inheritance — you are doing logic on top of the graph, and that layer owns correctness.",
    "Graphs and logic are complements: storage versus derivation, scale versus depth, confident silence versus honest entailment.",
    "The audit query — find schema violations in the stock — is the knowledge graph's unit test.",
  ],
  quiz: [
    {
      id: "d-08-q1",
      prompt: "'List all ancestors of Ada' against a graph storing only parentOf triples requires:",
      options: [
        { text: "A join — graph stores do this natively", correct: false, feedback: "One join gives parents; ancestors need the transitive CLOSURE — chains of arbitrary length." },
        { text: "Transitive closure: either recursive query evaluation or a rule — inference, not lookup", correct: true, feedback: "Correct — the ancestor relation is defined, not stored; every answer is computed through logic the store itself does not possess." },
        { text: "Nothing — ancestorOf triples must exist", correct: false, feedback: "Then the query is a lookup, but you have moved the inference to ingestion time — and inherited its staleness problem." },
        { text: "A stronger schema language", correct: false, feedback: "OWL can DEFINE transitivity — but something must still REASON over the definition." },
      ],
      explanation: "Transitivity is the everyday boundary: the moment answers require walking rules, not rows, you have crossed from data to deduction.",
    },
    {
      id: "d-08-q2",
      prompt: "What does PhDStudent ⊑ Person license that a bare triple store cannot do alone?",
      options: [
        { text: "Rejecting PhDStudent triples for non-persons", correct: false, feedback: "Range constraints do that job; ⊑ alone constrains nothing at write time." },
        { text: "Answering person-queries with PhD-student entities — class membership by implication", correct: true, feedback: "Correct — subsumption is inference: the PhD-student facts imply person facts without storing them." },
        { text: "Faster joins on the person class", correct: false, feedback: "Indexing does speed; ⊑ does meaning." },
        { text: "Converting triples to clauses for resolution", correct: false, feedback: "Possible pipeline, but not what ⊑ itself licenses — that conversion is an engineering choice, not the semantics." },
      ],
      explanation: "⊑ is one-directional implication between classes — the smallest possible ontology rule, and already beyond lookup.",
    },
  ],
};

/* ------------------------------------------------------------- batteries */

export const PART_D_EXERCISES: Exercise[] = [
  {
    id: "d-b1",
    tier: "beginner",
    title: "The verdict, by table",
    prompt:
      "Classify (P → Q) ∧ (Q → P) ↔ (P ↔ Q): tautology, contradiction or contingency? Answer by building the table (P, Q, both implications, the biconditional, the outer ↔). Then state the verdict in one sentence.",
    hint: "P ↔ Q is true exactly when P and Q agree; check whether the two sides ever disagree.",
    solution: `Rows (P,Q): (T,T) both sides T. (T,F): implications F and T, conjunction F; biconditional F; F↔F is T. (F,T): symmetric — T. (F,F): both sides T. All four rows T: TAUTOLOGY — 'implies both ways' IS the biconditional, which is exactly why ↔ is defined as the conjunction of the two implications.`,
    concepts: ["truth tables", "biconditional"],
  },
  {
    id: "d-i1",
    tier: "intermediate",
    title: "Convert to CNF by law, not by table",
    prompt:
      "Convert ¬(P → Q) ∨ (R ∧ Q) to conjunctive normal form using the equivalence laws step by step — name each law as you apply it. Finish with clauses as sets of literals.",
    hint: "implication law first, then de Morgan inward, then distribute ∨ over ∧.",
    solution: `¬(P→Q) ∨ (R∧Q)
  = ¬(¬P ∨ Q) ∨ (R ∧ Q)        [implication]
  = (P ∧ ¬Q) ∨ (R ∧ Q)          [de Morgan ×2]
  = ((P ∧ ¬Q) ∨ R) ∧ ((P ∧ ¬Q) ∨ Q)   [distribute ∨ over ∧]
  = (P ∨ R) ∧ (¬Q ∨ R) ∧ (P ∨ Q) ∧ (¬Q ∨ Q)   [distribute each]
  = (P ∨ R) ∧ (¬Q ∨ R) ∧ (P ∨ Q)       [tautology ¬Q ∨ Q removed]
Clauses: {P, R}, {¬Q, R}, {P, Q} — three clauses over three literals' worth of vocabulary, ready for resolution.`,
    concepts: ["CNF", "equivalence laws"],
  },
  {
    id: "d-i2",
    tier: "intermediate",
    title: "MGU or no MGU",
    prompt:
      "For each pair, give the MGU or the failing step: (a) knows(x, milan) with knows(maria, y); (b) p(f(a), g(x)) with p(y, y); (c) q(x, x) with q(a, f(a)). Type three lines, one per part, like `a: {...}`.",
    hint: "(b) asks whether f(a) can equal g(x) — different function symbols never unify. (c) has the repeated-variable trap.",
    solution: `a: {x/maria, y/milan} — crosswise bindings of two unbound variables.
b: no unifier — after {y/f(a)} (or {y/g(x)}), the other argument demands f(a) = g(x): distinct function heads.
c: no unifier — first argument binds x/a; the second then needs a = f(a): occurs-check failure on the constant side... precisely: unify x with a gives {x/a}; then x (now a) vs f(a) is constant vs compound — fails. The occurs check proper fires when the VARIABLE reappears inside; here it fails as head mismatch after the binding. Either way: None.`,
    concepts: ["unification", "MGU", "occurs check"],
  },
  {
    id: "d-a1",
    tier: "advanced",
    title: "A resolution refutation, end to end",
    prompt:
      "Prove by resolution refutation: {∀x (Dog(x) → Barks(x)), Dog(rena)} ⊨ Barks(rena). List every step: clausal form of the premise, the negated goal, each resolution with its unifier, and the empty clause. Then answer: which single unifier did all the work?",
    hint: "Two premise clauses, one negated-goal clause — the refutation is two resolutions long.",
    solution: `Clausal form: Dog(x) → Barks(x) becomes {¬Dog(x), Barks(x)}; Dog(rena) stays {Dog(rena)}. Negate the goal: {¬Barks(rena)}.
1. Resolve {¬Dog(x), Barks(x)} with {Dog(rena)} on Dog: unifier {x/rena} → {Barks(rena)}.
2. Resolve {Barks(rena)} with {¬Barks(rena)} on Barks: unifier {} (identical atoms) → □ (empty clause).
The workhorse is {x/rena}: one MGU instantiates the universal for the individual in question — universal instantiation hiding inside resolution, exactly as the lesson promised.`,
    concepts: ["resolution", "unification", "refutation"],
  },
];

export const PART_D_ASSESSMENT: QuizQuestion[] = [
  {
    id: "d-as-1",
    prompt: "P → Q is false in exactly one world. Which?",
    options: [
      { text: "P true, Q false", correct: true, feedback: "Correct — promise made, promise broken; the row ¬P ∨ Q also fails on, and the only one." },
      { text: "P false, Q true", correct: false, feedback: "Vacuously true." },
      { text: "P false, Q false", correct: false, feedback: "Vacuously true." },
      { text: "P true, Q true", correct: false, feedback: "True the ordinary way." },
    ],
    explanation: "One failing row is implication's entire personality — every equivalence involving → traces back to it.",
  },
  {
    id: "d-as-2",
    prompt: "¬∀x (Bird(x) → Flies(x)) is equivalent to:",
    options: [
      { text: "∀x (Bird(x) → ¬Flies(x)) — no bird flies", correct: false, feedback: "Too strong: the negation of 'all fly' is 'at least one doesn't', not 'none do'." },
      { text: "∃x (Bird(x) ∧ ¬Flies(x)) — some bird doesn't fly", correct: true, feedback: "Correct — negation crosses ∀ flipping it to ∃, and ¬(A→B) ≡ A∧¬B turns the implication into the conjunction." },
      { text: "∃x (Bird(x) → ¬Flies(x))", correct: false, feedback: "∃-with-→: nearly always vacuity, not the intended reading." },
      { text: "∀x ¬(Bird(x) ∧ Flies(x))", correct: false, feedback: "That says no bird flies at all — stronger than the original's negation." },
    ],
    explanation: "Two laws in one step: quantifier flip plus implication negation — the movement every normal-form conversion rehearses.",
  },
  {
    id: "d-as-3",
    prompt: "The resolution rule, applied to {¬P, Q} and {¬Q, R}, yields:",
    options: [
      { text: "{¬P, R}", correct: true, feedback: "Correct — resolve away the complementary pair Q/¬Q, keeping the remaining literals: the resolvent." },
      { text: "{P, ¬R}", correct: false, feedback: "That is the resolvent of the NEGATED clauses — signs flipped." },
      { text: "{¬P, Q, ¬Q, R}", correct: false, feedback: "Union, not resolution: resolution DELETES the complementary pair." },
      { text: "Nothing — the clauses share no literal", correct: false, feedback: "They share Q — complementary, which is exactly what resolution consumes." },
    ],
    explanation: "Resolve on one complementary pair, keep the rest: the one-rule calculus that powers the next lesson's prover.",
  },
  {
    id: "d-as-4",
    prompt: "Skolemization replaces ∃x P(x, y) under an enclosing ∀y with:",
    options: [
      { text: "A fresh constant c: P(c, y)", correct: false, feedback: "Constants replace existentials with NO enclosing universal — the witness here may depend on y." },
      { text: "A fresh function f: P(f(y), y)", correct: true, feedback: "Correct — the Skolem FUNCTION encodes the dependence: for each y there exists a witness, possibly different per y." },
      { text: "A fresh variable z: P(z, y)", correct: false, feedback: "Variables are what the quantifiers bound; Skolemization removes quantifiers by naming witnesses, not by renaming." },
      { text: "The universal ∀y itself", correct: false, feedback: "The universal stays; the existential is what gets a name." },
    ],
    explanation: "Constant vs function is the exam question: the witness's dependencies decide which, and getting it wrong changes satisfiability.",
  },
  {
    id: "d-as-5",
    prompt: "A knowledge graph query returns no matches for teaches(ada, bilal). The logically careful conclusion:",
    options: [
      { text: "Ada does not teach Bilal", correct: false, feedback: "Only in a closed, validated world; triple stores are open by default." },
      { text: "The graph does not contain that triple — absence of evidence, not evidence of absence", correct: true, feedback: "Correct — the confident-silence principle; conclusions require the schema plus ingestion guarantees, never the store alone." },
      { text: "The ontology rejected it", correct: false, feedback: "Rejection happens at write time and is invisible to a later query — unless the store surfaces audit logs." },
      { text: "Bilal is not a Course", correct: false, feedback: "A range violation would be one REASON for rejection — but the query itself establishes no such thing." },
    ],
    explanation: "Open-world silence is the graph's default semantics; closed-world conclusions are bought with validation pipelines.",
  },
  {
    id: "d-as-6",
    prompt: "Resolution with unification is refutation-complete for first-order logic. The practical caveat:",
    options: [
      { text: "It only works on Horn clauses", correct: false, feedback: "Horn restriction buys efficiency (Prolog); completeness holds for full clausal logic." },
      { text: "Completeness means the empty clause WILL be derived when entailed — but when NOT entailed, the procedure may run forever (semi-decidability)", correct: true, feedback: "Correct — completeness is a one-directional promise; non-theorems saturate or diverge, and telling which apart is undecidable in general." },
      { text: "It requires the occurs check to be disabled", correct: false, feedback: "The reverse: disabling it manufactures bogus unifications." },
      { text: "It only holds for propositional logic", correct: false, feedback: "Lifting with MGUs is exactly what extends completeness to first-order." },
    ],
    explanation: "Complete-if-true, silent-if-false: the prover's asymmetric contract, and the reason the project documents its non-theorems by saturation, not timeout.",
  },
];

export const PART_D_PROJECT: MiniProject = {
  title: "The Resolution Prover",
  brief:
    "Build a theorem prover for propositional and first-order logic: a parser for a formula language, conversion to clausal form (with Skolemization for the first-order case), and resolution with unification and a fair set-of-support strategy. Prove a battery of classic arguments, include at least two that fail, and document exactly which step blocks each failure. The prover is small — the discipline is making every intermediate form inspectable and every verdict honest.",
  requirements: [
    "A formula parser for a concrete syntax (propositional + first-order: predicates, terms, quantifiers, connectives)",
    "Conversion to clausal form with each stage inspectable: prenex, Skolemized, CNF, clauses",
    "A resolution engine over term tuples using the d-06 unifier (occurs check on), with set-of-support fairness",
    "A proof trace output: every resolution with its parents and unifier",
    "A battery: at least eight provable arguments and two documented non-theorems, each non-theorem reported by saturation (no new clauses), not by timeout alone",
  ],
  steps: [
    "Write the parser first (start propositional; extend to terms and quantifiers once formulas round-trip).",
    "Implement clausal conversion with a debug mode printing each stage — this is your main debugging instrument.",
    "Port the d-06 unifier verbatim; fuzz it on 20 hand-written pairs with known answers.",
    "Implement the resolution loop: resolve set-of-support clauses against all others; store resolvents; stop at □ or fixpoint.",
    "Build the battery: modus ponens, the syllogism chain, two FOL arguments with functions (the d-06 pairs become clauses), plus two non-theorems.",
    "Run the battery; save the traces; annotate the two failures with the saturation argument for why no derivation exists.",
    "Write the report: what the prover proved, what it refused to claim, and one paragraph on why fairness (every clause eventually used) is required for completeness.",
  ],
  starter: `# The resolution prover -- inspectable at every stage.
def parse(text): ...        # formula syntax: p, ~p, p & q, p | q, p => q,
                            # P(x, f(y)), forall x. phi, exists x. phi
def to_prenex(f): ...
def skolemize(f): ...
def to_cnf(f): ...
def clauses(cnf): ...       # list[list[Literal]]

def unify(a, b, s={}): ...  # the d-06 unifier, verbatim

def resolve(c1, c2): ...    # all resolvents with their unifiers

def prove(premises, goal): ...
    # negate the goal, clausify everything, set-of-support resolution
    # return ("proved", trace) | ("refuted-by-saturation", trace)

BATTERY = [...]
NON_THEOREMS = [...]
if __name__ == "__main__":
    for name, prem, goal in BATTERY + NON_THEOREMS:
        print(name, prove(prem, goal)[0])
`,
  concepts: ["clausal form", "Skolemization", "unification", "resolution", "set-of-support"],
  extension: "Add answer extraction: after proving ∃x-clause goals, return the witness substitution — the feature that turns a refutation prover into a question answerer (and, one refactor later, into a Prolog).",
};

/* --------------------------------------------------------- the assembly */

export const PART_D: ClassicalPart = {
  letter: "D",
  subjectSlug: "knowledge-representation",
  title: "Knowledge Representation & Reasoning",
  tagline: "Propositions, predicates, unification, resolution — knowledge you can inspect and infer from",
  description:
    "Three lessons carry the subject's arc: truth tables settle equivalence and expose the vacuity of implication; quantifiers and unification make deduction first-order; knowledge graphs show where logic meets engineering scale. The machinery built here — unifier, clauses, resolution — is the Part D project's prover, entire.",
  modules: [
    {
      title: "Propositional Logic",
      summary: "Facts, connectives, truth — the smallest logic that still means something.",
      chapters: [
        {
          title: "Propositions and Truth",
          focus: "Symbols, connectives and the laws they satisfy",
          lessons: [LESSON_D_02],
        },
      ],
    },
    {
      title: "First-Order Logic and Knowledge",
      summary: "Objects, relations and quantifiers — and knowledge representation at scale.",
      chapters: [
        {
          title: "Predicates and Quantifiers",
          focus: "The logic of objects and relations",
          lessons: [LESSON_D_06],
        },
        {
          title: "Reasoning at Scale",
          focus: "Machine proof and engineered knowledge",
          lessons: [LESSON_D_08],
        },
      ],
    },
  ],
  exercises: PART_D_EXERCISES,
  assessment: PART_D_ASSESSMENT,
  project: PART_D_PROJECT,
};
