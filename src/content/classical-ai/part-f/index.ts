/**
 * PART F — Expert Systems & Uncertainty (registry subject J6).
 *
 * Three lessons: forward chaining with conflict resolution (in code),
 * Bayes' rule with the base-rate lesson, and Bayesian networks with
 * the canonical alarm example and enumeration inference.
 */
import type { ClassicalPart } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

import { LESSON_F_02 } from "./lesson-f-02";
import { LESSON_F_06 } from "./lesson-f-06";
import { LESSON_F_07 } from "./lesson-f-07";

/* ------------------------------------------------------------- batteries */

export const PART_F_EXERCISES: Exercise[] = [
  {
    id: "f-b1",
    tier: "beginner",
    title: "The recognize-act cycle, by hand",
    prompt:
      "Facts: {a, b}; rules: R1: a ∧ b → c; R2: c → d; R3: b ∧ d → e. Trace the forward chain with FIFO firing order (oldest matched rule first, ties by rule id). List the firings in order and the final working memory.",
    hint: "Cycle 1 matches only R1. Then the cascade begins.",
    solution: `Cycle 1: conflict {R1} → fire R1, add c.
Cycle 2: conflict {R2, R3? — R3 needs d, not yet} → {R2} → add d.
Cycle 3: conflict {R3} → add e.
Cycle 4: nothing new matches — quiescence.
Firings: R1, R2, R3. Final memory: {a, b, c, d, e}. The cascade shape — each firing licensing the next — is the archetypal forward chain.`,
    concepts: ["recognize-act cycle", "quiescence"],
  },
  {
    id: "f-i1",
    tier: "intermediate",
    title: "Two strategies, two verdicts",
    prompt:
      "Facts: {p, q, r, s}; rules: R1: p ∧ q → t; R2: r → t; R3: t ∧ s → u; R4: p ∧ r → v (and v CONFLICTS with u — say a monitoring rule that halts on v). Trace with (a) specificity-then-rule-order and (b) recency-then-rule-order (all initial facts tie at arrival 0). Which strategy halts the system, and why is the difference semantic, not stylistic?",
    hint: "Both R1 and R2 produce t. Specificity prefers R1 (2 conditions over 1); recency ties at 0, so rule order picks R1 (listed first). The divergence is downstream — check what fires before what around R4.",
    solution: `(a) Specificity: cycle 1 conflict {R1 (2 conds), R2 (1), R4 (2)} — R1 and R4 tie on 2; rule order fires R1, add t. Cycle 2: conflict {R3 (2), R4 (2), R2 (1)} → R3, add u. Cycle 3: {R4} → add v. v arrives after u: the halt rule (if it fires on v present) finds u already derived — the system concluded AND flagged.
(b) Recency (all initial facts tie at 0, so rule order decides): cycle 1 {R1, R2, R4} → R1 (first), add t. Cycle 2: {R2 (r is initial, 0), R3 (t is recent!), R4} — recency: R3's newest condition t (arrival 1) beats R2 and R4's 0 → R3, add u. Cycle 3: R4, add v. Same endpoint here — BUT if the halt rule were 'on v, STOP (never fire R3)', strategy (a)'s early R4 (possible if R4 outranked R3 in tie-break priority) would suppress u. The general point: strategies order the conflict set, and ordering changes which conclusions exist when halting conditions fire. THAT is semantics: the strategy decides what the system concluded, not just how fast.`,
    concepts: ["conflict resolution", "strategy semantics"],
  },
  {
    id: "f-a1",
    tier: "advanced",
    title: "Enumeration on a two-node network",
    prompt:
      "Network: S → W. P(S=t) = 0.1; P(W=t|S=t) = 0.8, P(W=t|S=f) = 0.3. Compute P(S=t | W=t) by enumeration — write the two products, the denominator, and the posterior. Then state one independence the graph asserts and one it does NOT.",
    hint: "The numerator is P(S=t)·P(W=t|S=t); the denominator adds P(S=f)·P(W=t|S=f).",
    starter: `P_S = 0.1
P_W = {True: 0.8, False: 0.3}
num = P_S * P_W[True]
den = num + (1 - P_S) * P_W[False]
print(f"{num:.3f} / {den:.3f} = {num/den:.4f}")`,
    expectedOutput: "0.080 / 0.350 = 0.2286",
    solution: `num = 0.1 × 0.8 = 0.080. den = 0.080 + 0.9 × 0.3 = 0.080 + 0.270 = 0.350. Posterior = 0.080/0.350 ≈ 0.2286 — about 23%: even a strong likelihood ratio (0.8/0.3 ≈ 2.67) lifts a 10% prior only to 23%, because the prior odds (1:9) outweigh the evidence. Posterior odds = prior odds × likelihood ratio ≈ 0.30 — roughly one chance in four (the f-06 odds arithmetic at work).
Independence asserted: none between S and W — they are directly connected (a CPT row is a dependence). What the graph DOES license: with only two nodes, nothing is hidden, so the only independence claims are trivial. Add a second child of S (say L, a 'lights' node) and the network would assert L ⊥ W | S. The lesson: independence claims live on the MISSING edges.`,
    concepts: ["enumeration inference", "independence"],
  },
];

