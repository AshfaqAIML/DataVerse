/**
 * Statistics course verifier — the "no fake output" + "no shallow lesson" gate.
 * (Recreated after the sandbox loss; mirrors verify-math-outputs.ts.)
 *
 * Two modes:
 *
 *   bun scripts/verify-stats-outputs.ts [--part A..E]
 *       Verify: every Python output is real (replayed on CPython), every
 *       lesson carries all ten pedagogical steps with sane counts, the
 *       prerequisite graph is acyclic and forward-only, the syllabus is
 *       complete, the diagnostic is complete and well-gated, and each part
 *       carries its registry subjects.
 *
 *   bun scripts/verify-stats-outputs.ts --part X --fix
 *       Authoring accelerator: every `output: "COMPUTE"` (and
 *       `expectedOutput: "COMPUTE"`) placeholder in that part file is
 *       executed on CPython and replaced — in document order — with the
 *       REAL output. Never overwrites a real output.
 *
 * Canonical evaluation order (placeholders are replaced in this order, so
 * author lesson fields in interface order: examples before programming,
 * programming before exercises, workshop last):
 *   per lesson: example checks (in order) -> programming block -> exercise
 *   solution checks (in order); then the part workshop.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import type {
  StatPart, StatLesson, StatExercise, StatCourse,
} from "../src/lib/statscourse/types";

const RUNNER = process.env.PYTHON ?? "python3";
const TIMEOUT_MS = 15_000;
const PLACEHOLDER = '"COMPUTE"';

interface Result {
  code: number | null;
  stdout: string;
  stderr: string;
}

function runPython(code: string): Result {
  const res = spawnSync(RUNNER, ["-I", "-c", code], {
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  });
  if (res.error) return { code: null, stdout: "", stderr: res.error.message };
  return { code: res.status, stdout: res.stdout ?? "", stderr: res.stderr ?? "" };
}

function normalize(s: string): string {
  return s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trim();
}

// ---------------------------------------------------------------------------
// The syllabus — pinned lesson slugs and titles per part.
// ---------------------------------------------------------------------------

const SYLLABUS: Record<string, Array<{ slug: string; title: string }>> = {
  A: [
    { slug: "sa-01", title: "Rows, Columns, and Cases" },
    { slug: "sa-02", title: "The Median and the Mean" },
    { slug: "sa-03", title: "Choosing the Honest Average" },
    { slug: "sa-04", title: "Range, Quartiles, and the Five-Number Summary" },
    { slug: "sa-05", title: "Variance and Standard Deviation" },
    { slug: "sa-06", title: "Outliers and the 1.5 IQR Rule" },
    { slug: "sa-07", title: "Histograms and the Shape of Data" },
    { slug: "sa-08", title: "Rates, Risk, and Contingency Tables" },
    { slug: "sa-09", title: "Standardizing with z-Scores" },
    { slug: "sa-10", title: "The Honest Readout" },
  ],
  B: [
    { slug: "sb-01", title: "Randomness and Sample Spaces" },
    { slug: "sb-02", title: "Unions, Intersections, and the Addition Rule" },
    { slug: "sb-03", title: "Conditional Probability" },
    { slug: "sb-04", title: "Bayes' Rule and the Base-Rate Trap" },
    { slug: "sb-05", title: "Expected Value" },
    { slug: "sb-06", title: "Random Variables and Discrete Distributions" },
    { slug: "sb-07", title: "Continuous Distributions" },
    { slug: "sb-08", title: "The Normal Distribution" },
    { slug: "sb-09", title: "Averages of Chance: The Law of Large Numbers" },
    { slug: "sb-10", title: "Estimating Probability by Simulation" },
  ],
  C: [
    { slug: "sc-01", title: "Why Sample: Designs, Frames, and Representativeness" },
    { slug: "sc-02", title: "When Samples Lie" },
    { slug: "sc-03", title: "The Sampling Distribution of the Mean" },
    { slug: "sc-04", title: "The Central Limit Theorem and the Standard Error" },
    { slug: "sc-05", title: "Confidence Intervals for a Mean" },
    { slug: "sc-06", title: "The t Distribution and Small Samples" },
    { slug: "sc-07", title: "Confidence Intervals for Proportions" },
    { slug: "sc-08", title: "The Bootstrap" },
  ],
  D: [
    { slug: "sd-01", title: "The Logic of Hypothesis Testing" },
    { slug: "sd-02", title: "What a p-Value Is — and Is Not" },
    { slug: "sd-03", title: "t-Tests: One, Two, and Paired" },
    { slug: "sd-04", title: "Errors, Power, and Effect Sizes" },
    { slug: "sd-05", title: "The Multiple Testing Problem" },
    { slug: "sd-06", title: "Scatterplots and Correlation" },
    { slug: "sd-07", title: "Correlation, Causation, and Confounders" },
    { slug: "sd-08", title: "Regression: The Least-Squares Line" },
    { slug: "sd-09", title: "Reading a Regression Honestly" },
    { slug: "sd-10", title: "Multiple Regression" },
    { slug: "sd-11", title: "The Honest A/B Test, End to End" },
  ],
  E: [
    { slug: "se-01", title: "The Bayesian Mindset" },
    { slug: "se-02", title: "Bayes' Rule as Belief Updating" },
    { slug: "se-03", title: "Credible Intervals and Bayesian Decisions" },
    { slug: "se-04", title: "Bayesian A/B Testing and Naive Bayes" },
    { slug: "se-05", title: "Likelihood and Maximum Likelihood" },
    { slug: "se-06", title: "Resampling Inference: Permutation Tests" },
    { slug: "se-07", title: "Regression to the Mean and the Winner's Curse" },
    { slug: "se-08", title: "The Inference Checklist: Honest Practice" },
  ],
};

/** Cross-part prerequisite pins (the honesty spine of the course). */
const CHAIN_RULES: Record<string, string[]> = {
  "sb-01": ["sa-10"],
  "sc-01": ["sb-10"],
  "sc-03": ["sb-09"],
  "sd-01": ["sc-08"],
  "sd-02": ["sb-08"],
  "sd-06": ["sa-05"],
  "se-01": ["sd-11", "sb-04"],
};

