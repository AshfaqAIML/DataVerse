/**
 * Round 31 release validation — static registry audit for
 * "Matplotlib: The Complete Course".
 *
 * Machine-checks the COMPLETE published registries (not a sample):
 *   - syllabus vs course alignment (Parts A-R, mp-01..mp-78)
 *   - lesson completeness (every required field on all 78 lessons)
 *   - exercises (216): ids, tiers, prompts, starters, solutions, outputs
 *   - lesson assessments (144): options, answer keys, feedback
 *   - final exam (20): config, coverage map, answer positions, separation
 *   - PlotDoc cards / plotDemo / tryIt / PlotViz usage
 *
 * Emits a machine-readable inventory JSON (download/) plus a console
 * verdict. This is a READ-ONLY audit: it never mutates content.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { MPL_COURSE } from "../../src/content/matplotlib/index";
import { MPL_SYLLABUS } from "../../src/lib/mplcourse/syllabus";
import { MPL_FINAL_EXAM, MPL_FINAL_EXAM_COVERAGE } from "../../src/content/matplotlib/exam";
import type { Exercise, QuizQuestion } from "../../src/lib/course/types";
import type { MplBlock, MplPart, MplLesson } from "../../src/lib/mplcourse/types";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------
type Sev = "P0" | "P1" | "P2" | "P3";
const defects: { sev: Sev; where: string; msg: string }[] = [];
function fail(sev: Sev, where: string, msg: string) {
  defects.push({ sev, where, msg });
}

const counts = {
  parts: 0, lessons: 0, exercises: 0, assessments: 0, examQuestions: 0,
  plotDocCards: 0, plotDemos: 0, tryIts: 0, animDemos: 0, interactDemos: 0,
  plotVizBlocks: 0, lessonQuizQuestions: 0, projects: 0,
  exercisesWithHint: 0, exercisesWithExpectedOutput: 0,
  exercisesWithSolution: 0, exercisesWithStarter: 0,
};

// ---------------------------------------------------------------------------
// 1. Syllabus <-> course alignment
// ---------------------------------------------------------------------------
const EXPECTED_PARTS = 18;
const EXPECTED_LESSONS = 78;
const letters = MPL_COURSE.parts.map((p) => p.letter);
if (MPL_COURSE.parts.length !== EXPECTED_PARTS) {
  fail("P1", "course", `parts=${MPL_COURSE.parts.length}, expected ${EXPECTED_PARTS}`);
}
const expectedLetters = "ABCDEFGHIJKLMNOPQR".split("");
if (JSON.stringify(letters) !== JSON.stringify(expectedLetters)) {
  fail("P1", "course", `part letters/order wrong: ${letters.join(",")}`);
}
if (MPL_SYLLABUS.length !== EXPECTED_PARTS) {
  fail("P1", "syllabus", `syllabus parts=${MPL_SYLLABUS.length}`);
}

// every slug exactly once across the whole course
const slugCount = new Map<string, number>();
for (const part of MPL_COURSE.parts) for (const l of part.lessons) {
  slugCount.set(l.slug, (slugCount.get(l.slug) ?? 0) + 1);
}
for (let i = 1; i <= EXPECTED_LESSONS; i++) {
  const slug = `mp-${String(i).padStart(2, "0")}`;
  const n = slugCount.get(slug) ?? 0;
  if (n !== 1) fail(n === 0 ? "P1" : "P0", slug, `registered ${n} times (expected exactly 1)`);
}
const totalLessons = [...slugCount.values()].reduce((a, b) => a + b, 0);
if (totalLessons !== EXPECTED_LESSONS) fail("P1", "course", `total lessons ${totalLessons}`);

// course vs syllabus: letter, title, tagline, and every lesson slug/title/minutes
MPL_COURSE.parts.forEach((part, pi) => {
  const syl = MPL_SYLLABUS[pi];
  if (part.letter !== syl.letter) fail("P1", `part ${part.letter}`, "letter mismatch vs syllabus");
  if (part.title !== syl.title) fail("P1", `part ${part.letter}`, `title mismatch: "${part.title}" vs syllabus "${syl.title}"`);
  if (part.lessons.length !== syl.lessons.length) {
    fail("P1", `part ${part.letter}`, `lesson count ${part.lessons.length} vs syllabus ${syl.lessons.length}`);
  }
  part.lessons.forEach((l, li) => {
    const s = syl.lessons[li];
    if (!s) return;
    if (l.slug !== s.slug) fail("P1", `part ${part.letter}`, `lesson ${li}: slug ${l.slug} vs syllabus ${s.slug}`);
    if (l.title !== s.title) fail("P1", l.slug, `title "${l.title}" vs syllabus "${s.title}"`);
    if (l.minutes !== s.minutes) fail("P1", l.slug, `minutes ${l.minutes} vs syllabus ${s.minutes}`);
  });
});

// ---------------------------------------------------------------------------
// 2. Lesson completeness inventory (all 78)
// ---------------------------------------------------------------------------
interface LessonRecord {
  part: string; partTitle: string; slug: string; title: string; minutes: number;
  kind: string; objectives: number; blocksTotal: number; blocksByKind: Record<string, number>;
  terms: number; mistakes: number; takeaways: number; quiz: number;
  plotDocNames: string[]; plotVizModes: string[]; hasWhy: boolean; whyChars: number;
  hasSummary: boolean; codeBlocks: number; tryItBlocks: number;
}
const lessonInventory: LessonRecord[] = [];

function isMplBlock(b: MplBlock | { kind: string }): b is MplBlock {
  return ["plotDoc", "plotDemo", "plotViz", "animDemo", "interactDemo"].includes((b as { kind: string }).kind);
}

for (const part of MPL_COURSE.parts as MplPart[]) {
  counts.projects += part.project ? 1 : 0;
  if (!part.project) fail("P1", `part ${part.letter}`, "missing project");
  else {
    const pr = part.project;
    if (!pr.brief || pr.brief.length < 200) fail("P2", `part ${part.letter} project`, `brief ${pr.brief?.length ?? 0} chars (<200)`);
    if (pr.requirements.length < 5 || pr.requirements.length > 8) fail("P2", `part ${part.letter} project`, `requirements=${pr.requirements.length}`);
    if (pr.steps.length < 5 || pr.steps.length > 8) fail("P2", `part ${part.letter} project`, `steps=${pr.steps.length}`);
    if (!pr.starter) fail("P1", `part ${part.letter} project`, "missing starter");
  }
  if (!part.description) fail("P2", `part ${part.letter}`, "missing description");

  for (const lesson of part.lessons as MplLesson[]) {
    counts.lessons += 1;
    const rec: LessonRecord = {
      part: part.letter, partTitle: part.title, slug: lesson.slug, title: lesson.title,
      minutes: lesson.minutes, kind: (lesson as { kind?: string }).kind ?? "lesson",
      objectives: lesson.objectives?.length ?? 0, blocksTotal: lesson.blocks?.length ?? 0,
      blocksByKind: {}, terms: lesson.terms?.length ?? 0, mistakes: lesson.mistakes?.length ?? 0,
      takeaways: lesson.takeaways?.length ?? 0, quiz: lesson.quiz?.length ?? 0,
      plotDocNames: [], plotVizModes: [], hasWhy: !!lesson.why, whyChars: lesson.why?.length ?? 0,
      hasSummary: !!lesson.summary, codeBlocks: 0, tryItBlocks: 0,
    };
    if (!lesson.summary) fail("P2", lesson.slug, "missing summary");
    if (rec.objectives < 3) fail("P2", lesson.slug, `objectives=${rec.objectives} (<3)`);
    if (rec.whyChars < 200) fail("P2", lesson.slug, `why ${rec.whyChars} chars (<200)`);
    if (rec.blocksTotal < 1) fail("P1", lesson.slug, "no blocks");
    if (rec.terms < 3) fail("P2", lesson.slug, `terms=${rec.terms} (<3)`);
    if (rec.mistakes < 2) fail("P2", lesson.slug, `mistakes=${rec.mistakes} (<2)`);
    if (rec.takeaways < 3) fail("P2", lesson.slug, `takeaways=${rec.takeaways} (<3)`);
    if (rec.quiz < 2) fail("P2", lesson.slug, `quiz=${rec.quiz} (<2)`);
    counts.lessonQuizQuestions += rec.quiz;
    for (const q of lesson.quiz ?? []) checkQuiz(q, lesson.slug, "lesson-quiz");

    for (const b of lesson.blocks ?? []) {
      const kind = (b as { kind: string }).kind;
      rec.blocksByKind[kind] = (rec.blocksByKind[kind] ?? 0) + 1;
      if (kind === "code") rec.codeBlocks += 1;
      if (kind === "tryIt") { rec.tryItBlocks += 1; counts.tryIts += 1; }
      if (isMplBlock(b)) {
        if (kind === "plotDoc") { counts.plotDocCards += 1; rec.plotDocNames.push(b.name); }
        if (kind === "plotDemo") counts.plotDemos += 1;
        if (kind === "plotViz") { counts.plotVizBlocks += 1; rec.plotVizModes.push(String(b.mode)); }
        if (kind === "animDemo") counts.animDemos += 1;
        if (kind === "interactDemo") counts.interactDemos += 1;
      }
    }
    lessonInventory.push(rec);
  }
}

// ---------------------------------------------------------------------------
// 3. Exercises (216)
// ---------------------------------------------------------------------------
const exerciseIds = new Set<string>();
const exerciseRecords: Record<string, unknown>[] = [];
const TIER_LETTERS = { beginner: "b", intermediate: "i", advanced: "a" } as const;
for (const part of MPL_COURSE.parts) {
  const exs = part.exercises as Exercise[];
  if (exs.length !== 12) fail("P1", `part ${part.letter}`, `exercises=${exs.length} (expected 12)`);
  const byTier = { beginner: 0, intermediate: 0, advanced: 0 };
  for (const ex of exs) {
    counts.exercises += 1;
    if (exerciseIds.has(ex.id)) fail("P0", `exercise ${ex.id}`, "duplicate id");
    exerciseIds.add(ex.id);
    byTier[ex.tier] += 1;
    if (ex.prompt.length < 120) fail("P2", `exercise ${ex.id}`, `prompt ${ex.prompt.length} chars (<120)`);
    if (!ex.title) fail("P2", `exercise ${ex.id}`, "missing title");
    if (!ex.concepts?.length) fail("P2", `exercise ${ex.id}`, "no concepts");
    if (!ex.starter) { fail("P1", `exercise ${ex.id}`, "missing starter"); } else counts.exercisesWithStarter += 1;
    if (ex.hint) counts.exercisesWithHint += 1; else fail("P2", `exercise ${ex.id}`, "missing hint");
    if (ex.solution) counts.exercisesWithSolution += 1; else fail("P1", `exercise ${ex.id}`, "missing solution");
    if (ex.expectedOutput) counts.exercisesWithExpectedOutput += 1;
    else fail("P1", `exercise ${ex.id}`, "missing expectedOutput (no auto-grade)");
    if (!ex.starterExpectError && ex.starter && ex.solution && ex.starter === ex.solution) {
      fail("P2", `exercise ${ex.id}`, "starter identical to solution");
    }
    exerciseRecords.push({
      id: ex.id, part: part.letter, tier: ex.tier, title: ex.title,
      promptChars: ex.prompt.length, hasHint: !!ex.hint, hasStarter: !!ex.starter,
      hasSolution: !!ex.solution, hasExpectedOutput: !!ex.expectedOutput,
      concepts: ex.concepts?.length ?? 0, lessonSlugs: (ex as { lessonSlugs?: string[] }).lessonSlugs ?? null,
    });
  }
  for (const [tier, n] of Object.entries(byTier)) {
    if (n !== 4) fail("P2", `part ${part.letter}`, `${tier} exercises=${n} (expected 4)`);
  }
}
if (counts.exercises !== 216) fail("P1", "course", `total exercises ${counts.exercises} (expected 216)`);

// ---------------------------------------------------------------------------
// 4. Lesson assessments (144)
// ---------------------------------------------------------------------------
function checkQuiz(q: QuizQuestion, where: string, scope: string) {
  if (!q.id) fail("P2", `${where} ${scope}`, "question missing id");
  if (!q.prompt || q.prompt.length < 20) fail("P2", `${where} ${q.id ?? scope}`, `prompt ${q.prompt?.length ?? 0} chars`);
  const nOpts = q.options?.length ?? 0;
  if (nOpts < 3 || nOpts > 4) fail("P1", `${where} ${q.id}`, `${nOpts} options (3-4)`);
  const nCorrect = q.options?.filter((o) => o.correct).length ?? 0;
  if (nCorrect !== 1) fail("P1", `${where} ${q.id}`, `${nCorrect} correct options (expected exactly 1)`);
  for (const [i, o] of (q.options ?? []).entries()) {
    if (!o.text || o.text.length < 5) fail("P1", `${where} ${q.id}`, `option ${i} empty text`);
    if (!o.feedback || o.feedback.length < 10) fail("P1", `${where} ${q.id}`, `option ${i} missing/short feedback`);
  }
  if (!q.explanation || q.explanation.length < 30) fail("P2", `${where} ${q.id}`, "missing/short explanation");
}

const assessmentIds = new Set<string>();
const assessmentPrompts = new Map<string, string>();
for (const part of MPL_COURSE.parts) {
  const as = part.assessment as QuizQuestion[];
  if (as.length !== 8) fail("P1", `part ${part.letter}`, `assessment questions=${as.length} (expected 8)`);
  for (const q of as) {
    counts.assessments += 1;
    if (assessmentIds.has(q.id)) fail("P0", `assessment ${q.id}`, "duplicate id");
    assessmentIds.add(q.id);
    checkQuiz(q, `part ${part.letter}`, "assessment");
    if (assessmentPrompts.has(q.prompt)) {
      fail("P2", `assessment ${q.id}`, `duplicate prompt with ${assessmentPrompts.get(q.prompt)}`);
    }
    assessmentPrompts.set(q.prompt, q.id);
  }
}
if (counts.assessments !== 144) fail("P1", "course", `total assessments ${counts.assessments} (expected 144)`);

// ---------------------------------------------------------------------------
// 5. Final examination (20)
// ---------------------------------------------------------------------------
const exam = MPL_FINAL_EXAM;
counts.examQuestions = exam.questions.length;
if (exam.questions.length !== 20) fail("P1", "exam", `${exam.questions.length} questions (expected 20)`);
if (exam.minutes !== 45) fail("P1", "exam", `minutes=${exam.minutes} (expected 45)`);
if (exam.passMark !== 80) fail("P1", "exam", `passMark=${exam.passMark} (expected 80)`);
if (Math.ceil((exam.questions.length * exam.passMark) / 100) !== 16) {
  fail("P1", "exam", "pass boundary is not 16/20");
}

const examIds = new Set<string>();
const posCount = [0, 0, 0, 0];
const examPromptSet = new Set<string>();
exam.questions.forEach((q, qi) => {
  if (examIds.has(q.id)) fail("P0", `exam ${q.id}`, "duplicate id");
  examIds.add(q.id);
  if (q.id !== `mfx-${qi + 1}`) fail("P1", `exam ${q.id}`, `id out of order at index ${qi}`);
  checkQuiz(q as unknown as QuizQuestion, "exam", q.id);
  if (assessmentIds.has(q.id)) fail("P0", `exam ${q.id}`, "id collides with lesson assessment");
  if (assessmentPrompts.has(q.prompt)) fail("P1", `exam ${q.id}`, "prompt duplicated from lesson assessments");
  if (examPromptSet.has(q.prompt)) fail("P1", `exam ${q.id}`, "duplicate prompt within exam");
  examPromptSet.add(q.prompt);
  q.options.forEach((o, oi) => { if (o.correct) posCount[oi] += 1; });
});
if (posCount.some((n) => n !== 5)) {
  fail("P2", "exam", `correct-answer positions ${posCount.join(",")} (expected 5,5,5,5)`);
}

// coverage map: mfx-1..18 -> A..R in order; mfx-19/20 integrative
const cov = MPL_FINAL_EXAM_COVERAGE;
if (cov.length !== 20) fail("P1", "exam coverage", `${cov.length} entries (expected 20)`);
cov.forEach((c, i) => {
  const id = c.id ?? `mfx-${i + 1}`;
  if (i < 18) {
    if (c.part !== expectedLetters[i] || c.integrative) {
      fail("P1", `exam ${id}`, `coverage part=${c.part} — expected single part "${expectedLetters[i]}"`);
    }
  } else if (i === 18) {
    const span = c.integrative ?? [];
    const wanted = ["J", "F", "K", "O", "Q"].every((x) => span.includes(x)) && span.length === 5;
    if (c.part !== "INT" || !wanted) {
      fail("P1", `exam ${id}`, `integrative coverage ${JSON.stringify(span)} — expected INT over J/F/K/O/Q`);
    }
  } else if (i === 19) {
    const span = c.integrative ?? [];
    const wanted = ["E", "D", "P", "R"].every((x) => span.includes(x)) && span.length === 4;
    if (c.part !== "INT" || !wanted) {
      fail("P1", `exam ${id}`, `integrative coverage ${JSON.stringify(span)} — expected INT over E/D/P/R`);
    }
  }
});

// ---------------------------------------------------------------------------
// 6. PlotDoc card uniqueness (names) across all parts
// ---------------------------------------------------------------------------
const plotDocNames = new Map<string, string>();
const spiralCards: string[] = []; // same call, later deeper card — informational
for (const part of MPL_COURSE.parts as MplPart[]) {
  for (const lesson of part.lessons as MplLesson[]) {
    for (const b of lesson.blocks ?? []) {
      if (isMplBlock(b) && b.kind === "plotDoc") {
        if (plotDocNames.has(b.name)) {
          // same call revisited later with deeper parameters (spiral curriculum).
          // Record, do not fail: cards are lesson-scoped (no name-keyed index),
          // and both examples run verified under the pinned build.
          spiralCards.push(`${b.name}: ${plotDocNames.get(b.name)} + ${lesson.slug}`);
        } else {
          plotDocNames.set(b.name, lesson.slug);
        }
        if (!b.signature) fail("P1", `plotDoc ${b.name}`, "missing signature");
        // zero-argument calls legitimately have no params
        const sigHasArgs = /\([^()]+\)\s*$/.test(b.signature.split("#")[0].trim()) && !/\(\s*\)/.test(b.signature) && !/property/i.test(b.signature);
        if (!b.params?.length && sigHasArgs) fail("P2", `plotDoc ${b.name}`, "no params but signature has arguments");
        if (!b.returns?.type) fail("P2", `plotDoc ${b.name}`, "missing returns");
        if (!b.example) fail("P1", `plotDoc ${b.name}`, "missing example");
        if (!b.exampleOutput && !b.exampleExpectError) {
          fail("P1", `plotDoc ${b.name}`, "neither exampleOutput nor exampleExpectError");
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 7. Emit the machine-readable manifest + inventory
// ---------------------------------------------------------------------------
const minutesTotal = lessonInventory.reduce((a, l) => a + l.minutes, 0);
const manifest = {
  audit: "Round 31 release validation",
  generatedAt: new Date().toISOString(),
  course: { slug: MPL_COURSE.slug, title: MPL_COURSE.title },
  totals: {
    parts: MPL_COURSE.parts.length,
    lessons: counts.lessons,
    lessonMinutes: minutesTotal,
    exercises: counts.exercises,
    lessonAssessments: counts.assessments,
    lessonQuizQuestions: counts.lessonQuizQuestions,
    finalExams: 1,
    finalExamQuestions: counts.examQuestions,
    finalExamMinutes: exam.minutes,
    finalExamPassMark: exam.passMark,
    projects: counts.projects,
    plotDocCards: counts.plotDocCards,
    plotDemos: counts.plotDemos,
    tryItBlocks: counts.tryIts,
    animDemos: counts.animDemos,
    interactDemos: counts.interactDemos,
    plotVizBlocks: counts.plotVizBlocks,
    exercisesWithHint: counts.exercisesWithHint,
    exercisesWithSolution: counts.exercisesWithSolution,
    exercisesWithStarter: counts.exercisesWithStarter,
    exercisesWithExpectedOutput: counts.exercisesWithExpectedOutput,
  },
  examAnswerPositionDistribution: posCount,
  plotDocSpiralCards: spiralCards, // same call revisited deeper, later part
  uniquePlotDocCalls: plotDocNames.size,
  defectCount: defects.length,
};
mkdirSync("/home/z/my-project/download", { recursive: true });
writeFileSync(
  "/home/z/my-project/download/mpl-release-inventory-r31.json",
  JSON.stringify({ manifest, lessonInventory, exercises: exerciseRecords, defects }, null, 1),
);

// ---------------------------------------------------------------------------
// 8. Console verdict
// ---------------------------------------------------------------------------
console.log("=== Round 31 static registry audit ===");
console.log(JSON.stringify(manifest.totals, null, 1));
console.log("exam answer positions:", posCount.join(","));
console.log(`unique PlotDoc calls: ${plotDocNames.size} across ${counts.plotDocCards} cards; spiral (revisited) cards: ${spiralCards.length}`);
console.log(`defects found: ${defects.length}`);
for (const d of defects.slice(0, 60)) {
  console.log(`  [${d.sev}] ${d.where}: ${d.msg}`);
}
if (defects.length > 60) console.log(`  … and ${defects.length - 60} more`);
console.log(defects.length === 0 ? "STATIC AUDIT: CLEAN" : "STATIC AUDIT: DEFECTS PRESENT");
