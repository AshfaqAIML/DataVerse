# STATS TASK UI — The Statistics course reader UI (creates src/components/stats/*)

(Task ID: SC-UI) You are building the complete learner-facing UI for the course
"Statistics for Data Science" (`#/stats`) of DataVerse Academy (`/home/z/my-project`).
The DESIGN PATTERN ALREADY EXISTS: the Mathematics course (`#/math`) has exactly the
component set you will mirror. Your job is a faithful, careful adaptation — not a
redesign. The platform's design language (TextbookShell, ReaderRail, textbook chrome)
is shared and must be reused, not copied.

## Read these files COMPLETELY before writing anything

1. `src/lib/statscourse/types.ts` — the stats content contract (StatCourse, StatPart,
   StatLesson, StatsVisual, StatLabKind, StatDiagnosticSpec + navigation helpers
   allStatLessons / neighborStatLesson / countStatLessons / statCourseMinutes).
2. `src/lib/statscourse/engine.ts` — the placement/revision engine:
   `computeStatDiagnosticResult`, `statRevisionListFromDiagnostic`,
   `statRevisionRadar`, `statLessonReady`, `statDiagnosticCleared`, `CLEAR_THRESHOLD`.
   Read the whole file — it documents the three-layer honesty promise.
3. `src/lib/statscourse/progress.ts` — `useStatsProgress` (the Zustand store:
   lessonsDone, quiz answers, exercises, notes, bookmarks, reading position).
4. `src/components/math/` — the five files you are mirroring:
   `home.tsx` (course home), `part.tsx` (part syllabus + assessment + workshop),
   `lesson.tsx` (the ten-step reader), `diagnostic.tsx` (the 23-question placement),
   `quiz.tsx` (MathQuizCard / MathAssessmentPanel), plus `LabHost.tsx` and how
   `lesson.tsx` imports `FunctionGraph` from `./FunctionGraph`.
5. `src/components/viz/stats-viz.tsx` — ONLY its export list (the ten interactive
   labs: HistogramViz, BoxPlotViz, DistributionViz, NormalViz, SamplingViz,
   ConfidenceViz, HypothesisViz, CorrelationViz, RegressionViz, ProbabilityViz —
   all zero-prop components).
6. `src/content/stats/part-c.ts` — skim lesson sc-01 only, to see what real content
   looks like (your components must render every field of it correctly, including
   `practiceConnection`, `misconceptions`, `takeaways`, the three-tier exercises with
   hints/starters/checks, and the workshop).

## What you create — EXACTLY these six files, nothing else

1. `src/components/stats/LabHost.tsx` — mirror math's LabHost: maps
   `StatLabKind` → component from `@/components/viz/stats-viz`
   (histogram→HistogramViz, boxplot→BoxPlotViz, distribution→DistributionViz,
   normal→NormalViz, sampling→SamplingViz, confidence→ConfidenceViz,
   hypothesis→HypothesisViz, correlation→CorrelationViz, regression→RegressionViz,
   probability→ProbabilityViz), with the same unknown-lab fallback.
2. `src/components/stats/quiz.tsx` — mirror math/quiz.tsx → export
   `StatQuizCard({ lesson }: { lesson: StatLesson })` and
   `StatAssessmentPanel({ partLetter, questions }: { partLetter: string; questions:
   StatQuizQuestion[] })`, adapting types and the progress store calls.
3. `src/components/stats/home.tsx` — mirror math/home.tsx → `StatHomeView({ course,
   navigate })`: hero with the diagnostic CTA, the five part cards (lessons/minutes
   counted from the course data), the revision-radar card (from
   `statRevisionRadar` + `useStatsProgress`), progress summary. Adapt the math
   specifics: title/subtitle/description from course data; ACCENT uses
   `var(--dv-viz-9)` (the statistics school identity — School C); COURSE_KEY "stats".
4. `src/components/stats/part.tsx` — mirror math/part.tsx → `StatPartView({ course,
   part, navigate })`: part header (title, tagline, description, outcomes), the
   lesson list with readiness/completion states (`statLessonReady` +
   `useStatsProgress`), the assessment panel (`StatAssessmentPanel` with
   `part.assessment.questions`), and the workshop card (requirements, steps, the
   starter + solution in a Python playground exactly the way math's part view does,
   expectedOutput check included).
5. `src/components/stats/lesson.tsx` — mirror math/lesson.tsx → `StatLessonView({
   course, slug, navigate })`: the ten pedagogical steps as signposted anchored
   sections in the SAME order the math reader uses, with labels adapted to the
   statistics course. Section 8 heading becomes "Where data work uses it"
   (practiceConnection) instead of the ML heading. Render: analogy (scene+bridge),
   intuition, terminology (term/symbol/plain/formal), visuals (lab→LabHost,
   graph→FunctionGraph reused via `import { FunctionGraph } from
   "@/components/math/FunctionGraph"`, figure→inline SVG), derivation (do/math/why
   steps + result), examples (+ their Python checks with outputs), programming
   (PythonPlayground with the lesson's code — mirror math's usage), exercises
   (tiered, with hint/starter/solution disclosure + solution checks), quiz
   (StatQuizCard), misconceptions, takeaways. Outline/ToC, breadcrumbs, prev/next
   (neighborStatLesson), reading progress, notes, bookmark — mirror math exactly,
   on the stats store. ACCENT `var(--dv-viz-9)`; COURSE_KEY "stats".
6. `src/components/stats/diagnostic.tsx` — mirror math/diagnostic.tsx →
   `StatDiagnosticView({ course, navigate })`: the intro, the 23 questions one at a
   time, then the placement result from `computeStatDiagnosticResult` (area scores,
   where you start, the revision list from `statRevisionListFromDiagnostic` in
   dependency order), storing the result in `useStatsProgress` the way math's
   diagnostic stores into its store (read `src/lib/statscourse/progress.ts` for the
   exact state shape and actions). No grade, no shame — mirror math's tone copy.

## Rules

- Do NOT touch: `src/app/page.tsx`, `src/lib/academy/student.ts`, any math component,
  any content file, types/engine/progress, stats-viz. The route wiring and the
  academy bridge are done by the coordinator after you.
- Reuse the shared textbook components exactly as math's components import them
  (`@/components/textbook/*`, `@/components/course/blocks`, PythonPlayground,
  `@/components/textbook/prefs`) — read math's imports and keep them.
- The course data your components receive is the REAL `STATS_COURSE` (already
  assembled in `src/content/stats/index.ts`; parts A/B/D/E are being authored by
  other agents in parallel — your components must not depend on any part existing at
  typecheck time beyond what the types guarantee).
- Both themes, responsive at 320px: the math components already satisfy the
  platform's rules (grid-cols-1 bases, min-w-0, truncate) — preserve every one of
  those guards as you adapt.
- Accessibility: every label/aria/diagram role math's components carry must survive
  the adaptation.

## Verification (your definition of done)

```bash
cd /home/z/my-project
bunx tsc --noEmit 2>&1 | grep "src/components/stats"   # must be EMPTY for your files
bunx eslint src/components/stats                       # must be clean
```

(Errors in `src/content/stats/*` are other agents' territory — ignore them. The one
current error in `src/content/stats/part-c.ts` — a truncated file — is being fixed
in parallel; ignore it.)

When done, report: files created, tsc/eslint results, and any math-component behaviour
you had to adapt (with one-line reasons).