/** Registry subjects each part advances (School C: 11 subjects across 5 parts). */
const PART_SUBJECTS: Record<string, string[]> = {
  A: ["descriptive-statistics", "statistics-thinking"],
  B: ["probability", "probability-distributions"],
  C: ["sampling", "confidence-intervals"],
  D: ["hypothesis-testing", "correlation", "regression"],
  E: ["bayesian-statistics", "statistical-inference"],
};

// ---------------------------------------------------------------------------
// Failure bookkeeping
// ---------------------------------------------------------------------------

const failures: string[] = [];
const counts = { checked: 0, passed: 0, failed: 0, filled: 0 };

function fail(where: string, message: string) {
  failures.push(`[${where}] ${message}`);
  counts.failed++;
}
function ok() {
  counts.passed++;
}

// ---------------------------------------------------------------------------
// Content checks
// ---------------------------------------------------------------------------

interface CodeTarget {
  where: string;
  code: string;
  output: string;
  /** rewrite info for --fix */
  file?: string;
}

function collectLessonTargets(part: StatPart, lesson: StatLesson, file?: string): CodeTarget[] {
  const targets: CodeTarget[] = [];
  lesson.examples.forEach((ex, i) => {
    if (ex.check) targets.push({ where: `${part.letter}/${lesson.slug} example#${i + 1} check`, code: ex.check!.code, output: ex.check!.output, file });
  });
  targets.push({ where: `${part.letter}/${lesson.slug} programming`, code: lesson.programming.code, output: lesson.programming.output, file });
  lesson.exercises.forEach((ex: StatExercise) => {
    if (ex.solution.check) targets.push({ where: `${part.letter}/${ex.id} solution check`, code: ex.solution.check!.code, output: ex.solution.check!.output, file });
  });
  return targets;
}

function checkSyllabus(part: StatPart) {
  const required = SYLLABUS[part.letter] ?? [];
  const actual = part.lessons.map((l) => l.slug);
  const missing = required.filter((r) => !actual.includes(r.slug));
  const extra = actual.filter((s) => !required.some((r) => r.slug === s));
  if (missing.length > 0) fail(`syllabus/${part.letter}`, `missing lessons: ${missing.map((m) => m.slug).join(", ")} (found: ${actual.join(", ")})`);
  if (extra.length > 0) fail(`syllabus/${part.letter}`, `unexpected lessons: ${extra.join(", ")}`);
  if (missing.length === 0 && extra.length === 0) ok();
  const wantSubjects = PART_SUBJECTS[part.letter] ?? [];
  const haveSubjects = part.subjects ?? [];
  const missingSub = wantSubjects.filter((s) => !haveSubjects.includes(s));
  if (missingSub.length > 0) fail(`syllabus/${part.letter}`, `missing registry subjects: ${missingSub.join(", ")}`);
  else ok();
}

