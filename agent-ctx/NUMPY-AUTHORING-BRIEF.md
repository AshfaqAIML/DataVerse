# NumPy Course — Part Authoring Brief (read me fully before writing a line)

You are authoring ONE part file of "NumPy: The Complete Course" for DataVerse
Academy: a complete, exhaustive NumPy course where **every function taught
gets a full reference card** and **every hard idea gets an interactive
visualization**, and **every output shown is machine-verified real**.

Your task ID and part letter are in your task prompt. You write exactly one
file: `src/content/numpy/part-<letter>.ts` (lowercase letter), replacing the
placeholder completely.

## 0. Read these files first (non-negotiable)

1. `src/lib/numpycourse/types.ts` — the content contract (Lesson, NumpyBlock,
   FunctionDocBlock, ArrayVizBlock, Exercise, MiniProject, NumpyPart).
2. `src/content/numpy/part-a.ts` — the EXEMPLAR part, fully authored and
   verified. Match its depth, tone, structure and quality exactly.
3. `src/lib/course/types.ts` — the base Block kinds you also use
   (text, heading, code, tryIt, visual, table, callout, steps).
4. `scripts/verify-numpy-outputs.ts` — the verifier you must satisfy.
5. `src/components/numpy/ArrayViz.tsx` — ONLY its top doc-comment and the
   mode prop shapes (explore / slice / reshape / axis / broadcast), so your
   arrayViz blocks fit the components. Do not modify it.

## 1. The verification environment (memorize)

- Code runs with `/home/z/my-project/.venv-numpy/bin/python` (Python 3.12,
  **numpy 2.0.2**) — the exact build the in-browser playground uses.
- The verifier imports ONLY the part file(s) you name (solo mode): a
  teammate's mid-write part file can never break your verification runs.
- Verify loop (from `/home/z/my-project`):
  1. `bun scripts/verify-numpy-outputs.ts --fix <LETTER>` — runs every block,
     fills real outputs into the file.
  2. Fix any code the verifier reports as crashing (it never invents fixes
     for crashes). Iterate until "Failed: 0".
  3. `bun scripts/verify-numpy-outputs.ts <LETTER>` — must print
     "All claimed outputs are real." Run it TWICE; both runs must be green
     (this catches nondeterministic outputs).
- You may test any snippet directly: `.venv-numpy/bin/python -I -c '...'`
  or heredoc a file and run it.

## 2. The AUTOFILL convention (the heart of authoring)

- Any output you do not want to hand-type is the exact double-quoted
  placeholder: `output: "AUTOFILL"` (code blocks),
  `exampleOutput: "AUTOFILL"` (functionDoc cards),
  `expectedOutput: "AUTOFILL"` (exercises).
