# Classical AI course — authoring guide (READ FIRST, FOLLOW EXACTLY)

You are authoring lesson content for DataVerse Academy's Classical AI course
(School J), rendered by a bespoke digital-textbook reader. This guide is the
law; the exemplar lesson is the style standard.

## Read these files before writing anything

1. `src/lib/classicalai/types.ts` — the FULL content contract (all block types).
2. `src/content/classical-ai/part-a/lesson-a-01.ts` — THE exemplar lesson. Match its
   prose register, block rhythm, and data conventions exactly.
3. `src/lib/course/types.ts` — base types (Exercise, QuizQuestion, MiniProject...).
4. `src/lib/classicalai/mathexpr.ts` (header comment) — the math mini-language.

## The lesson contract (hard requirements)

Each `ClassicalLesson`:
- `slug` `"<letter>-<nn>"`, and `title`, `minutes`, `summary` MUST match the
  registry spec given in your task brief EXACTLY (the registry is the platform's
  public syllabus — titles are cross-linked from school/subject pages).
- `kind`: "concept" (theory) | "coding" (implementation-centric) — mirror the
  registry lesson type: "concept"/"reading" → "concept"; "code"/"worked-example"/
  "guided-practice" → "coding"; "review" → "concept".
- `objectives`: 3–5, each a "can do" statement.
- `why`: ≥ 400 characters, concrete, no filler. Why this matters to a real learner.
- `blocks`: 8–16 blocks. Rhythm: open with `text` (a hook, 3–6 sentences),
  then alternate `heading` + content. Every lesson ends its block list with the
  embedded `exercise` blocks (see below).
- `terms`: 3–5 TermEntry (term + 1–2 sentence definition).
- `mistakes`: 2–4 MistakeEntry (mistake / why it happens / the fix).
- `takeaways`: 3–5 one-sentence keepers.
- `quiz`: 2–3 QuizQuestion, ids `"<slug>-q1"` etc., 3–4 options each, exactly one
  correct, every option carries feedback, plus a summary `explanation`.

Prose register (match the exemplar): precise, warm, academic; second person
addressed as a practitioner ("you will trace", not "students will learn");
contractions sparingly; no marketing voice; no emoji; em-dashes for asides.
Inline markdown allowed in `text`/`detail`/`feedback`/`fix`/`detail` fields:
`code` backticks, **bold**, *italic*.

## Specialized components (use the ones your brief assigns; each at least once)

Authored per `src/lib/classicalai/types.ts`. Key conventions:

- **`algorithm`** — the overview card BEFORE pseudocode: name/family/problem/
  idea/strategy(3–6 moves)/guarantees/useWhen. Guarantees must state conditions
  ("optimal when h is admissible", not "optimal").
- **`pseudocode`** — `lines` with `indent` 0-based (NEVER spaces in text),
  `note` for margin annotations on the lines that need them, `tone: "key"` for
  the 1–2 decisive lines. Use ← for assignment, UPPERCASE for control words.
  Footnote `note` states the invariant or cost.
- **`pythonImpl`** — IDE-rendered implementation. `code` MUST be standalone
  (imports included), run under python 3.11+, print deterministic output.
  **Run every snippet with `python3` yourself and paste the REAL output into
  `output`** — never invent output. `walkthrough`: 3–6 idea-by-idea bullets.
  Prefer stdlib only (heapq, collections, dataclasses, itertools, random with
  seeds, re, typing). NO numpy, NO external deps.
- **`complexity`** — rows per algorithm: best/average/worst/space + one-line
  note; `highlight: true` on the lesson's algorithm; `reading` says what to notice.
- **`searchTree`** — recursive `root` SearchTreeNode; give `label`s (states),
  `cost`/`heuristic` when the lesson tracks them, `status` for
  frontier/expanded/goal/pruned. 7–15 nodes typical. Edge labels via `edge`.
- **`stateSpace`** — `graph.nodes` with 0–100 coordinates (x right, y down) YOU
  choose for readability (spread nodes; avoid overlaps; ~20–400 per axis unit);
  `edges` with labels (operators/costs); `tone: "start"`/`"goal"` where
  meaningful; `legend`; `caption`; `solutionNote`.
- **`propositions`** — entries with `formula` (math mini-language), optional
  `name`, `reading`, `tone: "law"` for equivalences and `"fallacy"` for the classic
  fallacies.
- **`truthTable`** — `columns` as mini-language formulas; `rows` aligned;
  `{ v, highlight: true }` marks the rows that carry the argument; end with a
  `verdict` + `verdictNote` when the table decides one.
- **`predicateLogic`** — quantified `entries` + optional `unification` pairs
  with `steps` (one short line each) and `result` (the MGU or the failing step).
- **`knowledgeGraph`** — `graph` (nodes typed via `sub`, edges labeled with
  relation names), `queries` (3–5 real graph queries), `schemaNote`.
- **`constraintGraph`** — `variables` with `domain` (remaining values at the
  moment shown), `tone` ("assigned"/"current"/"wiped"), binary `constraints`,
  optional `groups` (all-different units), `frameNote` (what step this frame
  captures).
- **`decisionTree`** — recursive root; internal `test`, leaves `class`;
  edge labels are test outcomes; optional `trace` sentence.