function checkStructure(part: StatPart) {
  const seenExerciseIds = new Set<string>();
  for (const lesson of part.lessons) {
    const L = `${part.letter}/${lesson.slug}`;
    if (lesson.minutes < 20 || lesson.minutes > 60) fail(L, `minutes ${lesson.minutes} outside 20-60`);
    if (lesson.objectives.length < 3 || lesson.objectives.length > 5) fail(L, `objectives count ${lesson.objectives.length}, need 3-5`);
    if (lesson.analogy.scene.length < 120) fail(L, "analogy scene too short (>= 120 chars) — the everyday picture must be vivid");
    if (lesson.analogy.bridge.length < 40) fail(L, "analogy bridge too short");
    if (lesson.intuition.length < 2 || lesson.intuition.length > 4) fail(L, `intuition paragraphs ${lesson.intuition.length}, need 2-4`);
    for (const [i, p] of lesson.intuition.entries()) {
      if (p.length < 150) fail(L, `intuition paragraph #${i + 1} too short (${p.length} chars) — plain-words explanation must be real`);
    }
    if (lesson.terminology.length < 3 || lesson.terminology.length > 6) fail(L, `terminology count ${lesson.terminology.length}, need 3-6`);
    if (lesson.visuals.length < 1) fail(L, "no visuals — every lesson must SHOW its idea");
    const hasInteractive = lesson.visuals.some((v) => v.kind === "lab" || v.kind === "graph");
    if (!hasInteractive) fail(L, "no interactive visual (lab or graph) — at least one per lesson");
    if (lesson.derivation.steps.length < 3 || lesson.derivation.steps.length > 8) fail(L, `derivation steps ${lesson.derivation.steps.length}, need 3-8`);
    if (lesson.derivation.intro.length < 60) fail(L, "derivation intro too short");
    if (lesson.derivation.result.length < 10) fail(L, "derivation result missing");
    if (lesson.examples.length < 1) fail(L, "no worked examples");
    for (const [i, ex] of lesson.examples.entries()) {
      if (ex.steps.length < 2) fail(L, `example #${i + 1} needs >= 2 steps`);
      if (ex.answer.length < 3) fail(L, `example #${i + 1} missing answer`);
    }
    if (lesson.programming.intro.length < 100) fail(L, "programming intro too short");
    if (lesson.programming.code.length < 80) fail(L, "programming block too thin — a real, runnable program");
    if (lesson.programming.output.length < 1) fail(L, "programming output missing (use the COMPUTE placeholder)");
    if (lesson.programming.explanation.length < 2) fail(L, "programming explanation needs >= 2 bullets");
    if (lesson.practiceConnection.body.length < 2) fail(L, "practice connection too thin (>= 2 paragraphs)");
    if (lesson.practiceConnection.usedBy.length < 1) fail(L, "practice connection must name where data work uses this");
    if (lesson.exercises.length < 3) fail(L, `exercises ${lesson.exercises.length}, need >= 3`);
    const tiers = new Set(lesson.exercises.map((e) => e.tier));
    for (const t of ["beginner", "intermediate", "advanced"] as const) {
      if (!tiers.has(t)) fail(L, `no ${t} exercise`);
    }
    for (const ex of lesson.exercises) {
      if (seenExerciseIds.has(ex.id)) fail(L, `duplicate exercise id ${ex.id}`);
      seenExerciseIds.add(ex.id);
      if (!ex.id.startsWith(`${lesson.slug}-`)) fail(L, `exercise id ${ex.id} should start with ${lesson.slug}-`);
      if (ex.prompt.length < 100) fail(L, `${ex.id} prompt too short — self-contained and precise`);
      if (ex.solution.approach.length < 60) fail(L, `${ex.id} solution approach too short — words before symbols`);
      if (ex.solution.steps.length < 2) fail(L, `${ex.id} solution needs >= 2 steps`);
      if (ex.solution.answer.length < 3) fail(L, `${ex.id} solution missing answer`);
    }
    if (lesson.quiz.length !== 3) fail(L, `quiz has ${lesson.quiz.length} questions, need exactly 3`);
    const qids = new Set<string>();
    for (const q of lesson.quiz) {
      if (qids.has(q.id)) fail(L, `duplicate quiz id ${q.id}`);
      qids.add(q.id);
      if (q.options.length < 3 || q.options.length > 4) fail(L, `${q.id} needs 3-4 options`);
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length) fail(L, `${q.id} correctIndex out of range`);
      if (q.explanation.length < 60) fail(L, `${q.id} explanation too short`);
    }
    if (lesson.misconceptions.length < 2 || lesson.misconceptions.length > 4) fail(L, `misconceptions ${lesson.misconceptions.length}, need 2-4`);
    if (lesson.takeaways.length < 3 || lesson.takeaways.length > 5) fail(L, `takeaways ${lesson.takeaways.length}, need 3-5`);
    if (lesson.summary.length < 60) fail(L, "summary too short for lesson lists");
    counts.checked++;
    ok();
  }
  // part-level
  if (part.assessment.questions.length !== 6) fail(`assessment/${part.letter}`, `assessment has ${part.assessment.questions.length} questions, need 6`);
  const aIds = new Set<string>();
  for (const q of part.assessment.questions) {
    if (aIds.has(q.id)) fail(`assessment/${part.letter}`, `duplicate id ${q.id}`);
    aIds.add(q.id);
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) fail(`assessment/${part.letter}`, `${q.id} correctIndex out of range`);
    counts.checked++;
    ok();
  }
  const w = part.workshop;
  if (w.requirements.length < 4) fail(`workshop/${part.letter}`, "workshop needs >= 4 requirements");
  if (w.steps.length < 4) fail(`workshop/${part.letter}`, "workshop needs >= 4 steps");
  if (w.brief.length < 150) fail(`workshop/${part.letter}`, "workshop brief too short");
  if (!w.starter.includes("TODO")) fail(`workshop/${part.letter}`, "workshop starter should contain TODO markers");
  if (w.solution.length < 200) fail(`workshop/${part.letter}`, "workshop reference solution too thin");
  counts.checked++;
  ok();
}

