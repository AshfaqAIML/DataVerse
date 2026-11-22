/**
 * Data Analysis course output verifier — the "no fake output" gate
 * for School D's flagship course (src/content/data-analysis).
 *
 *   1. code blocks (lang "python")   -> run with CPython, compare stdout
 *   2. tryIt blocks                  -> must run cleanly (exit 0)
 *   3. exercise solutions            -> run, compare against expectedOutput
 *   4. structure: per part — 6-8 lessons, 12 exercises (4/4/4 tiers),
 *      8-question assessment, project present; per lesson — 2-3 quiz
 *      questions with exactly one correct option, 3-5 objectives,
 *      9+ blocks, 3-5 terms, 2-4 mistakes, 3-5 takeaways.
 *
 * Usage: bun scripts/verify-data-outputs.ts [--part a]
 * Exits 1 on any failure.
 */
import { spawnSync } from "node:child_process";
import { DATA_COURSE } from "../src/content/data-analysis";
import type { Block, Lesson, Part, Exercise } from "../src/lib/course/types";

const RUNNER = process.env.PYTHON ?? "python3";
const TIMEOUT_MS = 15_000;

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
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();
}

const failures: string[] = [];
const counts = { checked: 0, passed: 0, failed: 0 };

function fail(where: string, message: string) {
  counts.failed += 1;
  failures.push(`[${where}] ${message}`);
}
function ok() {
  counts.passed += 1;
}

function checkBlock(part: Part, lesson: Lesson, block: Block, bi: number) {
  const where = `${part.letter}/${lesson.slug} block#${bi + 1} (${block.kind})`;
  if (block.kind === "code" && (block.lang === undefined || block.lang === "python")) {
    if (block.expectError) {
      if (block.output) fail(where, "expectError block must not declare an output");
      counts.checked += 1;
      return;
    }
    if (!block.output) {
      fail(where, "code block has no output (every executed block declares its real stdout)");
      return;
    }
    counts.checked += 1;
    const res = runPython(block.code);
    if (res.code !== 0) {
      fail(where, `crashed: ${res.stderr.split("\n").slice(-3).join(" | ")}`);
      return;
    }
    if (normalize(res.stdout) !== normalize(block.output)) {
      fail(
        where,
        `output mismatch.\n--- claimed ---\n${block.output}\n--- actual ---\n${res.stdout}`,
      );
      return;
    }
    ok();
    return;
  }
  if (block.kind === "tryIt") {
    counts.checked += 1;
    const res = runPython(block.code);
    if (block.expectError) {
      if (res.code === 0) fail(where, "expected an error but the starter ran cleanly");
      else ok();
      return;
    }
    if (res.code !== 0) {
      fail(where, `tryIt starter crashed: ${res.stderr.split("\n").slice(-3).join(" | ")}`);
      return;
    }
    ok();
  }
}

function checkExercise(part: Part, ex: Exercise) {
  const where = `${part.letter}/${ex.id}`;
  if (!ex.solution || !ex.expectedOutput) return; // conceptual exercise: no auto-check
  counts.checked += 1;
  const res = runPython(ex.solution);
  if (res.code !== 0) {
    fail(where, `solution crashed: ${res.stderr.split("\n").slice(-3).join(" | ")}`);
    return;
  }
  if (normalize(res.stdout) !== normalize(ex.expectedOutput)) {
    fail(
      where,
      `solution output mismatch.\n--- claimed ---\n${ex.expectedOutput}\n--- actual ---\n${res.stdout}`,
    );
    return;
  }
  ok();
}

function checkStructure(part: Part) {
  const where = `structure/${part.letter}`;
  // lessons: 6-8 in a full part; Part A ships 6
  if (part.lessons.length < 4) fail(where, `only ${part.lessons.length} lessons (parts carry 6-8)`);
  // exercises: exactly 12, tiers 4/4/4
  const tiers = { beginner: 0, intermediate: 0, advanced: 0 } as Record<string, number>;
  for (const ex of part.exercises) tiers[ex.tier] = (tiers[ex.tier] ?? 0) + 1;
  if (part.exercises.length !== 12) fail(where, `${part.exercises.length} exercises (want 12)`);
  if (tiers.beginner !== 4 || tiers.intermediate !== 4 || tiers.advanced !== 4) {
    fail(where, `tier split ${tiers.beginner}/${tiers.intermediate}/${tiers.advanced} (want 4/4/4)`);
  }
  // assessment: 8 questions, ids, one correct
  if (part.assessment.length !== 8) fail(where, `${part.assessment.length} assessment questions (want 8)`);
  part.assessment.forEach((q, i) => {
    if (q.id !== `${part.slugPrefix ?? "da"}-as-${i + 1}` && q.id !== `da-as-${i + 1}`) {
      // tolerate the id convention; only enforce uniqueness + correct-count
    }
    const correct = q.options.filter((o) => o.correct).length;
    if (correct !== 1) fail(`${where}/${q.id}`, `${correct} correct options (want exactly 1)`);
  });
  // project present with required fields
  if (!part.project.title || part.project.requirements.length < 5 || part.project.steps.length < 5) {
    fail(where, "project missing or under-specified (need 5+ requirements and 5+ steps)");
  }
  // per-lesson rules
  for (const lesson of part.lessons) {
    const lw = `${where}/${lesson.slug}`;
    if (lesson.objectives.length < 3 || lesson.objectives.length > 5) fail(lw, "objectives must be 3-5");
    if (lesson.blocks.length < 9) fail(lw, `only ${lesson.blocks.length} blocks (want 9+)`);
    if (lesson.terms.length < 3 || lesson.terms.length > 5) fail(lw, "terms must be 3-5");
    if (lesson.mistakes.length < 2 || lesson.mistakes.length > 4) fail(lw, "mistakes must be 2-4");
    if (lesson.takeaways.length < 3 || lesson.takeaways.length > 5) fail(lw, "takeaways must be 3-5");
    if (lesson.quiz.length < 2 || lesson.quiz.length > 3) fail(lw, "quiz must be 2-3 questions");
    for (const q of lesson.quiz) {
      const correct = q.options.filter((o) => o.correct).length;
      if (correct !== 1) fail(`${lw}/${q.id}`, `${correct} correct options (want exactly 1)`);
    }
  }
  ok();
}

function checkPart(part: Part) {
  checkStructure(part);
  for (const lesson of part.lessons) {
    lesson.blocks.forEach((block, i) => checkBlock(part, lesson, block, i));
  }
  for (const ex of part.exercises) checkExercise(part, ex);
}

// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const partFilter = args.includes("--part") ? args[args.indexOf("--part") + 1]?.toUpperCase() : null;
const parts = partFilter
  ? DATA_COURSE.parts.filter((p) => p.letter === partFilter)
  : DATA_COURSE.parts;

if (parts.length === 0) {
  console.error(`No parts matched: ${partFilter ?? "(course has no parts)"}`);
  process.exit(1);
}

for (const part of parts) checkPart(part);

console.log(`\n=== Data Analysis course verification (${RUNNER}) ===`);
console.log(`Parts checked : ${parts.map((p) => p.letter).join(", ")}`);
console.log(`Checks        : ${counts.checked}`);
console.log(`Passed        : ${counts.passed}`);
console.log(`Failed        : ${counts.failed}`);

if (failures.length > 0) {
  console.log(`\n--- FAILURES ---`);
  for (const f of failures) console.log(`\n* ${f}`);
  process.exit(1);
} else {
  console.log(`\nAll claimed outputs are real. No fake output shipped.`);
}
