# Task D — Part D "Knowledge Representation & Reasoning" (subject J4): 8 lessons d-01..d-08 + batteries + index

## YOUR FILES
- src/content/classical-ai/part-d/module-1.ts → `MODULE_D_1: ClassicalModule`
- src/content/classical-ai/part-d/module-2.ts → `MODULE_D_2: ClassicalModule`
- src/content/classical-ai/part-d/exercises.ts → `PART_D_EXERCISES: Exercise[]` (8, tiered)
- src/content/classical-ai/part-d/assessment.ts → `PART_D_ASSESSMENT: QuizQuestion[]` (10)
- src/content/classical-ai/part-d/project.ts → `PART_D_PROJECT: MiniProject`
- src/content/classical-ai/part-d/index.ts → `PART_D: ClassicalPart` (letter "D", subjectSlug "knowledge-representation", title "Knowledge Representation & Reasoning", your tagline + description)

## STRUCTURE (registry — exact)
Module 1 "Propositional Logic" (summary: "Facts, connectives, truth — the smallest logic that still means something."):
- Chapter "Propositions and Truth" (focus: "Symbols, connectives and the laws they satisfy"): [d-01, d-02]
- Chapter "Deduction" (focus: "From premises to conclusions by rule"): [d-03, d-04]
Module 2 "First-Order Logic and Knowledge" (summary: "Objects, relations and quantifiers — and knowledge representation at scale."):
- Chapter "Predicates and Quantifiers" (focus: "The logic of objects and relations"): [d-05, d-06]
- Chapter "Reasoning at Scale" (focus: "Machine proof and engineered knowledge"): [d-07, d-08]

## LESSON SPECS (exact; registry type → LessonKind: concept/reading/review → "concept", code/worked-example/guided-practice → "coding")

d-01 "Propositions and Connectives" — 25, concept, 3 ex. Concepts: [proposition, conjunction, implication]. Summary: "NOT, AND, OR, IMPLIES, IFF: what each connective means, and the reading habits that prevent translation errors." Content: propositions as declaratives with truth values; the five connectives as propositions blocks (formula + reading; the → material-implication vacuous-truth trap); precedence; translation drills; the Wason selection task (state the task + documented result honestly); definition blocks (proposition, well-formed formula); translation-heavy exercises.

d-02 "Truth Tables and Equivalence" — 30, worked-example→coding, 3 ex. Concepts: [truth table, logical equivalence, tautology]. Summary: "Systematic evaluation: equivalence laws, tautologies and contradictions, including the de Morgan and implication identities." Content: building tables systematically (subexpression columns); truthTable blocks: (1) P→Q vs ¬P∨Q (verdict equivalent), (2) de Morgan ¬(P∧Q) ≡ ¬P∨¬Q, (3) a contingency; the equivalence laws table; satisfiability/validity/entailment definition block; satisfiability as NP-complete pivot (stated); worked examples; exercises.

d-03 "Natural Deduction and Inference Rules" — 30, concept, 3 ex. Concepts: [modus ponens, inference rule, soundness]. Summary: "Modus ponens and its cousins: derivations as chains of licensed moves, and what soundness promises." Content: inference rules as meaning-preserving moves; modus ponens, modus tollens, and-elimination, or-introduction, resolution preview; the two classic fallacies (propositions with tone "fallacy": affirming the consequent, denying the antecedent — + truth-table refutation in a truthTable block); soundness vs completeness (math: KB ⊨ φ vs KB ⊢ φ — definition blocks); an inferenceChain block: a small forward derivation (facts → rules R1..Rn → conclusions, verify every firing).

d-04 "Resolution in the Propositional Calculus" — 35, code→coding, 3 ex. Concepts: [conjunctive normal form, resolution rule, refutation]. Summary: "One rule to reason with: convert to CNF, negate the goal, derive the empty clause — by hand and in Python." Content: CNF (definition + conversion algorithm); the resolution rule as math; refutation procedure (pseudocode, tone key on the empty-clause line); a full worked refutation (example block: prove {P→Q, P} ⊨ Q by resolution); pythonImpl: a tiny propositional resolution prover (clauses as sets of strings; resolve pairs until empty clause or fixpoint) run on 3-4 arguments INCLUDING one non-theorem (RUN IT — real output); completeness of resolution (stated); exercises.