function checkPrereqsPartLevel(part: StatPart, allSlugsInCourse: Set<string> | null) {
  const localSlugs = new Set(part.lessons.map((l) => l.slug));
  part.lessons.forEach((lesson, i) => {
    const L = `prereqs/${part.letter}/${lesson.slug}`;
    // spine: lesson i depends on lesson i-1 within the part (for i >= 1)
    if (i > 0 && !lesson.prerequisites.includes(part.lessons[i - 1].slug)) {
      fail(L, `must include the previous lesson ${part.lessons[i - 1].slug} in prerequisites (the course spine)`);
    }
    for (const p of lesson.prerequisites) {
      if (localSlugs.has(p)) continue;
      if (allSlugsInCourse === null) continue; // cross-part refs checked in full mode
      if (!allSlugsInCourse.has(p)) fail(L, `prerequisite ${p} does not exist in the course`);
    }
    // pinned cross-part chains
    const pinned = CHAIN_RULES[lesson.slug];
    if (pinned) {
      for (const need of pinned) {
        if (!lesson.prerequisites.includes(need)) {
          fail(L, `must list prerequisite ${need} (pinned honesty chain)`);
        }
      }
    }
  });
  counts.checked++;
  ok();
}

function checkForwardOnlyAndAcyclic(course: StatCourse) {
  let gi = 0;
  const globalOrder = new Map<string, number>();
  for (const p of course.parts) for (const l of p.lessons) globalOrder.set(l.slug, gi++);
  for (const p of course.parts) {
    for (const l of p.lessons) {
      for (const prereq of l.prerequisites) {
        const po = globalOrder.get(prereq);
        const lo = globalOrder.get(l.slug);
        if (po === undefined || lo === undefined) continue; // existence checked elsewhere
        if (po >= lo) fail(`dag/${l.slug}`, `prerequisite ${prereq} is not EARLIER in the course — a lesson can never depend on something taught later`);
      }
    }
  }
  counts.checked++;
  ok();
}