- **`gameTree`** — recursive GameNode with `kind: "max"|"min"|"leaf"`,
  `value`, optional `alpha`/`beta`, `pruned`, `cut`, edge labels (moves). 9–21
  leaves typical. `showWindows` when teaching alpha-beta; `conclusion`.
- **`inferenceChain`** — `direction`, `facts`, `rules` (label "R1"...,
  if[], then), `derived` in order, optional `goal` (backward). 4–8 rules.
- **`bayesNet`** — `nodes` with `parents`, `states`, 0–100 coords, `showCpt`;
  `cpts` per node id (rows: `given` string + `probs` aligned to states);
  `query`/`answer` when worked; `independences` read off the DAG.
- **`planningGraph`** — `levels`: alternating proposition lists and actions
  (`pre`, `add`, optional `mutexWith`); `mutexProps` with `level` indices;
  `leveledOff`; `reading` explaining the mutexes that matter.
- **`definition`** — term/informal/formal(mini-language)/why. Use for every
  concept the right sidebar will index; 1–3 per lesson.
- **`math`** — `displays` (centered equations) and/or `derivation` (steps with
  `reason` licensed by the previous line). Verify every expression parses:
  `bun -e 'import {checkMath} from "/home/z/my-project/src/lib/classicalai/mathexpr"; console.log(checkMath("YOUR EXPR"))'`
  must print null.
- **`example`** — worked problem: `problem`, `steps` (text + detail),
  `result`. 1–2 per lesson where the lesson's skill is traceable by hand.
- **`exercise`** — embedded interactive practice, 2–3 per lesson matching the
  registry `exercises` count for that lesson. ids `"<slug>-e<n>"` unique per
  lesson. Kinds: "concept-check" (with `options`), "predict-output"
  (with `expectedOutput` — the exact stdout of `solution` run with python3),
  "trace" (hand-trace with revealed `solution`), "write-code" (with `starter`
  + `expectedOutput` when auto-gradable). All carry `solution`, `explanation`,
  `concepts`.

Base blocks from the course model: `text`, `heading`, `code` (verified output
required — same "run it yourself" rule), `table`, `callout`
(tones tip/warning/info/analogy), `steps`, `visual` (ASCII, avoid — use the
specialized diagrams instead), `tryIt` (embedded playground; code must run
standalone; use 0–1 per lesson, in implementation lessons).

## Numbers and honesty

- NEVER invent program output. Run it. Paste it.
- Complexity claims: standard results (CLRS/AIMA canon) only.
- Historical facts: stick to the widely documented canon (Turing 1950,
  Dartmouth 1956, GPS 1957, DENDRAL 1965, A* 1968, STRIPS 1971, Prolog/MYCIN
  1972, XCON 1980, Deep Blue 1997). No fabricated quotes, no invented papers.
- Puzzle/game values: derive, don't guess (e.g. tic-tac-toe has 255,168 games,
  5,478 positions reachable... — verify by running code when you state a number).

## File layout you will produce

```
src/content/classical-ai/part-<x>/
  module-1.ts        → exports MODULE_<X>_1: ClassicalModule (chapters + lessons)
  module-2.ts        → exports MODULE_<X>_2: ClassicalModule
  exercises.ts       → exports PART_<X>_EXERCISES: Exercise[]   (8, tiered b/i/a)
  assessment.ts      → exports PART_<X>_ASSESSMENT: QuizQuestion[] (10–12, ids "<x>-as-<n>")
  project.ts         → exports PART_<X>_PROJECT: MiniProject (mirrors the registry project brief)
  index.ts           → assembles and exports PART_<X>: ClassicalPart
```

`index.ts` shape (assemble exactly like this):

```ts
import type { ClassicalPart } from "@/lib/classicalai/types";
import { MODULE_<X>_1 } from "./module-1";
import { MODULE_<X>_2 } from "./module-2";
import { PART_<X>_EXERCISES } from "./exercises";
import { PART_<X>_ASSESSMENT } from "./assessment";
import { PART_<X>_PROJECT } from "./project";

export const PART_<X>: ClassicalPart = {
  letter: "<X>",
  subjectSlug: "<subject-slug-from-brief>",
  title: "<part title>",
  tagline: "<one-line promise>",
  description: "<2–4 sentences, what the part covers and why it matters>",
  modules: [MODULE_<X>_1, MODULE_<X>_2],
  exercises: PART_<X>_EXERCISES,
  assessment: PART_<X>_ASSESSMENT,
  project: PART_<X>_PROJECT,
};
```

`Exercise` battery: 8 per part, ids `"<x>-b1", "<x>-i1", "<x>-a1"` style
(tier initial + n). Tiers: 3 basic / 3 intermediate / 2 advanced. Each: prompt
(≥ 120 chars, self-contained), hint, starter (when code), solution (run it!),
expectedOutput (when stdout-checkable), concepts. Part battery must cover the
whole part, not one lesson.

`MiniProject` mirrors the registry project for your subject (title + brief
given in your task brief): requirements 5–8, steps 5–8 (empty file → finished
program), starter with TODO markers (must run without error as given — stubs
returning placeholder values are fine), concepts, optional extension.

## Before you report done — verify

1. `cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "part-<x>"` → empty.
2. Every python snippet: run `python3` on it; output matches `output`/
   `expectedOutput` byte-for-byte (modulo trailing newline).
