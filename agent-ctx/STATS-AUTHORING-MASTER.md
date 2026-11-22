# STATISTICS COURSE — MASTER AUTHORING BRIEF (read first, in full)

You are authoring part of **"Statistics for Data Science"** (`#/stats`), the School C interactive
course of DataVerse Academy (`/home/z/my-project`). The course subtitle is its law:
*from describing data to reasoning under uncertainty — for people who have nodded along too long.*
Your reader is a smart adult who has sat in meetings nodding at "statistically significant" and
"95% confident" without ever being able to say what those mean. Everything you write must make
statistics approachable, intuitive, visual and honest. This brief is the law; the verifier
enforces most of it mechanically.

## Read these files before writing anything

1. `src/lib/statscourse/types.ts` — THE content contract. Your file must typecheck against it.
2. `src/content/stats/part-c.ts` — lesson `sc-01` is the **reference exemplar** for structure,
   tone, depth and length (open with the soup-pot analogy and read the whole lesson). Match it.
   (Do not modify sc-01..sc-03 unless your brief says so.)
3. `src/lib/mathcourse/svgfig.ts` — static SVG figure builders you may call for figures.
4. `src/components/viz/stats-viz.tsx` — just the header comment: the ten interactive labs
   available to you (import nothing from it; labs are embedded by kind).
5. `scripts/verify-stats-outputs.ts` — the gate your part must pass. Read its SYLLABUS and
   CHAIN_RULES tables; your part brief pins the same rules lesson by lesson.

## The ten steps (every lesson, in this order — they are typed fields)

1. `analogy` — an everyday scene with NO statistics words, ≥120 chars, vivid and specific
   (soup pots, raffles, hospital waiting rooms, delivery scooters, airport security lines,
   coffee queues, election nights). Then a `bridge` sentence that connects the scene to
   today's idea.
2. `intuition` — 2-4 paragraphs, ≥150 chars each, ZERO statistical jargon. No symbols.
   This is the explanation you would give a smart friend at a bus stop.
3. `terminology` — 3-6 terms. Each: `term`, optional `symbol` (e.g. "μ", "σ", "p̂", "H₀"),
   `plain` (everyday words), `formal` (precise definition, short, no circularity).
   Now — and only now — the jargon.
4. `visuals` — 1-3 items: interactive labs `{ kind: "lab", lab: <StatLabKind>, title: "..." }`,
   function graphs `{ kind: "graph", spec: <GraphSpec> }`, or static figures
   `{ kind: "figure", spec: { svg, caption, alt } }` built with svgfig helpers.
   At least one interactive (lab or graph) per lesson.
5. `derivation` — derive the formula step by step, 3-8 steps. Each step: `do` (friendly
   sentence), `math` (one Unicode math line), optional `why` (why the move is legal).
   NO LEAPS. The `result` is the boxed conclusion. Derivations must be TRUE.
6. `examples` — 1-2 worked numerical examples. Steps + `answer`. Optionally a `check`
   (Python code + `output: "COMPUTE"`) verifying the same numbers.
7. `programming` — the idea as a real Python program: `intro` (≥100 chars), `code`
   (≥80 chars, complete, runnable, ≤ 20 lines), `output: "COMPUTE"` (NEVER hand-write it),
   `explanation` (≥ 2 bullets). Pure CPython 3, **stdlib only — NO numpy, NO pandas, NO scipy**
   (the browser runtime must be able to run the same code; `math`, `statistics`, `random`
   with fixed seeds, `fractions`, `itertools`, `collections` are fine). Deterministic:
   fixed seeds only, no clock, no input().
8. `practiceConnection` — where modern data work uses this. `title`, 2-3 `body` paragraphs,
   `usedBy` (named real things: A/B testing platforms, dashboards, election polling,
   quality control, clinical trials, spam filters, recommender evaluation, anomaly
   detection, margin-of-error reporting). Must be SPECIFIC and TRUE — say exactly how
   the idea is used there.
9. `exercises` — exactly 3 per lesson, one per tier: beginner / intermediate / advanced.
   `prompt` ≥100 chars (self-contained), optional `hint`, optional `starter` (Python,
   only for code-flavoured exercises), and a **detailed** `solution`: `approach` (≥60 chars,
   words before symbols), `steps`, `answer`, optional `check` (code + `output: "COMPUTE"`).
10. The solution IS step 10 — it lives inside every exercise, worked to the end.

Also required per lesson: `quiz` (exactly 3 questions, ids `<slug>-q1..q3`, 3-4 options,
`correctIndex`, explanation ≥60 chars, distractors that encode REAL misconceptions),
`misconceptions` (2-4: myth / why it feels true / reality), `takeaways` (3-5 memorable
sentences), `objectives` (3-5), `summary` (≥60 chars), `minutes` (20-60; aim 30-40).

## Unicode math, not LaTeX

Write math lines in Unicode: `× ÷ − ± ² ³ √ π μ σ p̂ θ ∞ ≤ ≥ ≠ → ≈ ∑ ∫ λ H₀ H₁ x̄`.
Superscripts: x², xⁿ, 10⁻². Subscripts for hypotheses: H₀, H₁. No `$...$`, no `\frac`.

