# DataVerse Academy — Complete Delivery

## What shipped

Three integrated systems, one Next.js app (single user-visible route, hash-routed):

1. **The Complete Python Programming Course** — 10 parts (A–J), 80 lessons from
   "never written a line of code" to advanced Python. Every lesson: objectives,
   motivation, teaching blocks (text/heading/code/tryIt/visual/table/callout/steps),
   runnable code with REAL machine-verified outputs, terminology, common mistakes,
   takeaways, and a 2-3 question quiz. Every part: 12 tiered exercises
   (beginner/intermediate/advanced) with solutions and auto-graded expected
   outputs, an 8-question assessment, and a mini project. In-browser Pyodide
   playground (local, offline — `public/vendor/pyodide/`) powers every example,
   try-it block and exercise.

2. **The Curriculum Registry & Learning-Path Engine** — 9 schools, 77 subjects,
   1,508 lessons, 4,920 exercises, 449 assessments, 126 projects, 1,720.5
   estimated hours. Typed registry data (no app-code coupling), a
   dependency-graph engine (readiness, path-to-goal, staged roadmaps, placement
   planning with supersede chains, next-actions, search), 770 authored
   placement questions (10 per subject), and an Academy UI: home hub, school
   catalogs, subject pages with the full curriculum tree and study tracking,
   two roadmaps (curated "Data Scientist" + auto-generated "Full Academy"),
   and a placement-test flow. Progress, waivers and placement scores persist
   to localStorage; the Python subject's progress is bridged from the
   interactive course store.

3. **The Complete SQL & PostgreSQL Course** — 10 parts (A–J), 62 lessons
   (~14 hours) that take an absolute beginner from "what is data?" to
   professional PostgreSQL: databases before syntax (Part A), psql and the
   engine itself (B), SELECT through set operations (C–G), text/number/date
   functions (H), window functions, views and indexes with live EXPLAIN (I),
   and a capstone (J): query optimization, transactions, normalization,
   designing a database from requirements, UPSERT/MERGE, jsonb/arrays.
   120 auto-graded exercises (12 per part, 4/4/4 tiers), 80 assessment
   questions, 136 lesson quizzes, 10 mini projects, and a 6-case-study
   track (30 auto-validated business questions). Six realistic sample
   databases (ShopSphere e-commerce, St. Marlowe hospital, Northgate
   university, Meridian Trust bank, Trailhead retail, HeliosWorks HR) power
   everything. Real PostgreSQL 18 runs in the learner's browser via PGlite
   (`public/vendor/pglite/`) — the SQL Lab (`#/sql/lab`), every lesson lab
   block and every exercise grade execute on the actual engine, offline.
   The course is registered in the academy via `AUTHORED_COURSES` (sql →
   `#/sql`).

## Non-negotiable quality gates (all green at delivery)

| Gate | Command | Result |
|---|---|---|
| SQL course outputs | `bun scripts/verify-sql-outputs.ts --part <a..j>` | 10/10 parts green — 6,424 checks, 0 failed: every claimed result, exercise solution and case-study answer re-executed on real PostgreSQL (PGlite); structure rules (ids, 4/4/4 tiers, 8-question assessments, quiz shapes) enforced |
| Course outputs (Python) | `bun scripts/verify-course-outputs.ts` | 585/585 checks pass — every claimed output re-produced by CPython |
| Course structure (Python) | `bun scripts/check-syntax.ts` | 10/10 parts parse |
| Registry rules | `bun scripts/verify-registry.ts` | CLEAN — no empty shells, DAG valid, roadmaps honest, 770 placement questions, engine smoke pass |
| Per-school gate | `bun scripts/verify-school.ts <letter>` | CLEAN for A–I |
| Types | `bunx tsc --noEmit` | exit 0 |
| Lint | `bun run lint` | exit 0 (0 errors) |
| Tests | `bun run test` | 112 pass, 0 fail |
| Build | `bun run build` | success (Next 16 standalone) |
| E2E (agent-browser) | production build on :3000 | SQL home (10 parts, 62/120/30 counters, zero "coming soon"), Part I + Part J pages (tabs, lesson lists), lesson i-01 with verified result tables, exercise auto-grade on i-b1 → "Correct — outputs match. Solved!", error path shows the real PG error with code 42601, SQL Lab executes a query on in-browser PostgreSQL 18 ("PostgreSQL 18 running locally in your browser"), case-study hub (6 cards), j-06 graduation lesson |

## The SQL course content contract (extensibility)

**Same discipline as the Python course: content is typed data, outputs are never hand-written.**

- `src/lib/sqlcourse/types.ts` — the content contract (Part/Lesson/Block/
  SqlExercise/QuizQuestion/MiniProject/CaseStudy + navigation helpers).
- Content lives in `src/content/sql/chapters/part-{a..j}.ts`; case studies in
  `src/content/sql/case-studies.ts`; dataset docs in `src/content/sql/datasets.ts`.