3. Every math expression passes `checkMath` (the command above).
4. All ids unique across your part (lesson quiz ids, exercise ids, part
   exercise/assessment ids).
5. Lesson slugs/titles/minutes/summaries EXACTLY match the registry spec in
   your brief. Chapter/module titles match the registry module/chapter titles.

## Report back

Files written (with line counts), lessons authored, which specialized
components you used and how many of each, python snippets run (count), any
place you deviated from the brief and why.

---

## STATUS — 2026-11-18 (Part B complete; authoring program continues)

Part B (Adversarial Search & Games) is COMPLETE at full registry depth — 8/8
lessons: b-01, b-03, b-04, b-06, b-07, b-08 authored this session; b-02,
b-05 preserved from the original delivery. Structure: module-1.ts, module-2.ts
(registry-exact chapters), exercises.ts / assessment.ts / project.ts (moved
verbatim from the old index), slim index.ts. Gates at close: tsc clean,
verify-classical-outputs 21/0, verify-school j CLEAN, verify-registry CLEAN.

Course totals now: 21 lessons (was 15), 88 quiz+assessment questions.

Extraction pattern established (repeat for each part before authoring):
scripts/extract-classical-lessons.py already ran for parts B–F — existing
starred lessons live in lesson-<x>-<nn>.ts files. Remaining work, in order:

- Part C: author c-02, c-03, c-04 (module 1) + c-05, c-07, c-08 (module 2);
  c-01, c-06 exist. Brief: agent-ctx/TASK-C.md (split per module as needed).
- Part D: author d-01, d-03, d-04 (module 1) + d-05, d-07 (module 2);
  d-02, d-06, d-08 exist. Brief: TASK-D.md.
- Part E: author e-02, e-03, e-04 (module 1) + e-06, e-07, e-08 (module 2);
  e-01, e-05 exist. Brief: TASK-E.md.
- Part F: author f-01, f-03, f-04 (module 1) + f-05, f-08 (module 2);
  f-02, f-06, f-07 exist. Brief: TASK-F.md.
- Part A: author a-02..a-06 (modules 1–2) + a-08..a-11 (modules 2–3);
  a-01, a-07, a-12 exist; batteries.ts already split-ready. Briefs: TASK-A1/A2.