function checkDiagnostic(course: StatCourse) {
  const spec = course.diagnostic;
  const countsByPart: Record<string, number> = {};
  const lessonToPart = new Map<string, string>();
  for (const p of course.parts) for (const l of p.lessons) lessonToPart.set(l.slug, p.letter);
  const expectedCounts: Record<string, number> = { A: 6, B: 6, C: 4, D: 4, E: 3 };
  const ids = new Set<string>();
  for (const q of spec.questions) {
    if (ids.has(q.id)) fail(`diagnostic/${q.id}`, "duplicate id");
    ids.add(q.id);
    countsByPart[q.part] = (countsByPart[q.part] ?? 0) + 1;
    const owner = lessonToPart.get(q.gates);
    if (owner === undefined) fail(`diagnostic/${q.id}`, `gates lesson ${q.gates} does not exist`);
    else if (owner !== q.part) fail(`diagnostic/${q.id}`, `gates lesson ${q.gates} belongs to part ${owner}, not ${q.part}`);
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length) fail(`diagnostic/${q.id}`, "correctIndex out of range");
    if (q.explanation.length < 60) fail(`diagnostic/${q.id}`, "explanation too short");
    counts.checked++;
    ok();
  }
  if (spec.questions.length !== 23) fail(`diagnostic/counts`, `diagnostic has ${spec.questions.length} questions, expected 23`);
  for (const [part, want] of Object.entries(expectedCounts)) {
    const have = countsByPart[part] ?? 0;
    if (course.parts.some((p) => p.letter === part) && have !== want) {
      fail(`diagnostic/counts`, `part ${part}: ${have} questions, expected ${want}`);
    }
  }
  counts.checked++;
  ok();
}

// ---------------------------------------------------------------------------
// Execution + placeholder fixing
// ---------------------------------------------------------------------------

function verifyTargets(targets: CodeTarget[]) {
  for (const t of targets) {
    if (t.output === "COMPUTE" || t.output.length === 0) {
      fail(t.where, "output is a placeholder/empty — run with --fix to compute the real output");
      continue;
    }
    const res = runPython(t.code);
    if (res.code !== 0) {
      fail(t.where, `code crashes:\n${res.stderr.trim()}`);
    } else if (normalize(res.stdout) !== normalize(t.output)) {
      fail(t.where, `output mismatch.\n--- claimed ---\n${normalize(t.output)}\n--- actual ---\n${normalize(res.stdout)}`);
    } else ok();
    counts.checked++;
  }
}

function fixTargets(targets: CodeTarget[], filePath: string): void {
  let text = readFileSync(filePath, "utf8");
  let cursor = 0;
  for (const t of targets) {
    if (t.output !== "COMPUTE") continue;
    const res = runPython(t.code);
    if (res.code !== 0) {
      fail(t.where, `code crashes — fix the Python first, then rerun --fix:\n${res.stderr.trim()}`);
      continue;
    }
    const needle = `output: ${PLACEHOLDER}`;
    const at = text.indexOf(needle, cursor);
    if (at === -1) {
      fail(t.where, `no \`${needle}\` placeholder left in ${filePath} (placeholder order must match: example checks -> programming -> exercise checks -> workshop)`);
      continue;
    }
    const replacement = `output: ${JSON.stringify(res.stdout.replace(/\n$/, "").replace(/\r\n/g, "\n"))}`;
    text = text.slice(0, at) + replacement + text.slice(at + needle.length);
    cursor = at + replacement.length;
    counts.filled++;
    console.log(`  filled ${t.where}`);
  }
  writeFileSync(filePath, text);
}

