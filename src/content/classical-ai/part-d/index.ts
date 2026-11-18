/**
 * PART D — Knowledge Representation & Reasoning (registry subject J4).
 *
 * Three lessons: truth tables and equivalence; quantifiers and
 * unification (in code); knowledge graphs and ontologies.
 */
import type { ClassicalPart } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

import { LESSON_D_02 } from "./lesson-d-02";
import { LESSON_D_06 } from "./lesson-d-06";
import { LESSON_D_08 } from "./lesson-d-08";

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