- `--fix` replaces each placeholder with the real stdout, in file order.
- NEVER write the literal text `output: "AUTOFILL"` anywhere else: not in
  comments, not in prose, not in table cells — the fixer patches the FIRST
  textual occurrence and a stray match scrambles every fill after it.
  (Part A hit exactly this bug; its header comment now says "AUTOFILL
  placeholder" without the key prefix. Copy that header style.)
- Exercise `expectedOutput` may be OMITTED entirely for intentionally
  machine-dependent exercises (timing) — then there is no Check button.
  All other exercises must have one.
- Hand-written outputs are allowed but will be verified byte-for-byte;
  prefer AUTOFILL.

## 3. Hard rules (the verifier enforces these)

1. **Determinism**: every claimed output must be reproducible run-to-run on
   the same machine. FORBIDDEN in verified blocks: raw timings, memory
   addresses, `id()`, unseeded randomness, dict iteration order of Python
   objects with hash randomization (e.g. `set` iteration, `np.unique` on
   object arrays is fine since it sorts). Seeded `np.random.default_rng(0)`
   IS deterministic — allowed and encouraged in Part I only.
   Timing EXAMPLES: print stable facts (booleans vs a conservative
   threshold, best-of-3) like Part A does, or use a `lang: "text"` block.
2. **tryIt blocks** must run cleanly (exit 0) under the venv unless
   `expectError: true`. tryIt code may import only: numpy, time, math,
   random, statistics, itertools, functools, collections. Remember it also
   runs in a browser sandbox: no `input()` (a stub prints a notice and
   returns ""), no real file system except virtual paths under `/tmp`
   (np.save('/tmp/x.npy', a) works in both worlds) — avoid file I/O in
   tryIt outside Part J.
3. **expectError / starterExpectError / exampleExpectError** must be the
   EXACT final error line produced by numpy 2.0.2 (e.g.
   `ValueError: ...`). Run the code to get the real line; never guess.
4. **No `lang: "repl"` blocks.** Use `lang: "python"` code blocks with
   print() — they get AUTOFILLed. REPL transcripts cannot be auto-filled
   (the echoes live inside the code text) — so they are banned for parts B-J.
5. **functionDoc example** must be self-contained (include
   `import numpy as np` if it uses np) and runs cleanly, or crashes exactly
   as declared in exampleExpectError.
6. **arrayViz blocks** are display-only for the verifier, but structurally
   checked: explore/axis need `data`; slice needs `data` + `selections`
   (cells in range!); reshape needs flat `data` + `targets` whose sizes
   multiply to the data length; broadcast needs `presets` (2-D grids).
   The unit tests pin MINIMUM COUNTS per part — your task prompt states
   them; meet or exceed.
7. **Project starter** must run cleanly under the venv.
8. Lesson content minimums (unit-tested): blocks >= 5 per lesson,
   objectives >= 3, terms >= 3, mistakes >= 2, takeaways >= 3,
   quiz >= 2 questions, `why` >= 200 characters.
9. Every quiz question: 3-4 options, EXACTLY ONE correct, every option has
   meaningful feedback text, plus a takeaway explanation. The wrong options
   must be plausible (common misconceptions), not jokes.
10. Exercise ids: `<letter>-b1..b4` (beginner), `<letter>-i1..i4`
    (intermediate), `<letter>-a1..a4` (advanced) — 12 total, in this order
    in the file. Unique quiz ids: `<lessonslug>-q1..`, assessment:
    `<letter>-as-1..8`.
11. Part-level: 8 assessment questions, one mini project with
    brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable starter,
    concepts list, optional extension.
12. Language: English (US). No emojis. Inline markdown in prose is allowed:
    `code`, **bold**, *italic*.

## 4. Quality bar (what made Part A good — keep it)

- **Voice**: warm, precise, zero fluff. Talk to ONE learner. Every lesson
  opens with a plain-English grounding, not a spec sheet.
- **Progressive disclosure** inside every lesson: intuition (analogy,
  everyday example) -> concept -> code with verified output -> visualization
  or table -> practice (tryIt) -> wrap-up. Follow Part A's rhythm.
- **No fake output anywhere.** If you cannot verify it, don't claim it.
  Machine-dependent facts (install dialogs, timings) go in `lang: "text"`
  or `lang: "bash"` display blocks with a caption saying so.
- **Every function that names the part's topic gets a functionDoc card**
  (your task prompt lists a minimum; exceed it when natural). Cards must
  have: purpose (1 sentence) + purposeDetail (the why-paragraph),
  signature (real signature — check with
  `.venv-numpy/bin/python -I -c "import numpy as np; help(np.linspace)"`
  or `np.info`), params (ALL the important ones, honest types, examples),
  returns, a runnable example with `exampleOutput: "AUTOFILL"`, 1-3
  common mistakes (real beginner traps for THAT function), 2-4 related
  functions with one-line relations, 2-3 practical applications, optional
  notes (version differences, performance).
- **arrayViz usage** (see ArrayViz modes): use `explore` for anatomy
  moments, `slice` for indexing/slicing/fancy/boolean selections (cells =
  the selection's [row, col] pairs in visit order), `reshape` for
  fill-order teaching, `axis` for reductions/aggregations, `broadcast`
  for broadcasting (presets with real 2-D operand values). Captions teach.
- **Cross-references** use part/lesson slugs in prose ("Part G", "Lesson
  d-03") sparingly but accurately.
- Numbers in prose MUST match the verified outputs next to them.

## 5. How to write the file (practicalities)

- The file is large (Part A is ~1900 lines). Write it in 2-4 chunks:
  first `Write` the header + first lessons, ending with a sentinel comment
  `// __TAIL__` inside the lessons array; then `Edit` to replace the
  sentinel with the next chunk; repeat. Finish with exercises,
  assessment, project.
- Import: `import type { NumpyPart } from "@/lib/numpycourse/types";`
  Export const name: `PART_B` .. `PART_J` (uppercase letter).
- Template literals: python code with `${` would break the template
  string — python f-strings use `{x}` (safe); never write `${` in code.
- TypeScript must compile: `bunx tsc --noEmit` (run it; zero errors).
- ESLint must pass: `bunx eslint src/content/numpy/part-<letter>.ts`.

## 6. Definition of done (report all of these)

1. `bun scripts/verify-numpy-outputs.ts <LETTER>` run TWICE, both green
   ("All claimed outputs are real").
2. `bunx tsc --noEmit` clean.
3. `bunx eslint src/content/numpy/part-<letter>.ts` clean.
4. Lesson count matches the pinned syllabus exactly (the verifier checks).
5. functionDoc count and arrayViz count meet the minimums in your prompt.
6. All 12 exercises + 8 assessment questions + 1 project present.

Report back: line count, lessons, functionDoc count, arrayViz count,
exercises, verification totals (items checked / passed), and any deviations.