## The labs (StatLabKind) — use the ones your part brief assigns

`histogram` (bins, count/density, mean & median markers) · `boxplot` (five-number summary,
draggable points) · `distribution` (pmf/pdf + cdf of six named distributions) ·
`normal` (μ, σ, shaded probability, 68-95-99.7) · `sampling` (population → sample means,
the CLT live) · `confidence` (many intervals; coverage vs nominal level) ·
`hypothesis` (z/t test built from its parts; p-value logic) ·
`correlation` (Pearson r on points you can drag away) ·
`regression` (OLS line, residuals, literal squared residuals) ·
`probability` (coin/die/urn experiments; empirical → theory).
Labs take no config; embed as `{ kind: "lab", lab: "normal", title: "..." }`.

## Graph expressions (GraphSpec)

Expressions are parsed by `src/lib/mathcourse/expr.ts`. Syntax: variable `x`, parameters
you declare in `spec.params` (name/label/min/max/step/initial), operators `+ - * / % **`
(`**` for powers — NEVER `^`), functions: sin cos tan asin acos atan atan2 sinh cosh tanh
exp ln log log10 log2 sqrt abs floor ceil round sign min max pow, constants pi e tau.
Useful for statistics: `exp(-((x - mu)**2) / (2*sigma**2))` (normal curve), running means.
Keep the view honest: set xMin/xMax/yMin/yMax so the interesting behaviour is visible.

## Static figures (svgfig)

Import from `@/lib/mathcourse/svgfig`. Available: `numberline({min,max,ticks?,marks?,shade?})`,
`fractionPie(num,den,{captionValue?})`, `barModel([{value,label,color?,caption?}])`,
`areaGrid(rows,cols,shadeRows,shadeCols,{labels?})`, `rightTriangle({a?,b?,c?,angleLabel?})`,
`balanceScale(left,right,balanced?)`, `venn([{label,x,y,r,color}],caption?)`,
`coordFigure({xMin,xMax,yMin,yMax,segments?,points?})`, `flowDiagram(steps,{direction?})`.
Each returns an SVG string. Wrap as `{ kind: "figure", spec: { svg: ..., caption: "...",
alt: "accessible description" } }`.

## Output discipline — the no-fake-output law

- Every Python output field is the literal string `"COMPUTE"` at authoring time:
  `output: "COMPUTE"`. Never hand-write a real output. Never leave COMPUTE in at the end.
- Compute them with: `cd /home/z/my-project && bun scripts/verify-stats-outputs.ts --part <X> --fix`
  (runs CPython, rewrites placeholders in document order).
- Then verify: `bun scripts/verify-stats-outputs.ts --part <X>` — must report `Failed: 0`.
- Field order inside a lesson MUST be: analogy, intuition, terminology, visuals, derivation,
  examples, programming, practiceConnection, exercises, quiz, misconceptions, takeaways —
  the --fix placeholder replacement walks the file in that order.
- If a snippet crashes, fix the Python and re-run --fix.

## Prerequisites (typed field, verified)

Your part brief pins the exact prerequisite list for every lesson. Two universal rules:
- **Spine rule:** lesson i in a part must include lesson i-1 of the same part (for i ≥ 1).
- **Pinned chains:** the first lesson of each part depends on the previous part's last
  lesson; a few cross-part pins exist — all listed in your brief.
- Never invent other prerequisites beyond what the brief pins + your part's spine.

## Verification workflow (your definition of done)

```bash
cd /home/z/my-project
bun scripts/verify-stats-outputs.ts --part <X> --fix      # fill outputs
bun scripts/verify-stats-outputs.ts --part <X>            # must be Failed: 0
bunx tsc --noEmit 2>&1 | grep "part-<x>"                 # must be EMPTY (own file clean;
                                                          # teammates may be mid-write elsewhere —
                                                          # errors in other files are NOT yours)
bunx eslint src/content/stats/part-<x>.ts                 # must be clean
```

The verifier also checks syllabus completeness, all count bounds, quiz indices, exercise
tiers, the spine rule, pinned chains, and registry-subject coverage for your part.
`Failed: 0` is the gate.

## Tone

Write for a smart adult who has been burned by jargon. Warm, direct, concrete, honest about
limits. Never: "simply", "obviously", "clearly", "it is easy to see", "as you should recall".
Always show the numbers. Use realistic data-flavoured scenarios (delivery times, response
rates, conversion funnels, polling, server latency, hospital readmissions, A/B tests,
quality control). The course's moral spine: every number carries its uncertainty with it,
and honesty about what a number does NOT say is the skill being taught.

## Hard prohibitions

- No numpy / pandas / scipy / any non-stdlib import in course Python code.
- No hand-written outputs. No TODO / placeholder text anywhere in content strings.
- Do not modify: types.ts, engine.ts, progress.ts, diagnostic.ts, index.ts, any component,
  app code, the verifier, or other part files. Other agents are authoring the other parts
  in parallel.
- No invented claims about tools or methods. If you are not sure a practice uses the idea,
  do not claim it.
- Every `math:` line you write must be mathematically correct — check your arithmetic
  with Python before writing it into a derivation or solution.
- Match part-c.ts's density: each lesson runs long (its ten fields are all meaty), the
  way sc-01 does.