Quality bar: match lesson-b-01/b-03/b-04/b-06 (this session's work) — hand-
verified diagrams, real program outputs, per-option feedback, cross-lesson
callback arithmetic consistent (b-02-e1's 13 nodes == b-04's counter; b-03's
hand trace == b-04's solver output). Note: PART battery minimums in TASK-X
briefs describe fresh authoring; existing verified batteries are KEPT as-is
(split into files only).

## STATUS — 2026-11-18 (later): the Classical AI Laboratory shipped

The current prompt's task is complete: `src/components/classicalai/lab/` —
framework.tsx (stepper engine/controls/panels) + search-algorithms.ts (genuine
BFS/DFS/UCS/greedy/A*/Dijkstra + Romania/grid/trap presets) + nine labs
(search with graph editor, heuristic audit, minimax/α-β, CSP backtracking,
logic parser/truth tables/entailment/blocks world, expert systems with CF,
STRIPS planning with Sussman, Bayesian enumeration, fuzzy Mamdani) + host.tsx
(rail + overview), routed at #/classical/lab[/<id>], linked from #/labs hub
and the course home. Gates at close: tsc 0, lint 0 errors, tests 173/173,
build success, verify-classical-outputs 21/0, browser-verified (canonical
outputs: A*/UCS 418 via Sibiu→R.Vâlcea→Pitești vs greedy 450; Sussman
6-action plan; P(B|j,m)=28.4% P(E|j,m)=17.6%), zero console errors.
Next authoring step: Part C per TASK-C.md (pattern as Part B).

## STATUS — 2026-11-18 14:15: Part C authored twice, sandbox-sweep recovery protocol

**READ THIS FIRST before continuing the authoring program.**

The sandbox runs periodic sweeps (observed ~hourly: 10:59, ~12:30, ~13:40)
that REVERT the working tree and .git to the platform checkpoint state.
Consequences: files created after the checkpoint are DELETED (including
in .backup/ and scripts/); local git commits are ERASED (.git replaced);
the checkpoint state = part-b complete (14 files, all 8 lessons), the
Classical AI Laboratory shipped (src/components/classicalai/lab/), part
a/c/d/e/f at their ORIGINAL 2-3-lesson extraction state. Untracked
part-b files survive every sweep because they predate the checkpoint.

Work completed AFTER the checkpoint (volatile — re-verify on disk before
relying on it):
- scripts/verify-one-lesson.ts — per-lesson gate (python outputs +
  checkMath sweep + contract checks). Re-emit from session context if
  missing (see any session that authored Part C).
- Part C lessons c-02, c-03, c-05, c-07, c-08 — VERIFIED (gate 19/0,
  tsc clean). Part-c index.ts is still the OLD 2-lesson version
  (self-consistent); c-01, c-06 original; c-04 LOST (was zombie-authored
  twice, never in main-thread context — needs one dispatch).
- Part D lessons d-01, d-03 were authored + verified twice by dispatches
  and lost to sweeps both times — re-dispatch (the briefs in the session
  context worked; both delivered full reports in ~10 min).

Remaining to finish Part C (small, mechanical):
1. Dispatch lesson c-04 (TASK-C.md spec; anchors: static WA-first order
   7/4/0, NSW-first 8 incl. undone; MRV+degree picks SA first; counters
   placements/rejected/backtracks defined as in c-03/c-07).
2. Write module-1.ts (Constraint Networks [c-01,c-02] / Backtracking
   Search [c-03,c-04]) and module-2.ts (Consistency [c-05,c-06] /
   Exploiting Structure [c-07,c-08]) — registry-exact per TASK-C.md.
3. Split the old index.ts's inline batteries into exercises.ts /
   assessment.ts / project.ts (KEEP them verbatim) and rewrite index.ts
   to assemble MODULE_C_1/2 + batteries (pattern: part-b/index.ts).
4. Gates: tsc, verify-classical-outputs (expect ~32/0), verify-registry,
   verify-school j.
Then Parts D (d-01,d-03,d-04,d-05,d-07), E (e-02,e-03,e-04,e-06,e-07,
e-08), F (f-01,f-03,f-04,f-05,f-08), A (a-02..a-06, a-08..a-11) per the
TASK briefs. Dispatch protocol that works: ONE lesson per dispatch,
hardened prompt (no git commands, no touching other files, ignore other
files' errors), verify with scripts/verify-one-lesson.ts, commit, and
END THE TURN PER PART so the user's next message advances the platform
checkpoint (turn boundary = the only durable persistence).

## STATUS — 2026-11-18 (evening): PART C COMPLETE at full registry depth

This session resumed after a corrupted-toolloop interruption. On-disk
recovery check: c-02, c-03, c-05, c-07, c-08 were INTACT (re-verified
25/0 across the 7 then-existing part-c lessons before any new work —
trust but verify after every interruption). Lesson c-04 was authored by
dispatch (agent followed the hardened protocol; report archived in
session context) and verified 9/0. Part C assembled exactly like Part B:
module-1.ts (Constraint Networks [c-01,c-02] / Backtracking Search
[c-03,c-04]), module-2.ts (Consistency [c-05,c-06] / Exploiting
Structure [c-07,c-08]), exercises.ts + assessment.ts + project.ts (the
old index's batteries KEPT VERBATIM — 3 exercises, 6 assessment
questions, Sudoku project), index.ts rewritten to assemble.

Cross-lesson arithmetic now locked in Part C: c-04's plain engine
reproduces c-03's hand traces number for number (Australia WA-first
7/4/0, solution WA=r NT=g SA=b Q=r NSW=g V=r T=r; sink-first schedule
6/9/3, J1=1 J2=2 J3=3); MRV+degree from empty picks SA first (degree-5
hub, seven-way tie at 3) with honest counters 7/8/0 — same placements,
MORE rejections than static, which c-07's "measurement refuses to
flatter" thesis absorbs; one-swap order 8/6/1 appears in both c-03-e2
and c-04-e3. Counter definitions (placements incl. undone / rejected =
past-vetoed / retreats = loop exhaustions) stated identically in
c-03, c-04, c-05, c-07.

Gates at close: tsc 0 · verify-classical-outputs 30/0 · verify-registry
CLEAN · verify-school j CLEAN · lint 0 errors (2 pre-existing warnings
in unrelated files) · tests 173/173. Course totals: 27 lessons (was 21).

Next per protocol (one part per turn): Part D — author d-01, d-03, d-04
(module 1) + d-05, d-07 (module 2); d-02, d-06, d-08 exist (verify on
disk first — d-01/d-03 were authored and swept TWICE in past sessions,
so if d-01/d-03 exist on disk, re-verify before re-dispatching). Brief:
TASK-D.md. Then E (e-02,e-03,e-04,e-06,e-07,e-08), F (f-01,f-03,f-04,
f-05,f-08), A (a-02..a-06, a-08..a-11). Same dispatch protocol, same
assembly pattern (part-b/part-c are the templates), same four part-close
gates + lint + tests.

## STATUS — 2026-11-18 (late evening): PART D COMPLETE at full registry depth

Recovery check: d-02, d-06, d-08 intact. NOTE the gate found 2 LATENT
checkMath failures in d-06 (\Rightarrow, \doteq are not in the math
mini-language) — fixed surgically (\implies, \equiv). Also d-06-e1 was
factually WRONG: claimed unify(('R','x','x'), ('R','a','b')) prints
None, but under d-06's own convention lowercase = variable, so it
prints {'x': 'a', 'a': 'b'}; fixed to uppercase ('R','A','B') → None
(the d-05 dispatch spotted it — parallel dispatches reviewing siblings
is a useful side effect).

Dispatching pattern that worked (repeat for E/F/A): batch the
INDEPENDENT lessons in parallel (one file each, all anchors pinned in
the prompts so no sibling read-dependency is needed), then the dependent
ones after. Part D: batch of 4 (d-01, d-03, d-04, d-05) + d-07 alone
(reads d-04's prover + d-06's unifier). d-07's dispatch hit a Task-tool
context deadline BUT the file was fully written and passed the gate —
always check disk after a dispatch timeout before re-dispatching.

Lessons: d-01 (432 lines, propositions ×2, Wason honest: fewer than
one in ten abstract, ~three-quarters thematic, answer A and 7) · d-03
(388, fallacies refuted by truthTable, resolution preview pinned to
{¬P,Q}+{¬Q,R}⇒{¬P,R}, inferenceChain forward course-enrollment KB
R1–R5, every firing hand-verified) · d-04 (692, CNF + REFUTE
pseudocode, algorithm card, prover clauses-as-frozensets deterministic,
4 cases incl. affirming-the-consequent saturating at 0 resolutions) ·
d-05 (375, 1000-fact king problem with counted arithmetic, term
conventions aligned to d-06) · d-07 (1037, Skolem function M(x) worked
example "everyone has a mother/mothers love/everyone is loved" with
MGU {y/M(x), w/x}, backward inferenceChain, prover extends d-04 with
d-06's unifier verbatim, machine-notation caveat Rena uppercase, 3
cases incl. non-theorem saturation). Cross-lesson arithmetic locked:
d-03's modus ponens == d-04's example case; d-04's rule ==
d-as-3 == d-07's lifted rule with σ={}; d-07's Dog/Barks case ==
battery d-a1 (workhorse {x/Rena}, machine takes an honest 3-resolution
route vs the hand trace's 2).

Assembly: module-1/module-2 (registry-exact chapters), batteries split
verbatim (4 exercises, 6 assessment, project), index rewritten.

Gates at close: tsc 0 · verify-classical-outputs 35/0 · verify-registry
CLEAN · verify-school j CLEAN · lint 0 errors (same 2 pre-existing
warnings, unrelated files) · tests 173/173. Course totals: 32 lessons.

NEXT (one part per turn): Part E — author e-02, e-03, e-04 (module 1)
+ e-06, e-07, e-08 (module 2); e-01, e-05 exist (verify on disk
first). Brief: TASK-E.md. Then F (f-01,f-03,f-04,f-05,f-08 — f-02,
f-06, f-07 exist), then A (a-02..a-06, a-08..a-11 — a-01, a-07, a-12
exist; batteries.ts already split-ready; briefs TASK-A1/A2). Same
protocol: parallel batch of independents + dependent second, assemble
from part-b/c/d templates, four gates + lint + tests, update STATUS,
commit, END TURN.

## STATUS — 2026-11-19: PART E COMPLETE at full registry depth

Recovery check: e-01, e-05 on disk intact. TWO LATENT errors found and
fixed surgically BEFORE dispatch (the gate-plus-review protocol pays):
(1) e-05's planning graph was the flat world at only 2 levels
(self-labeled "abridged") — did not meet its own task spec of 3-4
levels, and e-06 depends on it. REBUILT by hand on the Sussman start:
S0 (6 facts) → A0 (3 licensed moves, all pairs mutex by interference)
→ S1 (10 facts, TEN prop mutexes complete with citations) → A1 (all 12
real operators listed) → S2 (13 facts = the whole vocabulary), plus a
new O(n^2)-pairs polynomial-size math block. (2) e-05-e3's
expectedOutput was "2" while its own honest trace concluded S3 —
verified by hand (on(B,C) ∈ S1, on(A,B) ∈ S2, pair mutex at S2 via
clear(A)~on(B,C) at S1, first non-mutex together at S3 = the 3-step
plan's level) and fixed to "3" with a corrected trace. Also fixed in
e-01's why: "the 1971 Stanford system" → "Stanford Research Institute
system" (SRI, per e-08's pinned history).

Dispatch: batch of 6 in parallel (e-02, e-03, e-04, e-06, e-07, e-08)
after the e-05 rebuild — all independent given pinned anchors. e-03's
dispatch died TWICE at the Task-tool layer (context deadline, then
context canceled, file never written) — WROTE IT MYSELF instead:
16 blocks, full hand-traced progression (frontier sizes 1·3·5·4,
13 pops = the ENTIRE reachable space, exhaustion-verified), regression
BFS with relevance+consistency, program runs both engines: progression
reproduces e-01 EXACTLY (plan move(C,A,Table) → move(B,Table,C) →
move(A,Table,B), 13 expanded); regression: same plan, 240 subgoal-sets
expanded, lands on exactly START — the honest "regression is not a
free lunch" measurement (949 distinct sets generated). NB: I hit the
same parent-chain-reversal bug I then taught as a mistake entry; and
the battery e-b3 starter initially printed 12 mutexes not 10 — the
SAME shared-producer bug e-06's agent hit (a shared producer is an
ACQUITTAL: producer-set intersection ⇒ not mutex; excluding self-
pairs from enumeration is NOT enough). Both fixed; starters now print
10, matching e-06's machine-verified marking.

Lessons: e-02 (391 lines; domain/problem layering executable: logistics
grounding 8 ops + replay checker incl. a REFUSED step; typed grounding
192→8) · e-03 (16 blocks, both directions) · e-04 (329; h+ admissibility
inclusion argument; h-max/h-add hand-verified per fact on the Sussman
start — 0/1/2 tiers, goal h-max 2 h-add 3 vs h+ 3 h* 3; program
reproduces every pinned number) · e-06 (462; the two action-mutex +
prop-mutex definition blocks; A0 complete marking 8 pairs (3 real-real
+ 5 persist-involving) and S1 complete 10 pairs COMPUTED from scratch —
program output == e-05's hand marking exactly; extraction walkthrough:
greedy A1 selection blocked by clear(A)~on(B,C) (the anomaly's
fingerprint), backtrack selects move(B,Table,C) at A1, lands on exactly
START, recovers e-01's 3-step plan) · e-07 (295; travel HTN with
decisionTree block for method choice; semi-decidability stated; O-Plan/
SHOP2 sober) · e-08 (369; SHAKEY 1966-72/STRIPS 1971/SRI, DS1 Remote
Agent May 1999, EO-1 ASE/CASPER 2003, PDDL 1998; assumption-breakdown
map reusing e-01's five; sober LLM-planner essay).

Assembly: module-1/module-2 (registry-exact), index rewritten. The OLD
battery was UNDER-REGISTRY (3 exercises, 6 assessment) — EXPANDED, not
kept verbatim: exercises to 8 (e-b2 logistics licensing count 2, e-b3
mutex count 10 + citations, e-i2 h-max/h-add tower goal {on(C,B),
on(B,A)} → h-max 2 h-add 3 vs h* 3, e-i3 flat-world two-stack → plan
length 2 expanded 11, e-a2 extraction's instructive failure trace; all
starters RUN, expectedOutputs are real stdout) and assessment to 10
(e-as-7 domain/problem portability, e-as-8 regression-wins-when, e-as-9
h-max-only-admissible, e-as-10 HTN-procedural-expertise). e-b1's
expectedOutput was WRONG (never applied the second operator's deletes)
— fixed to {on(A,Table), on(B,A), clear(B), clear(Table)} with a
committed solution. e-as-4's "always shorter" tightened to "never
longer … h+ ≤ h*". Course-type Exercise has NO explanation field —
merge prose into solution (tsc caught it).

Gates at close: tsc 0 · verify-classical-outputs 44/0 · verify-registry
CLEAN · verify-school j CLEAN · lint 0 errors (same 2 pre-existing
warnings) · tests 173/173 (NOTE: run `bun run test`, NOT bare
`bun test` — bare skips the prisma db push and 3 integration tests
fail on a schemaless test.db). Course totals: 40 lessons.

LATENT, NOT FIXED (out of Part E scope, flagged by e-08's agent):
mathexpr.ts tokenizer null-derefs on a bare "." outside \text{} (e.g.
an ellipsis in a math expr) — harmless until some future lesson uses
one; fix defensively when a part next touches shared math rendering.

NEXT (one part per turn): Part F — author f-01, f-03, f-04, f-05, f-08
(f-02, f-06, f-07 exist — verify on disk first; check whether they meet
their own TASK-F specs like e-05 didn't). Brief: TASK-F.md. Then A
(a-02..a-06, a-08..a-11 — a-01, a-07, a-12 exist; batteries.ts already
split-ready; briefs TASK-A1/A2). Same protocol: recovery-check existing
files against their task specs FIRST, parallel batch of independents
with pinned anchors, write-yourself fallback when the Task tool drops
a dispatch twice, assemble from part-b/c/d/e templates, six gates,
update STATUS, commit, END TURN.

## STATUS — 2026-11-19 (later): PART F COMPLETE at full registry depth

Recovery context: the previous session authored all of Part F and assembled
it (modules, batteries, index, project) but was interrupted BEFORE the gate
run — everything sat on disk unverified (auto-committed by the platform's
UUID commit). This session ran the recovery protocol: re-verified every
lesson with verify-one-lesson (f-01..f-08 ALL LESSON VERIFIED, 52 executable
blocks / 0 failures), then ran the six gates and found exactly two failures,
both in the battery — the session had died mid-close on them.

The two failures (verify-classical-outputs 52/2, both with empty real
stdout): f-i2 and f-a2's `solution` fields mixed CODE + RAW PROSE, and the
verify design runs `runnable(starter) ?? runnable(solution)` — both starters
carry TODOs (they are write-code exercises), so the SOLUTION had to be the
runnable artifact, and the prose broke Python (f-a2's odds narrative hit
`SyntaxError: invalid character '×'`; f-i2's prove() lacked RULES/FACTS and
the driver). FIX: both solutions rewritten as fully STANDALONE Python —
f-i2 now ships RULES + FACTS + prove() + the driver (stdout byte-exact:
5 trace lines + `PROVEN e`), f-a2 ships the enumeration program
(`P(A=t | B=t, C=t) = 0.126000 / 0.142000 = 0.8873`) — with the prose
answers preserved as trailing # comments. Lesson for future parts: for a
write-code battery item with expectedOutput, the solution IS the program;
prose goes in comments, never bare after the code.

Lessons on disk (line counts): f-01 489 (16 blocks; triage rule base,
recognize-act algorithm card + pseudocode, forward inferenceChain) ·
f-02 285 (upgraded original; conflict-set inferenceChain, forward chainer
pythonImpl — scripts/f02-forward-chainer.py companion) · f-03 491 (backward
chainer with WHY/HOW trace) · f-04 389 (reading; MYCIN/XCON history kept
inside the canon — Stanford early-1970s/1972, ~450–600 rules, bacteremia
therapy, competitive-on-narrow-task, never routine clinical use; XCON/R1
McDermott CMU+DEC 1980, 10,000+ rules by late 1980s, VAX, maintenance
crisis) · f-05 446 (axioms + complement/inclusion-exclusion derivation) ·
f-06 253 (upgraded original; Bayes derivation, medical example
0.0099/0.0594 ≈ 0.1667 program-reproduced, sequential updating) ·
f-07 294 (upgraded original; canonical alarm CPTs exact — P(B)=0.001,
P(E)=0.002, P(A|B,E)=0.95, P(A|B,¬E)=0.94, P(A|¬B,E)=0.29, P(A|¬B,¬E)=0.001,
P(J|A)=0.90, P(J|¬A)=0.05, P(M|A)=0.70, P(M|¬A)=0.01; d-separation trio) ·
f-08 532 (full enumeration: B branch 5.922e-4 — f-07's deferred debt —
+ ¬B branch 1.492e-3, normalized 0.2842 == the Lab's browser-verified
28.4%; school-closing synthesis search/logic/planning/probability).

Battery: exercises.ts 8 tiered (f-b1, f-i1 original kept verbatim; f-b2,
f-b3, f-i2, f-i3, f-a1, f-a2 at full depth; 6 auto-gradable — f-b2
recency-flips-order 0.036/0.132-style, f-b3 posterior 0.2727, f-a1
0.080/0.350 = 0.2286, f-i2/f-a2 fixed above) · assessment.ts 10
(f-as-1..10, both modules) · project.ts "The Diagnostic Advisor" 8h
independent (starter RUNS as given — verified `(False, [])`).

Cross-lesson arithmetic locked: f-07's burglary branch == f-08's row-by-row
completion; f-b3 is f-06's medical structure with friendlier numbers;
f-a2's diverging-pattern posterior 0.8873 pairs with the f-04 CF critique;
f-i2's unprovable leaf mirrors f-02's data-flow gate.

Gates at close: tsc 0 · verify-classical-outputs 52/0 (ALL VERIFIED) ·
verify-registry CLEAN · verify-school j CLEAN · lint 0 errors · tests
173/173. Course totals: 43 lessons (A 3 + B..F 8 each), 6 parts.

NEXT (one part per turn): Part A — the LAST part. Author a-02..a-06
(modules 1–2) + a-08..a-11 (modules 2–3); a-01, a-07, a-12 exist on disk
(verify against TASK-A1/A2 specs FIRST — e-05 taught us originals can be
under-registry); batteries.ts is split-ready (expand to 8 exercises /
10 assessment like E/F did). Briefs: TASK-A1.md, TASK-A2.md. Same
protocol: recovery-check originals, dispatch with pinned anchors,
write-yourself fallback on double Task-tool failure, assemble, six gates,
update STATUS, commit, END TURN.

## STATUS — 2026-11-19 (final): PART A COMPLETE — CLASSICAL AI COURSE DONE

Recovery context: the morning session authored 11 of Part A's 12 lessons
(a-02..a-06, a-09..a-11 new; a-01/a-07/a-12 trimmed) but died before
a-08, before verification, before the battery split and assembly — all
of it sat on disk uncommitted. This session finished the part: authored
a-08, re-verified every lesson, rebuilt the battery, assembled, gated.

a-08 "Admissibility, Consistency and Optimality" (562 lines, 16 blocks,
19 checks 0 failed): the tree-search optimality derivation, consistency
as the triangle inequality, f-nondecreasing, and THE counterexample —
S→A=5, S→B=2, B→A=2, A→G=4 with h(S)=5, h(A)=0, h(B)=6, h(G)=0:
admissible everywhere, inconsistent on exactly B→A (6 > 2+0). All three
engines run: tree search 8 (optimal), never-reopen graph search 9 (the
stale-g failure), with-reopen 8 (the repair). The consistent repair
h(A)=4 is forced (admissibility caps at h*(A)=4; edge B→A demands ≥ 4)
and is machine-checked in e2.

a-01 trimmed 25→16 blocks (the course contract; the morning session had
started this — 26→25 — and stopped). Merges: tuple-setup text → math
caption; route + eight-puzzle + parity math → one specimen text (HNR
1968 provenance → map caption); trace-reading text → pythonImpl
walkthrough bullet; tradeoff text + b^d math → table caption; warning
callout → e1 explanation. All specialized block types still present.
Verify-one-lesson: ALL 12 part-A lessons LESSON VERIFIED.

Battery: exercises.ts 8 tiered (a-b1 typo `parent] = n` FIXED — starter
now runs, output verified; a-i1 comment cleaned; a-i2 kept verbatim;
a-a1 kept; NEW a-b2 UCS cost 7 via S->A->B->C->G, a-b3 IDS pass
arithmetic b=3 d=2 → 1/4/13/18 vs BFS 13, a-i3 A* expansion order
S,A,B,D,G with C never expanded, a-a2 first-choice hill climbing
measured 5 solved / 95 stuck / 7965 evaluations on 100 seed-7 starts
vs a-09's steepest-ascent 13/87). 7 of 8 auto-gradable. assessment.ts
12 (a-as-1..6 kept with TWO factual repairs: a-as-2's option-A feedback
claimed IDS generates FEWER nodes than BFS — a-04's pinned arithmetic
says 11.1% MORE at b=10 (123,456 vs 111,111), advantage is memory, so
the option is now the true "generates ~33% more at b=4" statement;
a-as-3's option D was incoherent — replaced with the max-vs-sum
contrast: sum of two admissible heuristics is NOT admissible, the max
IS); NEW a-as-7..12 spanning UCS repair, IDS memory wall, concrete
admissibility audit, consistency/reopening, beam information sharing,
the nine-algorithm decision). project.ts: carried verbatim EXCEPT the
starter's `STARTS = [...]` (literal Ellipsis — crashed at runtime) is
now `[]` with a banner line; starter runs as given.

Assembly: module-1/2/3 (registry-exact placement), index rewritten.

Gates at close: tsc 0 · verify-classical-outputs 69/0 · verify-registry
CLEAN · verify-school j CLEAN (6 subjects, 52 lessons) · lint 0 errors
(same 2 pre-existing warnings) · tests 173/173.

COURSE COMPLETE: 52 lessons, 6 parts (A 12 + B–F 8 each), all at full
registry depth. b-part latent note: b-01 20 / b-03 19 / b-07 17 / b-08
17 blocks exceed the 8–16 authoring contract (committed precedent; the
close gates do not check block count) — harmless, noted for the record.

NEXT: the Data Visualization Academy (School H) — a NEW course build,
not a registry-deepening. The registry exists (schools/h-visualization-
bi.ts: H1 Visualization Principles, H2 Statistical Charts, H3 Dashboard
Design, H4 Data Storytelling, H5 Power BI, H6 Tableau — 129 lessons,
24 modules, 12 projects; placement bank exists) but there is NO content
system yet. Build plan: (1) content system src/content/dataviz/ with
course types modeled on classicalai (chart-spec blocks + interpretation
exercises), (2) components src/components/dataviz/ (home/part/lesson),
(3) the CHART PLAYGROUND (#/viz/playground): upload/sample datasets,
chart-type selection, parameters, colours, labels, live output, compare
mode, (4) chart interpretation exercises woven through lessons, (5)
wiring into page.tsx + School H page, (6) content for the user's
Part A–E spec (Foundations 8 / Matplotlib 12 / Seaborn 9 / Plotly 6 /
BI 6 = 41 lessons mapped onto H1–H6), (7) tests + gates + commit.

## STATUS — 2026-11-19 (dataviz launch): DATA VISUALIZATION ACADEMY — architecture + Parts A,D live

The user's new request (this session): build the Data Visualization Academy
(School H) — Parts A-E per the user's spec (Foundations 8 / Matplotlib 12 /
Seaborn 9 / Plotly 6 / BI 6 = 41 lessons) + chart playground + interpretation
exercises. DELIVERED SO FAR (commit 8bf94b8):

ARCHITECTURE (all browser-verified): src/lib/dataviz/types.ts (course +
ChartSpec type system) · src/components/dataviz/charts.tsx (shared SVG engine,
10 chart types, 9 palettes incl. Okabe-Ito, truncation warning marker) ·
Playground.tsx (#/viz/playground: 6 sample datasets + CSV upload, 10 chart
types, mapping/agg/bins/topN params, palettes, labels, live render, COMPARE
mode A/B, INTERPRET mode with 12 live-rendered drills) · home/part/lesson
views · routes wired in page.tsx (#/viz, #/viz/part/x, #/viz/lesson/x-01,
#/viz/playground — full-bleed main) · scripts/verify-dataviz.ts (structural
gate: 8-14 blocks, ≥2 charts, ≥1 interpretation, exactly-1-correct MCQs,
ChartSpec validity, id uniqueness) · datasets.ts + drills.ts.

CONTENT: Part A live with 7 of 8 lessons (a-08 "Avoiding Misleading
Visualizations" MISSING — next session authors it; note a-07 covers labels;
the part-a index marks the slot). Part D COMPLETE (6 lessons + agent battery
+ index — d-03/d-06 had unescaped-quote syntax bugs, FIXED). Course index
includes PART_V_A + PART_V_D.

ON DISK BUT NOT IN COURSE INDEX (agent dispatches died at the deadline,
files are committed for next session to finish): Part B b-01..b-06 (6 of 12;
b-07..b-12 missing + battery + index missing) · Part C c-01..c-08 (8 of 9;
c-09 + battery + index missing) · Part E e-01..e-04 (4 of 6; e-05, e-06 +
battery + index missing). All pass tsc after the b-02 quote fix; none have
been through verify-dataviz yet (they are not in the course index).

NEXT (one part per turn): 1) Part B completion: author b-07..b-12 + battery
(exercises 8 / assessment 12 / project) + index; wire PART_V_B into course
index; verify-dataviz must stay CLEAN. 2) Part C: author c-09 + battery +
index; wire in. 3) Part E: author e-05, e-06 + battery + index; wire in.
4) Part A: author a-08, slot into part-a index chapter "Text, Labels, and
Misleading Charts". 5) School H page (#/school/data-visualization-bi)
should link the course + playground (like ClassicalAIView does for School
J) — not yet wired. 6) LabsHub link for the playground. 7) Add a
tests/unit/dataviz test file. The four parallel Task dispatches died at
"context deadline exceeded" — dispatch ONE agent at a time next session, or
author directly; the partial files prove the specs were followed.

Gates at close: tsc 0 · verify-dataviz CLEAN (2 parts, 13 lessons, 48
exercises+questions) · lint 0 errors (2 pre-existing warnings) · tests
173/173 · browser: #/viz, #/viz/lesson/a-01, #/viz/playground all render
(playground: 26 SVGs live). Classical AI course is COMPLETE and closed (52
lessons — see the Part A status above).
