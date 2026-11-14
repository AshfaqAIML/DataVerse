# DataVerse Academy — Complete Delivery

## What shipped

Two integrated systems, one Next.js app (single user-visible route, hash-routed):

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

## Non-negotiable quality gates (all green at delivery)

| Gate | Command | Result |
|---|---|---|
| Course outputs | `bun scripts/verify-course-outputs.ts` | 585/585 checks pass — every claimed output re-produced by CPython |
| Course structure | `bun scripts/check-syntax.ts` | 10/10 parts parse |
| Registry rules | `bun scripts/verify-registry.ts` | CLEAN — no empty shells, DAG valid, roadmaps honest, 770 placement questions, engine smoke pass |
| Per-school gate | `bun scripts/verify-school.ts <letter>` | CLEAN for A–I |
| Types | `bunx tsc --noEmit` | exit 0 |
| Lint | `bun run lint` | clean |
| Tests | `bun run test` | 112 pass, 0 fail |
| E2E (agent-browser) | production build on :3000 | academy home, locked subject + 18-step path, placement 100% → waived → 43 dependents unlocked, record "1 of 77", roadmap views, school F with locked prereq codes, Part I assessment/project tabs, playground executing real Python |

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
  `AUTHORED_COURSES` in `src/lib/academy/student.ts` (python → `#/course`).

## Key architecture

- `src/lib/curriculum/{types,dsl,graph,engine,validate}.ts` — pure registry +
  planning logic, no I/O; generic over data.
- `src/lib/course/types.ts` — the course content contract; content lives in
  `src/content/python/part-{a..j}.ts`.
- `src/lib/academy/state.ts` — zustand + localStorage (placement scores,
  waivers, per-lesson study marks); `student.ts` bridges it (and the Python
  course progress) into the engine's `StudentState`.
- `src/app/page.tsx` — the hash router: `#/` academy, `#/school/<slug>`,
  `#/subject/<slug>`, `#/roadmap`, `#/placement[/slug|?goal=]`, `#/course`,
  `#/part/<A-J>`, `#/lesson/<slug>`, `#/playground`.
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
