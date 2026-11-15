# MATH COURSE — MASTER AUTHORING BRIEF (read first, in full)

You are authoring part of **"Mathematics for Data Science"**, the third interactive course of
DataVerse Academy (`/home/z/my-project`). The course exists for students who are **afraid of
mathematics**. Everything you write must make mathematics approachable, intuitive, visual and
practical. This brief is the law; the verifier enforces most of it mechanically.

## Read these files before writing anything

1. `src/lib/mathcourse/types.ts` — THE content contract. Your file must typecheck against it.
2. `src/content/math/part-a.ts` — lesson `a-01` is the **reference exemplar** for structure,
   tone, depth and length. Match it. (Do not modify it.)
3. `src/lib/mathcourse/svgfig.ts` — static SVG figure builders you may call for figures.
4. `src/components/math/plotframe.tsx` (just the exports) and `src/components/math/LabHost.tsx`
   — the 14 interactive labs available to you.
5. `scripts/verify-math-outputs.ts` — the gate your part must pass.

## The ten steps (every lesson, in this order — they are typed fields)

1. `analogy` — an everyday scene with NO math words, ≥120 chars, vivid and specific
   (elevators, recipes, GPS, gym weights, coffee shops, thermostats). Then a `bridge`
   sentence that connects the scene to today's idea.
2. `intuition` — 2-4 paragraphs, ≥150 chars each, ZERO mathematical jargon. No symbols.
   This is the explanation you would give a smart friend at a bus stop.
3. `terminology` — 3-6 terms. Each: `term`, optional `symbol`, `plain` (everyday words),
   `formal` (precise definition, short, no circularity). Now — and only now — the jargon.
4. `visuals` — 1-3 items. Use the interactive labs (`{ kind: "lab", lab: ... }`), function
   graphs (`{ kind: "graph", spec: ... }`), or static figures (`{ kind: "figure", spec: ... }`
   built with svgfig helpers). At least one interactive (lab or graph) per lesson.
5. `derivation` — derive the formula step by step, 3-8 steps. Each step: `do` (friendly
   sentence), `math` (one unicode math line), optional `why` (why the move is legal).
   NO LEAPS. The `result` is the boxed conclusion. Derivations must be mathematically TRUE.
6. `examples` — 1-2 worked numerical examples. Steps + `answer`. Optionally a `check`
   (Python code + `output: "COMPUTE"`) verifying the same numbers.
7. `programming` — the idea as a real Python program: `intro` (≥100 chars), `code`
   (≥80 chars, complete, runnable, ≤ 20 lines), `output: "COMPUTE"` (NEVER hand-write it),
   `explanation` (≥ 2 bullets). Pure CPython 3, **stdlib only — NO numpy, NO pandas**
   (the browser runtime has no numpy; `math`, `fractions`, `itertools` are fine).
   Deterministic: no randomness, no clock, no input().
8. `mlConnection` — where machine learning uses this. `title`, 2-3 `body` paragraphs,
   `usedBy` (named algorithms/models). Must be SPECIFIC and TRUE — name real things
   (linear regression, PCA, k-NN, softmax, cross-entropy, PageRank, Word2Vec, Adam,
   cosine similarity, decision trees) and say exactly how this math is used there.
9. `exercises` — exactly 3 per lesson, one per tier: beginner / intermediate / advanced.
   `prompt` ≥100 chars (self-contained), optional `hint`, optional `starter` (Python,
   only for code-flavoured exercises), and a **detailed** `solution`: `approach` (≥60 chars,
   words before symbols), `steps`, `answer`, optional `check` (code + `output: "COMPUTE"`).
10. The solution IS step 10 — it lives inside every exercise, worked to the end.

Also required per lesson: `quiz` (exactly 3 questions, 3-4 options, `correctIndex`,
explanation ≥60 chars, distractors that encode REAL misconceptions), `misconceptions`
(2-4: myth / why it feels true / reality), `takeaways` (3-5 memorable sentences),
`objectives` (3-5), `summary` (≥60 chars), `minutes` (20-60; aim 30-40).

## Unicode math, not LaTeX

Write math lines in Unicode: `× ÷ − ± ² ³ √ π θ ∞ ≤ ≥ ≠ → ≈ ∑ ∫ ∇ λ ‖v‖ a⁄b`.
Superscripts: x², x³, xⁿ, 10⁻². No `$...$`, no `\frac`.

