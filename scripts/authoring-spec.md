# Python Course Authoring Spec (BINDING)

You are authoring one Part of "The Complete Python Programming Course" for
DataVerse Academy. The target student has NEVER written a line of code.
Content quality is the single highest requirement: every lesson must be a
complete teaching experience. No placeholders, no shallow summaries, no
fake outputs.

## Read these files completely BEFORE writing anything

1. `src/lib/course/types.ts` — the content model (Part, Lesson, Block,
   Exercise, QuizQuestion, MiniProject). Your file must type-check against it.
2. `src/content/python/part-a.ts` — the GOLD STANDARD part already shipped.
   Match its depth, structure, voice, and density exactly. Your part is the
   continuation of this course.
3. `scripts/verify-course-outputs.ts` — the verifier that will execute every
   code block you write and compare against your claimed output.

## What you produce

One file: `src/content/python/part-<letter>.ts` (lowercase letter), exporting
`export const PART_<LETTER>: Part` — replacing the stub that is there now.
Do NOT touch any other file. Not index.ts, not the verifier, not components.
Other agents are authoring the other parts in parallel.

## Lesson structure (every lesson, no exceptions)

- `slug`: exact slug from your task brief (e.g. "d-03").
- `title`: exact title from your task brief.
- `minutes`: 10–20 (honest reading time).
- `summary`: 1–2 sentences for lesson lists.
- `kind`: "concept" | "coding" | "setup".
- `objectives`: 3–5 things the learner will be able to DO.
- `why`: >= 200 characters of concrete motivation.
- `blocks`: 9–16 blocks in progressive-disclosure order:
  everyday analogy -> conceptual explanation -> deeper details. Required mix:
  at least 2 `code` blocks with real output, at least 1 `tryIt`, at least
  1 `visual` (ASCII diagram) or `table`, plus `text`/`heading`/`callout`/
  `steps` as appropriate. Look at Part A for the rhythm.
- `terms`: 3–5 new terms with definitions.
- `mistakes`: 2–4 real beginner mistakes, each with why + fix.
- `takeaways`: 3–5 memorable sentences.
- `quiz`: 2–3 questions, ids `<slug>-q1`.., 3–4 options each, EXACTLY ONE
  correct, every option has feedback, plus a takeaway `explanation`.

Inline text fields support a tiny markdown: `code`, **bold**, *italic*.
Use them exactly like Part A does. No other markdown (no headings, no lists
inside text — use the dedicated block kinds).

## Code blocks — the no-fake-output rule (VERIFIED)

Every `code` block with lang "python" (the default) MUST declare its REAL
output (produced by actually running the code with python3) or an
`expectError` string. The verifier executes every block:

- `{ kind: "code", code, output, explain: [...] }` — output must match
  python3 stdout EXACTLY (trailing whitespace per line is trimmed).
- Deliberate crashes: add `expectError: "NameError: name 'x' is not defined"`
  (the exact final error line) and NO output field.
- REPL transcripts: `lang: "repl"`, code contains `>>> statement` lines with
  Python's echoed answers inline below them (see part-a.ts a-06).
- `lang: "bash"` / `lang: "text"` blocks are display-only (never executed):
  use them for terminal sessions and machine-dependent output (versions,
  timings, pip installs).

**How to get real outputs**: run the code yourself, e.g.
`python3 - <<'EOF' ... EOF`, and paste the actual output. NEVER guess an
output. Then the verifier proves it:
`cd /home/z/my-project && bun scripts/verify-course-outputs.ts <LETTER>`
must end with `Failed: 0`. Iterate until it does.

Python version: 3.12 (python3 on this machine). Only stdlib. Determinism:
no wall-clock, no unseeded randomness, no network, no input() in executed
blocks. If you need sample data, embed it (lists/dicts/strings).

## tryIt blocks — must run in the BROWSER too

The `code` of a tryIt runs in an in-browser Pyodide playground:

- Pure computation only: no input(), no network, no threads.
- File I/O ONLY with /tmp paths (Part G): Pyodide's virtual FS supports it,
  and the verifier's python3 does too.
- Provide a `task` and usually a `hint`.
- For debugging-practice tryIts you may set `expectError: true`.

## Exercises (12 per part)

- Exactly 4 beginner (`<letter>-b1`..`<letter>-b4`), 4 intermediate
  (`<letter>-i1`..`<letter>-i4`), 4 advanced (`<letter>-a1`..`<letter>-a4`).
- Every exercise: `tier`, `title`, `prompt` (>= 120 chars, self-contained),
  `hint`, `starter` (runnable scaffold with TODO comments where fitting),
  `solution` (complete working program), `expectedOutput` (the EXACT stdout
  of running `solution` — verifier proves it), `concepts` (2–4 badges).
- Solutions must be clean, idiomatic, commented-where-needed Python using
  ONLY what the course has taught so far (your part and earlier parts).

## Assessment (8 questions)

- ids `<letter>-as-1` .. `<letter>-as-8`, exactly one correct option each,
  feedback on every option, explanation after answering.
- Cover the whole part proportionally; include at least 2 "predict the
  output / trace this code" questions.

## Mini project

- `title`, `brief` (>= 200 chars), `requirements` (5–8 concrete, checkable
  items), `steps` (5–8 guided steps, each one sentence with a concrete
  action), `starter` (scaffolded file with TODO comments), `concepts`,
  `extension` (stretch goal).
- The project must be buildable in the browser playground (same constraints
  as tryIt) unless impossible — then note it in the starter comments.

## Writing method — MANDATORY (a single big Write WILL truncate)

Write the file in sequential chunks of at most 2–3 lessons per operation:

1. First `Write`: file header + `export const PART_X: Part = { ... lessons: [`
   + lessons 1–2 + `  ],\n};` (valid TypeScript, complete but partial).
2. Then `Edit` repeatedly: replace the unique trailing anchor

        },
      ],
    };

   (end of last lesson + close of lessons array + close of export — it
   appears exactly once, at the end of the file) with: the next 2–3 lessons
   + the same anchor again.
3. The final Edit replaces the anchor with the last lessons + then:

        },
      ],

      exercises: [ ... 12 exercises ... ],
      assessment: [ ... 8 questions ... ],
      project: { ... },
    };

4. After EVERY chunk: confirm the file is growing correctly, e.g.
   `grep -c 'slug: "' src/content/python/part-<x>.ts` equals 2x lessons so
   far (slug appears once per lesson; also lesson quiz ids contain the slug
   but in a different format), and `bun -e 'import("./src/content/python/part-<x>.ts").then(m => console.log(m.PART_<X>.lessons.length))'`
   prints the expected count. If a Write/Edit got truncated, FIX IT before
   continuing (re-append the missing piece).

5. Verify: `cd /home/z/my-project && bun scripts/verify-course-outputs.ts <LETTER>`
   -> must print `Failed: 0`. Then `bun run lint` -> clean.
   Then confirm counts: lessons = the number in your brief, exercises = 12,
   assessment = 8.

## Voice

- Second person, warm but precise. Teach, never lecture down.
- Everyday analogies first, terms after the idea lands.
- Concrete numbers everywhere. No filler sentences, no repeated boilerplate
  across lessons, no emojis.

## Report back (your final message)

- Part letter, lessons authored (count), exercises count, assessment count
- Verifier output: blocks checked / passed / failed (must be 0 failed)
- Lint result
- Any content decisions or deviations worth knowing