- `scripts/verify-sql-outputs.ts` is the no-fake-output gate: replays every
  lesson (sql blocks in order, lesson-scoped state, fresh dataset per lesson),
  executes every exercise solution, compares cell-for-cell, checks structure.
- `scripts/compute-part-results.ts` is the authoring accelerator: write blocks
  with `result: { columns: [], rows: [] }` / `expectError: "COMPUTE"`
  placeholders, run it, and the real results are written into the file.
- Determinism doctrine: verified SQL pins `DATE '2026-11-14'` instead of
  CURRENT_DATE; EXPLAIN ANALYZE blocks run with `TIMING OFF, SUMMARY OFF,
  BUFFERS OFF` so plans are byte-stable across runs; recursive CTEs must be
  bounded; verified outputs cap at 15 rows.

## The registry rule (extensibility contract)

**Adding a subject = adding data. Adding a lesson = adding data. Zero app-code changes.**

- Subjects live in `src/lib/curriculum/data/schools/<school>.ts` as typed
  `SubjectDef` entries authored through the DSL (`L/ch/mod/exam/proj`).
- Placement banks live in `src/lib/curriculum/data/placement/<school>.ts`
  (10 questions per subject, keyed by slug).
- `src/lib/curriculum/data/index.ts` aggregates everything, computes the
  manifest, and generates the "full-academy" roadmap from the dependency
  graph — it grows automatically.
- `scripts/verify-school.ts` embeds the cross-school prerequisite CONTRACT
  (exact slugs/codes/edges) so parallel authoring can never drift.
- Roadmaps: `src/lib/curriculum/data/roadmaps.ts` (curated) must include
  every hard prerequisite of every listed subject — `validateRegistry`
  enforces this (ROADMAP_PREREQ_MISSING / ORDER).
- A subject with fully-authored interactive content links via
  `AUTHORED_COURSES` in `src/lib/academy/student.ts` (python → `#/course`,
  sql → `#/sql`).

## Key architecture

- `src/lib/curriculum/{types,dsl,graph,engine,validate}.ts` — pure registry +
  planning logic, no I/O; generic over data.
- `src/lib/course/types.ts` — the Python course content contract; content lives in
  `src/content/python/part-{a..j}.ts`.
- `src/lib/sqlcourse/{types,progress}.ts` — the SQL course contract + progress
  store; `src/lib/sql-lab/useSqlEngine.ts` drives the PGlite worker
  (`public/workers/pg-runner.js`) for labs, exercises and case studies.
- `src/lib/academy/state.ts` — zustand + localStorage (placement scores,
  waivers, per-lesson study marks); `student.ts` bridges it (and the course
  progress) into the engine's `StudentState`.
- `src/app/page.tsx` — the hash router: `#/` academy, `#/school/<slug>`,
  `#/subject/<slug>`, `#/roadmap`, `#/placement[/slug|?goal=]`, `#/course`,
  `#/part/<A-J>`, `#/lesson/<slug>`, `#/playground`, and the SQL surface:
  `#/sql`, `#/sql/part/<A-J>`, `#/sql/lesson/<slug>`, `#/sql/lab`,
  `#/sql/cases`, `#/sql/case/<dataset>`.
- Placement thresholds: ≥90 → waived (dependents unlock, prereq chain
  subsumed), 75–89 → start at module 2, <75 → study normally.

## Running it

```bash
bun run build && bun .next/standalone/server.js   # production, port 3000
bun run dev                                        # development
```

## Authoring notes for future content

- Course lesson outputs are machine-verified — never hand-write an `output`
  field; run the verifier after editing any part.
- REPL transcripts (`lang: "repl"`) are executed statement-by-statement with
  REPL echo semantics by the verifier.
- Parts I and J were completed during delivery (assessments + mini projects);
  all 10 parts now pass syllabus, structure and output gates.
- Post-delivery hardening: `PythonPlayground` now surfaces the Pyodide
  worker's `engineError` (amber banner above the editor, code preserved) so a
  failed engine load can never look like a silent no-op. Re-verified: build,
  tsc, lint, all content gates, and a fresh live E2E golden path (placement
  100% → waiver → course → exercise auto-grade "Output matches — solved!" →
  assessment 8/8 → mini project → playground execution).
- SQL authoring workflow (how parts H, I and J were completed): draft queries
  as pre-flight probes → author the part with `result`/`expected`/
  `expectError: "COMPUTE"` placeholders → `bun scripts/compute-part-results.ts
  <letter>` writes the real results → `bun scripts/verify-sql-outputs.ts
  --part <letter>` until `Failed: 0` → `bunx tsc --noEmit`. Structural flags
  the verifier enforces: `ordered` must be EXPLICITLY true/false on every
  sql-mode exercise (true only when the prompt demands row order AND the
  solution has ORDER BY AND the result is multi-row); `sampleTables` must
  list tables that exist in the exercise's dataset (scratch tables the
  solution builds do not belong there); exercise prompts ≥ 200 chars and
  must state the expected columns and their order.