export const PART_F_ASSESSMENT: QuizQuestion[] = [
  {
    id: "f-as-1",
    prompt: "The recognize-act cycle's stopping condition (absent a halt rule) is:",
    options: [
      { text: "All rules have fired exactly once", correct: false, feedback: "Rules can legitimately fire multiple times if their conclusions are retracted or new instances match — and non-matching rules never fire at all." },
      { text: "Quiescence: no rule's conditions are satisfiable, so no new conclusions can be derived", correct: true, feedback: "Correct — the fixpoint of the rule base over working memory; the loop's natural, honest end." },
      { text: "Working memory reaches capacity", correct: false, feedback: "An engineering limit, not the formal stopping rule." },
      { text: "The goal rule fires", correct: false, feedback: "Goal-halting is a policy layered on top (and backward chaining's native mode); the cycle itself runs to quiescence." },
    ],
    explanation: "Quiescence is the production system's fixpoint — matched by no rule, changed by nothing.",
  },
  {
    id: "f-as-2",
    prompt: "Conflict resolution by specificity prefers:",
    options: [
      { text: "The rule that has fired least recently", correct: false, feedback: "That is a fairness heuristic, not specificity." },
      { text: "The rule matching the most conditions — the most specific pattern", correct: true, feedback: "Correct — the rule that says the most about the current situation; the standard default because it encodes 'narrower knowledge beats broader knowledge'." },
      { text: "The rule with the most recent facts in its match", correct: false, feedback: "That is recency — a different strategy with different (sometimes opposite) verdicts." },
      { text: "The rule written first by the domain expert", correct: false, feedback: "Priority ordering — legitimate, but it is not specificity." },
    ],
    explanation: "Three strategies, three different orderings of the same conflict set — and the trace (sometimes the conclusions) that follow.",
  },
  {
    id: "f-as-3",
    prompt: "MYCIN's certainty factors were unsatisfactory chiefly because:",
    options: [
      { text: "They were too slow to compute", correct: false, feedback: "CF arithmetic is trivially cheap — the complaint was semantic, not computational." },
      { text: "They lacked probabilistic semantics: combination rules could contradict the probability axioms and silently assumed independence", correct: true, feedback: "Correct — plausible-looking formulas without grounding; order-dependent combination and the implicit independence assumption were the structural flaws that Bayesian networks repaired." },
      { text: "Clinicians could not understand the explanations", correct: false, feedback: "The explanations were MYCIN's celebrated success — the trust problem was elsewhere." },
      { text: "They could not represent negative evidence", correct: false, feedback: "CFs ran from −1 to +1; negative evidence was representable." },
    ],
    explanation: "The certainty-factor era died of semantics, not speed: ad-hoc combination versus the probability axioms — the pivot of this whole module.",
  },
  {
    id: "f-as-4",
    prompt: "P(+|D) = 0.99, P(+|¬D) = 0.05, P(D) = 0.01. The posterior P(D|+) is closest to:",
    options: [
      { text: "0.99 — the test is 99% sensitive", correct: false, feedback: "The transposed conditional — the fallacy this computation exists to correct." },
      { text: "0.95 — the complement of the false-positive rate", correct: false, feedback: "Another transposition: 0.95 is P(¬D|+) territory only if the base rates were even — they are not." },
      { text: "0.17 — the base rates outvote the test's accuracy", correct: true, feedback: "Correct: 0.0099/0.0594 ≈ 0.167. One in six." },
      { text: "0.01 — the prior never moves", correct: false, feedback: "Evidence always revises the prior — the question is by how much, and Bayes is the arithmetic of how much." },
    ],
    explanation: "The number every diagnostic example exists to install: 17% — accurate test, rare condition, honest arithmetic.",
  },
  {
    id: "f-as-5",
    prompt: "In the alarm network, observing Alarm = true makes Burglary and Earthquake:",
      options: [
      { text: "Independent — no edge connects them", correct: false, feedback: "That is their MARGINAL relation; the observation opens the collider." },
      { text: "Dependent — explaining away: each cause's presence discounts the other", correct: true, feedback: "Correct — the collider pattern: B → A ← E opens under conditioning on A, and the causes compete to explain the evidence." },
      { text: "Independent given the alarm — it screens them off", correct: false, feedback: "Screening-off is the chain/fork rule; the collider inverts it." },
      { text: "Dependent only if John also calls", correct: false, feedback: "J's call adds evidence about A, not about the B–E path — the dependence is born at the observation of A itself." },
    ],
    explanation: "B → A ← E observed at A: the pattern d-separation's beginner-rule gets exactly backwards — and the diagnostician's daily tool.",
  },
  {
    id: "f-as-6",
    prompt: "The factorization P(X1,…,Xn) = Π P(Xi|Parents(Xi)) saves numbers because:",
    options: [
      { text: "Each CPT has one row", correct: false, feedback: "Roots have one row; children have one per parent combination — the saving is structural, not per-table." },
      { text: "Each variable conditions on a few parents instead of all predecessors: n·2^k numbers replace 2^n", correct: true, feedback: "Correct — and the DAG asserts exactly the independences this factorization needs: every non-parent is conditionally irrelevant given the parents." },
      { text: "Probabilities are normalized away", correct: false, feedback: "Normalization is bookkeeping at the end of inference; the numbers existed in full either way." },
      { text: "The graph prunes impossible worlds", correct: false, feedback: "Impossible (zero-probability) worlds are a special case, not the mechanism." },
    ],
    explanation: "Structure is compression: the graph says which variables each one needs, and the CPTs obey.",
  },
];