function fixWorkshop(part: StatPart, filePath: string) {
  const w = part.workshop;
  if (w.expectedOutput !== "COMPUTE") return;
  const res = runPython(w.solution);
  if (res.code !== 0) {
    fail(`workshop/${part.letter}`, `solution crashes:\n${res.stderr.trim()}`);
    return;
  }
  let text = readFileSync(filePath, "utf8");
  const needle = `expectedOutput: ${PLACEHOLDER}`;
  const at = text.indexOf(needle);
  if (at === -1) {
    fail(`workshop/${part.letter}`, `no ${needle} placeholder found`);
    return;
  }
  const replacement = `expectedOutput: ${JSON.stringify(res.stdout.replace(/\n$/, "").replace(/\r\n/g, "\n"))}`;
  text = text.slice(0, at) + replacement + text.slice(at + needle.length);
  writeFileSync(filePath, text);
  counts.filled++;
  console.log(`  filled workshop/${part.letter} expectedOutput`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const partArgIdx = args.indexOf("--part");
  const partLetter = partArgIdx !== -1 ? args[partArgIdx + 1]?.toUpperCase() : undefined;
  const fix = args.includes("--fix");

  if (fix) {
    if (!partLetter) {
      console.error("--fix requires --part <letter>");
      process.exit(1);
    }
    const mod = await import(`../src/content/stats/part-${partLetter.toLowerCase()}`);
    const part: StatPart = mod[`part${partLetter}`];
    const file = `src/content/stats/part-${partLetter.toLowerCase()}.ts`;
    console.log(`\n=== Computing real outputs for part ${partLetter} (${file}) ===`);
    const targets: CodeTarget[] = [];
    for (const lesson of part.lessons) {
      targets.push(...collectLessonTargets(part, lesson, file));
    }
    fixTargets(targets, file);
    fixWorkshop(part, file);
    console.log(`Filled ${counts.filled} outputs. Re-run without --fix to verify.`);
    process.exit(failures.length > 0 ? 1 : 0);
  }

  if (partLetter) {
    const mod = await import(`../src/content/stats/part-${partLetter.toLowerCase()}`);
    const part: StatPart = mod[`part${partLetter}`];
    console.log(`\n=== Verifying part ${partLetter} (${RUNNER}) ===`);
    checkSyllabus(part);
    checkStructure(part);
    checkPrereqsPartLevel(part, null);
    const targets: CodeTarget[] = [];
    for (const lesson of part.lessons) targets.push(...collectLessonTargets(part, lesson));
    verifyTargets(targets);
    // workshop solution must run and match expectedOutput
    const w = part.workshop;
    if (w.expectedOutput === "COMPUTE" || w.expectedOutput.length === 0) {
      fail(`workshop/${partLetter}`, "expectedOutput is a placeholder/empty — run --fix");
    } else {
      const res = runPython(w.solution);
      if (res.code !== 0) fail(`workshop/${partLetter}`, `solution crashes:\n${res.stderr.trim()}`);
      else if (normalize(res.stdout) !== normalize(w.expectedOutput)) {
        fail(`workshop/${partLetter}`, `expectedOutput mismatch.\n--- claimed ---\n${normalize(w.expectedOutput)}\n--- actual ---\n${normalize(res.stdout)}`);
      } else ok();
    }
  } else {
    const { STATS_COURSE } = await import("../src/content/stats");
    console.log(`\n=== Verifying the whole statistics course (${RUNNER}) ===`);
    const present = new Set(STATS_COURSE.parts.map((p) => p.letter));
    const expected = new Set(Object.keys(SYLLABUS));
    for (const letter of expected) {
      if (!present.has(letter)) fail(`assembly`, `part ${letter} is missing from the course index`);
    }
    const allSlugs = new Set<string>();
    for (const p of STATS_COURSE.parts) for (const l of p.lessons) allSlugs.add(l.slug);
    for (const part of STATS_COURSE.parts) {
      checkSyllabus(part);
      checkStructure(part);
      checkPrereqsPartLevel(part, allSlugs);
      for (const lesson of part.lessons) verifyTargets(collectLessonTargets(part, lesson));
      const w = part.workshop;
      const res = runPython(w.solution);
      if (w.expectedOutput === "COMPUTE" || w.expectedOutput.length === 0) {
        fail(`workshop/${part.letter}`, "expectedOutput is a placeholder/empty — run --fix --part " + part.letter);
      } else if (res.code !== 0) fail(`workshop/${part.letter}`, `solution crashes:\n${res.stderr.trim()}`);
      else if (normalize(res.stdout) !== normalize(w.expectedOutput)) {
        fail(`workshop/${part.letter}`, `expectedOutput mismatch.\n--- claimed ---\n${normalize(w.expectedOutput)}\n--- actual ---\n${normalize(res.stdout)}`);
      } else ok();
    }
    checkForwardOnlyAndAcyclic(STATS_COURSE);
    checkDiagnostic(STATS_COURSE);
  }

  console.log(`\n=== Statistics verification (${RUNNER}) ===`);
  console.log(`Checks+blocks: ${counts.checked}`);
  console.log(`Passed       : ${counts.passed}`);
  console.log(`Failed       : ${counts.failed}`);
  if (failures.length > 0) {
    console.log(`\n--- FAILURES ---`);
    for (const f of failures) console.log(`\n* ${f}`);
    process.exit(1);
  } else {
    console.log(`\nAll statistics outputs are real, all lessons complete, the graph is honest.`);
  }
}

main();