d-05 "Predicates, Constants and Terms" — 25, concept, 2 ex. Concepts: [predicate, term, atom]. Summary: "From propositions to predicates: objects, relations, functions — the vocabulary of first-order logic." Content: why propositions run out of structure (the 1000-fact king problem); predicates applied to terms (constants, variables, functions); atoms/literals; FOL syntax summary (definition block); translation drills (family relationships); a predicateLogic block contrasting the propositional vs FOL encodings; exercises.

d-06 "Quantifiers and Unification" — 35, code→coding, 3 ex. Concepts: [universal quantifier, existential quantifier, most general unifier]. Summary: "For all and there exists, with the scope discipline that keeps translations honest — then unification, pattern matching with variables." Content: ∀ and ∃ with the scope trap ("every student who studies passes" — predicateLogic block with BOTH readings, the wrong one marked); quantifier negation equivalences (math: ¬∀x φ ≡ ∃x ¬φ); universal instantiation as the workhorse; unification: definition (substitution σ making atoms syntactically identical), MGU, occurs check — predicateLogic blocks with 3-4 worked unification pairs incl. one occurs-check failure (P(x) vs P(f(x))); the unification algorithm (pseudocode); pythonImpl: a unifier over term tuples run on the same pairs (RUN IT — real output); exercises.

d-07 "Resolution and Skolemization" — 35, worked-example→coding, 3 ex. Concepts: [Skolem normal form, clausal form, resolution refutation]. Summary: "Strip the quantifiers without changing satisfiability, then resolve: a complete proof procedure for first-order logic." Content: the 5-step pipeline (prenex → Skolemize (∃ under ∀ becomes a function; free ∃ a constant) → drop ∀ → CNF → clauses); Skolemization preserves satisfiability not equivalence (stated + example); worked example: a full FOL argument from English through the pipeline to the resolution refutation with the UNIFIER at every step (example block — verify every step by hand); lifted binary resolution rule (math); pythonImpl: extend d-04's prover to FOL with your d-06 unifier, run on the worked example (RUN IT — real output); soundness + refutation completeness with the fairness caveat; exercises.

d-08 "Knowledge Graphs and Ontologies" — 30, reading→concept, 3 ex. Concepts: [knowledge graph, ontology, triple store]. Summary: "Logic as engineering: triples, schemas, inheritance and queries — what graph databases enforce and what they quietly don't." Content: subject-predicate-object triples; knowledgeGraph block (academic domain: Person/University/Course/Paper nodes, taughtBy/advises/authorOf/affiliatedWith edges — ~10-14 nodes, your design, real-world plausible); schema/ontology: classes, domain/range, subsumption (⊑); what the schema enforces vs bare triples (schemaNote); queries list (3-5 real graph queries); the semantics gap (graph DBs don't deduce; rule engines/OWL add it; transitive inheritance the everyday exception); the honest close: KGs trade logical power for scale and inspectability; one write-code exercise (tiny triple-store query — run it).

## REQUIRED components (minimums)
propositions ×4 (d-01 connectives + d-03 fallacies + d-05) · truthTable ×3 (d-02) · inferenceChain ×2 (d-03, d-07) · predicateLogic ×3 (d-05, d-06 ×2) · knowledgeGraph ×1 (d-08) · algorithm ×1 (resolution refutation card) · pseudocode ×3 (CNF conversion, resolution, unification) · pythonImpl ×3 (d-04, d-06, d-07) · math ×6 · definition ×5 · example ×3

## PART BATTERIES
exercises.ts — 8 (3 basic "d-b1..d-b3", 3 intermediate "d-i1..d-i3", 2 advanced "d-a1","d-a2"): translation drills, truth-table verdicts, CNF conversion, resolution refutations by hand + code, unification MGUs (predict-output), a tiny triple-store query. ≥4 auto-gradable.
assessment.ts — 10 "d-as-1".."d-as-10", exam-register, both modules.
project.ts — MiniProject "The Resolution Prover" (capstone, 8h): registry brief = "Build a theorem prover for propositional and first-order logic: a parser for a formula language, conversion to clausal form (with Skolemization for the first-order case), and resolution with unification and a fair set-of-support strategy. Prove a battery of classic arguments, include at least two that fail, and document exactly which step blocks each failure." Requirements 5-8, steps 6-8, runnable TODO starter, concepts, extension (proof traces / set-of-support strategies compared).

## Verification
`cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "part-d"` → empty. Run all python. checkMath on ALL formulas (propositions, truth-table column headers, math displays). Verify every truth table and unifier.