export const PART_F_PROJECT: MiniProject = {
  title: "The Diagnostic Advisor",
  brief:
    "Build a small rule-based advisor on a domain of your choosing (a triage assistant, a plant-care diagnostician, a network troubleshooter): a rule base of at least fifteen rules, forward chaining with conflict resolution, backward chaining for a chosen goal, and an explanation trace for every conclusion. Then identify one rule whose conclusion should really carry uncertainty, and write the Bayes' rule computation that would replace it. The project closes the school's arc: rules, then probabilities — with the explanation trace as the through-line.",
  requirements: [
    "A rule base of 15+ rules on a domain you can speak for — no unreachable rules, no contradictions",
    "Forward chaining with an EXPLICIT conflict-resolution strategy, printed with the trace",
    "Backward chaining to a chosen goal, with the WHY/HOW explanation trace (goal stack + rule citations)",
    "Agreement check: forward and backward agree on every derivable fact (a test, not a hope)",
    "One rule's uncertainty analysis: the certainty-factor critique, then the Bayes computation with real numbers and its verdict",
  ],
  steps: [
    "Choose the domain and enumerate symptoms/faults; write the rule base with the f-02 table format.",
    "Implement the forward chainer (the f-02 program is the seed); declare the strategy.",
    "Implement backward chaining with the WHY/HOW trace — the f-03 pattern.",
    "Write the agreement test: for every conclusion the forward engine derives, backward chaining from it as goal succeeds, and vice versa.",
    "Build a small session interface: enter facts, watch the trace, query conclusions.",
    "Pick the rule whose conclusion most deserves a probability (a symptom with a noisy cause, typically); write its CF-style version and its Bayes version side by side.",
    "Write the analysis: when the two verdicts differ, and which one you would ship.",
  ],
  starter: `# The diagnostic advisor -- rules, traces, and one honest probability.
RULES = [
    # ("R1", ["symptom-a", "symptom-b"], "diagnosis-1"),
    ...   # 15+ rules, your domain
]
STRATEGY = ("specificity", "recency", "rule-order")   # declared, printed

def forward_chaining(facts): ...
    # returns the firing trace (rule, conflict set, choice, conclusion)

def backward_chaining(goal, facts): ...
    # returns (derivable?, WHY/HOW trace)

def agreement_test(facts): ...
    # every forward conclusion: backward proves it; every backward goal: forward derives it

# The uncertainty upgrade, one rule:
def bayes_version(prior, likelihood, fpr): ...

if __name__ == "__main__":
    trace = forward_chaining({"symptom-a", "symptom-c"})
    for step in trace:
        print(step)
    print(backward_chaining("diagnosis-1", {"symptom-a", "symptom-c"}))
`,
  concepts: ["production rules", "forward chaining", "backward chaining", "explanation traces", "Bayes' rule"],
  extension: "Replace the chosen rule's conclusion with a small Bayesian network (3–4 nodes) and compute the posterior by enumeration — the advisor now speaks probability for its most uncertain claim, with the trace explaining the graph.",
};

/* --------------------------------------------------------- the assembly */

export const PART_F: ClassicalPart = {
  letter: "F",
  subjectSlug: "expert-systems-uncertainty",
  title: "Expert Systems & Uncertainty",
  tagline: "Rules as knowledge, then probabilities as honesty — the expert-system arc end to end",
  description:
    "Three lessons carry the arc: the recognize-act cycle with conflict resolution measured in code; Bayes' rule derived in two lines and applied to the base-rate lesson every analyst needs; then Bayesian networks — the canonical alarm example, d-separation's three patterns, and enumeration inference computed to the textbook's 0.284. The rule trace and the probability table share one spine: every conclusion shows its work.",
  modules: [
    {
      title: "Expert Systems",
      summary: "Rules as knowledge: the architecture that carried AI into industry.",
      chapters: [
        {
          title: "Production Systems",
          focus: "Working memory, rules and the recognize-act cycle",
          lessons: [LESSON_F_02],
        },
      ],
    },
    {
      title: "Reasoning Under Uncertainty",
      summary: "From all-or-nothing logic to degrees of belief — and the networks that make them tractable.",
      chapters: [
        {
          title: "Probability as Degrees of Belief",
          focus: "The calculus that replaced certainty factors",
          lessons: [LESSON_F_06],
        },
        {
          title: "Networks",
          focus: "Independence engineered into a graph",
          lessons: [LESSON_F_07],
        },
      ],
    },
  ],
  exercises: PART_F_EXERCISES,
  assessment: PART_F_ASSESSMENT,
  project: PART_F_PROJECT,
};
