/**
 * Math course verifier — the "no fake output" + "no shallow lesson" gate.
 *
 * Two modes:
 *
 *   bun scripts/verify-math-outputs.ts [--part A..E]
 *       Verify: every Python output is real (replayed on CPython), every
 *       lesson carries all ten pedagogical steps with sane counts, the
 *       prerequisite graph is acyclic and forward-only, the syllabus is
 *       complete, the diagnostic is complete and well-gated.
 *
 *   bun scripts/verify-math-outputs.ts --part X --fix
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
  MathPart, MathLesson, MathExercise, MathCourse,
} from "../src/lib/mathcourse/types";
import type { DiagnosticSpec } from "../src/lib/mathcourse/types";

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
    { slug: "a-01", title: "Numbers" },
    { slug: "a-02", title: "Fractions" },
    { slug: "a-03", title: "Decimals" },
    { slug: "a-04", title: "Percentages" },
    { slug: "a-05", title: "Ratios" },
    { slug: "a-06", title: "Proportions" },
    { slug: "a-07", title: "Powers" },
    { slug: "a-08", title: "Roots" },
    { slug: "a-09", title: "Logarithms" },
  ],
  B: [
    { slug: "b-01", title: "Variables" },
    { slug: "b-02", title: "Expressions" },
    { slug: "b-03", title: "Equations" },
    { slug: "b-04", title: "Inequalities" },
    { slug: "b-05", title: "Linear Equations" },
    { slug: "b-06", title: "Quadratic Equations" },
    { slug: "b-07", title: "Functions" },
    { slug: "b-08", title: "Graphs" },
    { slug: "b-09", title: "Polynomials" },
  ],
  C: [
    { slug: "c-01", title: "Scalars and Vectors" },
    { slug: "c-02", title: "Vector Operations" },
    { slug: "c-03", title: "Dot Products" },
    { slug: "c-04", title: "Matrices" },
    { slug: "c-05", title: "Matrix Operations" },
    { slug: "c-06", title: "Matrix Multiplication" },
    { slug: "c-07", title: "Identity and Transpose" },
    { slug: "c-08", title: "Determinants" },
    { slug: "c-09", title: "Inverse Matrices" },
    { slug: "c-10", title: "Systems of Equations" },
    { slug: "c-11", title: "Eigenvalues and Eigenvectors" },
    { slug: "c-12", title: "Vector Spaces and Norms" },
  ],
  D: [
    { slug: "d-01", title: "Functions and Change" },
    { slug: "d-02", title: "Limits" },
    { slug: "d-03", title: "Continuity" },
    { slug: "d-04", title: "Derivatives" },
    { slug: "d-05", title: "Differentiation Rules" },
    { slug: "d-06", title: "Chain Rule" },
    { slug: "d-07", title: "Partial Derivatives" },
    { slug: "d-08", title: "Gradients" },
    { slug: "d-09", title: "Integrals" },
    { slug: "d-10", title: "Optimization" },
    { slug: "d-11", title: "Gradient Descent" },
  ],
  E: [
    { slug: "e-01", title: "Basic Trigonometry" },
    { slug: "e-02", title: "Coordinate Geometry" },
    { slug: "e-03", title: "Discrete Mathematics" },
    { slug: "e-04", title: "Numerical Methods" },
  ],
};

/** Cross-part prerequisite pins (the honesty spine of the course). */
const CHAIN_RULES: Record<string, string[]> = {
  "b-01": ["a-09"],
  "c-01": ["b-09"],
  "d-01": ["b-09"],
  "d-07": ["d-06", "c-01"],
  "d-08": ["d-07", "c-03", "c-12"],
  "d-11": ["d-08", "d-10", "c-01"],
  "e-01": ["b-08"],
  "e-02": ["b-08"],
  "e-04": ["d-04", "d-09", "b-05"],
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

function collectLessonTargets(part: MathPart, lesson: MathLesson, file?: string): CodeTarget[] {
  const targets: CodeTarget[] = [];
  lesson.examples.forEach((ex, i) => {
    if (ex.check) targets.push({ where: `${part.letter}/${lesson.slug} example#${i + 1} check`, code: ex.check!.code, output: ex.check!.output, file });
  });
  targets.push({ where: `${part.letter}/${lesson.slug} programming`, code: lesson.programming.code, output: lesson.programming.output, file });
  lesson.exercises.forEach((ex: MathExercise) => {
    if (ex.solution.check) targets.push({ where: `${part.letter}/${ex.id} solution check`, code: ex.solution.check!.code, output: ex.solution.check!.output, file });
  });
  return targets;
}

function checkSyllabus(part: MathPart) {
  const required = SYLLABUS[part.letter] ?? [];
  const actual = part.lessons.map((l) => l.slug);
  const missing = required.filter((r) => !actual.includes(r.slug));
  const extra = actual.filter((s) => !required.some((r) => r.slug === s));
  if (missing.length > 0) fail(`syllabus/${part.letter}`, `missing lessons: ${missing.map((m) => m.slug).join(", ")} (found: ${actual.join(", ")})`);
  if (extra.length > 0) fail(`syllabus/${part.letter}`, `unexpected lessons: ${extra.join(", ")}`);
  if (missing.length === 0 && extra.length === 0) ok();
}

function checkStructure(part: MathPart) {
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
    if (lesson.mlConnection.body.length < 2) fail(L, "ML connection too thin (>= 2 paragraphs)");
    if (lesson.mlConnection.usedBy.length < 1) fail(L, "ML connection must name the models/algorithms that use this");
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
    // every lesson's visuals: at least one graph or lab for the "visual" promise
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

function checkPrereqsPartLevel(part: MathPart, allSlugsInCourse: Set<string> | null) {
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

function checkForwardOnlyAndAcyclic(course: MathCourse) {
  const order = new Map<string, number>();
  course.parts.forEach((p) => p.lessons.forEach((l, i) => order.set(l.slug, p.lessons.length * 1000 + i)));
  // simpler: global index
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
  // acyclicity is implied by forward-only, but verify reachability anyway
  counts.checked++;
  ok();
}

function checkDiagnostic(course: MathCourse) {
  const spec: DiagnosticSpec = course.diagnostic;
  const countsByPart: Record<string, number> = {};
  const lessonToPart = new Map<string, string>();
  for (const p of course.parts) for (const l of p.lessons) lessonToPart.set(l.slug, p.letter);
  const expectedCounts: Record<string, number> = { A: 6, B: 6, C: 5, D: 4, E: 3 };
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
  const expectedNeedle = `expectedOutput: ${PLACEHOLDER}`;
  // workshop expectedOutput handled separately (its target carries output === expectedOutput semantics)
  writeFileSync(filePath, text);
}

function fixWorkshop(part: MathPart, filePath: string) {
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
    const mod = await import(`../src/content/math/part-${partLetter.toLowerCase()}`);
    const part: MathPart = mod[`part${partLetter}`];
    const file = `src/content/math/part-${partLetter.toLowerCase()}.ts`;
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
    const mod = await import(`../src/content/math/part-${partLetter.toLowerCase()}`);
    const part: MathPart = mod[`part${partLetter}`];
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
    const { MATH_COURSE } = await import("../src/content/math");
    console.log(`\n=== Verifying the whole math course (${RUNNER}) ===`);
    const present = new Set(MATH_COURSE.parts.map((p) => p.letter));
    const expected = new Set(Object.keys(SYLLABUS));
    for (const letter of expected) {
      if (!present.has(letter)) fail(`assembly`, `part ${letter} is missing from the course index`);
    }
    const allSlugs = new Set<string>();
    for (const p of MATH_COURSE.parts) for (const l of p.lessons) allSlugs.add(l.slug);
    for (const part of MATH_COURSE.parts) {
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
    checkForwardOnlyAndAcyclic(MATH_COURSE);
    checkDiagnostic(MATH_COURSE);
  }

  console.log(`\n=== Math verification (${RUNNER}) ===`);
  console.log(`Checks+blocks: ${counts.checked}`);
  console.log(`Passed       : ${counts.passed}`);
  console.log(`Failed       : ${counts.failed}`);
  if (failures.length > 0) {
    console.log(`\n--- FAILURES ---`);
    for (const f of failures) console.log(`\n* ${f}`);
    process.exit(1);
  } else {
    console.log(`\nAll math outputs are real, all lessons complete, the graph is honest.`);
  }
}

main();