## Graph expressions (GraphSpec)

Expressions are parsed by `src/lib/mathcourse/expr.ts`. Syntax: variable `x`, parameters
you declare in `spec.params` (name/label/min/max/step/initial), operators `+ - * / % **`
(`**` for powers — NEVER `^`), functions: sin cos tan asin acos atan atan2 sinh cosh tanh
exp ln log log10 log2 sqrt abs floor ceil round sign min max pow, constants pi e tau.
Keep the view honest: set xMin/xMax/yMin/yMax so the interesting behaviour is visible.

## Static figures (svgfig)

Import from `@/lib/mathcourse/svgfig`. Available: `numberline({min,max,ticks?,marks?,shade?})`,
`fractionPie(num,den,{captionValue?})`, `barModel([{value,label,color?,caption?}])`,
`areaGrid(rows,cols,shadeRows,shadeCols,{labels?})`, `rightTriangle({a?,b?,c?,angleLabel?})`,
`balanceScale(left,right,balanced?)`, `venn([{label,x,y,r,color}],caption?)`,
`coordFigure({xMin,xMax,yMin,yMax,segments?,points?})`, `flowDiagram(steps,{direction?})`.
Each returns an SVG string. Wrap as `{ kind: "figure", spec: { svg: ..., caption: "...",
alt: "accessible description" } }`.

## Labs available (LabKind) — use the ones your part brief assigns

`number-line` `fraction-studio` `ratio-bars` `log-scale` `tangent` `riemann` `unit-circle`
`vector-board` `matrix-lab` `linear-system` `eigen` `gradient-descent` `sequence-terms`
`newton-step`. Labs take no config; embed as `{ kind: "lab", lab: "tangent", title: "..." }`.

## Output discipline — the no-fake-output law

- Every Python output field is the literal string `"COMPUTE"` at authoring time:
  `output: "COMPUTE"`. Never hand-write a real output. Never leave COMPUTE in at the end.
- Compute them with: `cd /home/z/my-project && bun scripts/verify-math-outputs.ts --part <X> --fix`
  (runs CPython, rewrites placeholders in document order).
- Then verify: `bun scripts/verify-math-outputs.ts --part <X>` — must report `Failed: 0`.
- Field order inside a lesson MUST be: analogy, intuition, terminology, visuals, derivation,
  examples, programming, mlConnection, exercises, quiz, misconceptions, takeaways —
  the --fix placeholder replacement walks the file in that order.
- If a snippet crashes, fix the Python and re-run --fix.

## Prerequisites (typed field, verified)

Your part brief pins the exact prerequisite list for every lesson. Two universal rules:
- **Spine rule:** lesson i in a part must include lesson i-1 of the same part (for i ≥ 1).
- **Pinned chains:** the first lesson of each part depends on the previous part's last
  lesson; a few cross-part pins exist (D needs parts of C) — all listed in your brief.
- Never invent other prerequisites beyond what the brief pins + your part's spine.

## Verification workflow (your definition of done)

```bash
cd /home/z/my-project
bun scripts/verify-math-outputs.ts --part <X> --fix      # fill outputs
bun scripts/verify-math-outputs.ts --part <X>            # must be Failed: 0
bunx tsc --noEmit 2>&1 | grep "part-<x>"                 # must be EMPTY (own file clean;
                                                          # teammates may be mid-write elsewhere —
                                                          # errors in other files are NOT yours)
bunx eslint src/content/math/part-<x>.ts                 # must be clean
```

The verifier also checks syllabus completeness, all count bounds, quiz indices, exercise
tiers, the spine rule, and pinned chains for your part. `Failed: 0` is the gate.

## Tone

Write for a smart adult who was badly taught math at school. Warm, direct, concrete.
Never: "simply", "obviously", "clearly", "it is easy to see", "as you should recall".
Always show the numbers. Use metric units, realistic data-flavoured scenarios
(server logs, sales ledgers, sensor readings, model errors, A/B tests).

## Hard prohibitions

- No numpy / pandas / any non-stdlib import in course Python code.
- No hand-written outputs. No TODO / placeholder text anywhere in content strings.
- Do not modify: types.ts, any component, app code, other part files, diagnostic.ts,
  part-a.ts beyond your assigned insertion point.
- No invented ML claims. If you are not sure a model uses the math, do not claim it.
- Every `math:` line you write must be mathematically correct — check your arithmetic
  with Python before writing it into a derivation or solution.
