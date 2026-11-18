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
