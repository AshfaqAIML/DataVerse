# Content System Validation Report

**Run date:** 2026-11-13 (machine clock, UTC) · **Standards version:** 1.0
**Gate:** `bun run content:validate` + `bun test tests/unit/content.test.ts`

---

## 1. The quality gate — PASS

```
$ bun run content:validate

  lessons compiled: 3
  findings: 0 error(s), 0 warning(s)
  STATUS: PASS
```

Every lesson passed all 30+ machine rules: canonical section anatomy, depth
floors, registry joins, concept coverage, executed-and-matched python
outputs, exercise solutions passing their own test cases, knowledge-check
integrity, and editorial review records behind every promotion.

## 2. Honest coverage (from `bun run content:stats`)

```
registry lessons (structure defined): 161
lessons with authored content:        3
subjects learner-visible (100% published): 0
  → no subject is learner-visible yet — subjects appear only when every
    lesson is authored and published. Counts are never inflated.
```

Registry structure exists for 161 lessons across 7 registered subjects
(School A: 5 subjects complete; School C: descriptive-statistics; School E:
numpy). Three flagship lessons are fully authored and approved:

| Lesson | Archetype | Registry join | Verified |
|---|---|---|---|
| `python/m1/c1/3` — Variables and Data Types | programming | existing School A registry | 7 python blocks + 2 exercise solutions executed |
| `descriptive-statistics/m1/c1/1` — Mean, Median, and Mode | math | new C1 registry entry | numpy checks + generated figure (real computed values) |
| `numpy/m1/c1/1` — Why NumPy Exists | library | new E1 registry entry | 5 blocks + 2 solutions + real iris.csv + real 22–32× benchmark |

## 3. The gate bites — negative fixtures

A deliberately broken fixture lesson (`tests/fixtures/content/`) proves the
rules catch what they claim. Findings it triggers in CI:

| Rule | What the fixture does wrong |
|---|---|
| S01 | 14 required sections missing |
| S03 | "Why this topic matters" is 6 words (floor: 50) |
| Q02 | uses the acronym "XYZ" without ever defining it |
| R01 | title does not match the registry lesson ("Deliberately Wrong Title") |
| Q09 | registry concepts (operator, order of operations) never taught |
| V06 | claims `print(1 + 1)` prints `3` — the verifier ran it; it prints `2` |
| V07 | exercise solution fails its own test case |
| Q08 | MCQ with two correct options |
| Q01 | placeholder "TODO" — warning while draft, error from self-review on |

The full test suite: **112 tests passing, 0 failing** across 7 files
(auth, rbac, query, API integration, DB, progress, content).

## 4. Database projection (from the seed pipeline)

`bun prisma/seed.ts` phase 3r reports:

```json
{"schools": 9, "courses": 3, "lessonsAuthored": 3, "lessonsPlanned": 78,
 "sections": 59, "exercises": 4, "testCases": 5, "quizzes": 3,
 "questions": 19, "glossaryTerms": 44}
```

- 9 school `Subject` rows; 3 `Course` rows — **only** for subjects with
  authored content, all `DRAFT` until coverage is 100% (anti-inflation).
- 59 canonical sections seeded as markdown; 4 machine-verified code
  exercises with 5 test cases; 3 lesson quizzes, 19 questions, every option
  carrying per-option feedback (new `AnswerOption.feedback` column,
  migration `20261114200000_content_feedback`).
- 44 glossary terms upserted from the shared glossary + lesson terminology.

## 5. Remaining work (queued, not missing)

- Registry authoring for the remaining 70 subjects (schools B, D–I and the
  rest of C/E) through the same DSL — the engine, rules and seeds already
  support them.
- Lesson authoring proceeds lesson-by-lesson via
  `bun run content:scaffold` + this pipeline.
