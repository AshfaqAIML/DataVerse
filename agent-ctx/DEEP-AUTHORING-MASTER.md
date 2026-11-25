# DEEP LEARNING — AUTHORING MASTER BRIEF (School G)

The law for authoring "Deep Learning: The Complete Course" (School G's flagship
interactive course). Read this before writing anything. The registry subject
files under `src/lib/curriculum/data/schools/g-deep-learning-ai.ts` (each
subject's modules and lesson titles) are the source of truth for what a part
must cover; this file pins everything else.

## Course identity

- Course slug: `deep-learning`; hash routes `#/dl`, `#/dl/part/<A..H>`,
  `#/dl/lesson/<dl-01>`, `#/dl/playground`. Lesson slugs are `dl-01`, `dl-02`,
  … continuing across parts (the course's own numbering).
- Title: **Deep Learning: The Complete Course**; subtitle: "From one artificial
  neuron to transformers and deployment — every layer earned, none assumed".
- Audience: learners who finished the ML course (or equivalent): comfortable
  with Python, NumPy, loss functions and gradient descent at the level of
  School F. Linear algebra (matmul shapes) and basic calculus (the derivative
  as a slope) are refreshed inline, never assumed cold.
- The school's registry promise: "From the first artificial neuron to modern
  attention architectures and deployment — the engine room of modern AI,
  taught without magic." The course delivers exactly that arc.

## Part map and subject bridges (the school is COMPLETE only when all 8 parts ship)

| Part | Title | Subject bridged (registry slug) | Lessons |
|---|---|---|---|
| A | The Artificial Neuron: Forward Passes by Hand | neural-networks | 6–8 |
| B | Backpropagation: The Chain Rule at Scale | backpropagation | 6–8 |
| C | Optimization: Training Deep Networks Honestly | deep-learning-optimization | 6–8 |
| D | PyTorch: The Professional's Tool | pytorch | 6–8 |
| E | Computer Vision: Convolutional Networks | computer-vision | 6–8 |
| F | NLP: Turning Text into Numbers | nlp | 6–8 |
| G | Transformers: Attention and Transfer Learning | transformers | 6–8 |
| H | Deployment: Shipping Neural Networks | model-deployment | 6–8 |

Bridging rule (honesty): a subject's `AUTHORED_COURSES` entry is added ONLY
when its part ships. The bridge lives in `src/lib/academy/student.ts`
(`dlSubjectBridge()`), mapping subject slug → `#/dl/part/<letter>` with the
part's live lesson count — the classical-ai pattern. Part H additionally adds
the end-of-course final exam and declares School G complete.

## The runtime law (the honest split)

- **Parts A–C run in the browser**: pure NumPy implementations (neurons,
  forward passes, backprop, optimizers, small training loops) execute on the
  SAME vendored Pyodide (numpy 2.0.2) the playground loads. Every tryIt and
  every auto-graded exercise runs in-browser.
- **Parts D–H teach PyTorch natively-verified**: PyTorch does not run in
  WebAssembly browsers, so torch code blocks are executed by the verifier on
  a REAL pinned CPU build (`.venv-dl`, torch pinned, seeded) and their outputs
  pasted verbatim — the lesson text says so plainly. In-browser tryIt and
  auto-graded exercises for those parts stay NumPy (from-scratch convolutions,
  attention, embeddings — genuinely runnable and graded in the browser), while
  torch examples carry a "verified natively on PyTorch <version>" label.
- Never claim the browser runs torch. Never hand-write a torch output.

## Content contract

- Types: `src/lib/dlcourse/types.ts` re-exports the base course model
  (`src/lib/course/types.ts`) and extends it with:
  1. `apiDoc` — the PyTorch/torch-API reference card (same shape as the ML
     estimatorDoc: category, purpose, signature, params, returns, verified
     example + output, mistakes, related, applications, limitations).
  2. `math` — displayed formula + symbol-by-symbol walkthrough (same as ML).
  3. `nnViz` — interactive neural demos rendered by
     `src/components/deeplearning/DLViz.tsx`, pure client-side math in
     `src/lib/dlcourse/vizlogic.ts` (unit-tested): `forward` (the editable
     2-3-1 forward-pass tracer), `activation` (function + derivative
     explorer), `descent` (the gradient-stepper with lr/paths on a bowl and a
     bumpy surface), and later parts add `backprop` (chain-rule stepper),
     `conv` (kernel explorer), `attention` (matrix heatmap).
- Lesson slugs `dl-NN`, exercise ids `dl-NN-e1..e12` (4 per tier),
  quiz ids `dl-NN-q1..`, assessment ids `dl-as-1..8`, project id `dl-proj`.
- Block kinds: text / heading / code / tryIt / visual / table / callout /
  steps + apiDoc / math / nnViz. Python blocks declare REAL stdout from the
  pinned runner. `visual` blocks are ASCII diagrams (networks drawn as
  brackets/columns); `table` blocks carry real numbers.
- Voice: everyday scene first, then name the idea, then the math, then the
  code. Numbers small enough to check by hand (a 2-3-1 network the learner
  traces twice: once by hand, once in NumPy). One spine dataset for the early
  parts: 12 students (study hours, sleep hours → passed), small enough to see
  whole, reused from the neuron through the first trained network. Parts E/G
  introduce a tiny 8×8 image set and a 40-sentence corpus, both as NumPy
  arrays the browser can hold.
- Prerequisites: each lesson lists its predecessor (the spine).

## Verification (the no-fake-output law)

Every python block's `output` is produced by actually running the snippet
with the pinned runner (`.venv-dl/bin/python`, numpy 2.0.2; torch added at
Part D) and pasting stdout verbatim; `expectError` blocks carry the genuine
final error line; numbers quoted in prose must come from a run.
`bun scripts/verify-dl-outputs.ts [--part a] [--fix]` must report Failed: 0
before any commit. Determinism: pin seeds (`np.random.default_rng(42)`),
no timings/addresses; rounded prints.

## Wiring (in place after the launch session — do not redo)

- `src/lib/dlcourse/{types,progress,vizlogic}.ts` — contract, localStorage
  store (key `dataverse-dl-course-progress-v1`), and the pure viz math.
- `src/components/deeplearning/{home,part,lesson,quiz,blocks,DLViz,
  playground-page}.tsx` — views.
- `src/app/page.tsx` — `#/dl` routes wired like `#/ml`.
- `src/app/globals.css` — `--color-hue-dl: var(--dv-viz-7)` (matches School
  G's catalog color, "deep blue for deep learning").
- `scripts/verify-dl-outputs.ts` — the honesty gate.

## Session protocol (how to continue the serial completion)

1. Pick the next unshipped part letter (B after A, then C…H in order).
2. Read the registry subject's modules/lessons (g-deep-learning-ai.ts) and
   this brief's part map; author `src/content/deeplearning/part-<x>.ts`
   (fragments + part shell if large).
3. Compute every number first (scripts/tmp/), then write.
4. Add the part to `src/content/deeplearning/index.ts`, run the verifier,
   run the gates (tsc, lint, tests, build), spot-check `#/dl/part/<X>` live,
   add the subject bridge entry, commit.
5. Part H additionally: author the final exam, add the exam view + route,
   and declare School G complete only when all 8 subjects are bridged and
   every gate is green.
