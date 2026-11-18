/**
 * verify-classical-outputs.ts — the Classical AI course's output gate.
 *
 * Runs every executable block's code with the system python3 and
 * compares the REAL stdout against the claimed `output` /
 * `expectedOutput`. Exit 1 on any mismatch. `--fix` rewrites the
 * claimed outputs with the real ones (for autofill authoring).
 *
 * Coverage:
 *   - pythonImpl blocks (code → output, expectError)
 *   - base `code` blocks with an output claim
 *   - exercise blocks: predict-output (expectedOutput) and
 *     write-code (the solution must print the expectedOutput)
 *   - exercise battery solutions with expectedOutput
 *
 * Usage: bun scripts/verify-classical-outputs.ts [--fix]
 */
import { CLASSICAL_AI_COURSE } from "../src/content/classical-ai";
import type { ClassicalBlock, ClassicalLesson } from "../src/lib/classicalai/types";
import type { Exercise } from "../src/lib/course/types";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const FIX = process.argv.includes("--fix");
const dir = mkdtempSync(join(tmpdir(), "classical-verify-"));

function runPython(code: string): { stdout: string; stderr: string } {
  const file = join(dir, `t${Math.random().toString(36).slice(2)}.py`);
  writeFileSync(file, code, "utf8");
  try {
    const stdout = execFileSync("python3", [file], { encoding: "utf8", timeout: 20000 });
    return { stdout, stderr: "" };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string };
    return { stdout: e.stdout ?? "", stderr: e.stderr ?? "" };
  }
}

const norm = (s: string) => s.replace(/\r\n/g, "\n").replace(/\s+$/, "");

let checked = 0;
let failed = 0;
const problems: string[] = [];

function check(
  id: string,
  code: string,
  claimed: string | undefined,
  expectError?: string,
  onFix?: (real: string) => void,
) {
  checked += 1;
  const { stdout, stderr } = runPython(code);
  if (expectError) {
    const ok = stderr.includes(expectError);
    if (!ok) {
      failed += 1;
      problems.push(`${id}: expected error "${expectError}" — stderr has: ${stderr.trim().split("\n").slice(-1)[0]}`);
    }
    return;
  }
  if (claimed === undefined) return;
  if (norm(stdout) !== norm(claimed)) {
    failed += 1;
    problems.push(
      `${id}:\n  claimed: ${JSON.stringify(claimed.trim().slice(0, 120))}\n  real:    ${JSON.stringify(stdout.trim().slice(0, 120))}`,
    );
    if (FIX && onFix) onFix(stdout);
  }
}

/** A code fragment is runnable when it prints, defines its pieces and has
 *  no TODO markers. Typed-answer exercises (predict-output with prose
 *  solutions) are intentionally skipped: their expectedOutput is the
 *  answer a student TYPES, compared client-side. */
function runnable(src: string | undefined): string | null {
  if (!src) return null;
  if (src.includes("TODO")) return null;
  if (!src.includes("print(")) return null;
  return src;
}

function walkLesson(lesson: ClassicalLesson, partLetter: string) {
  for (const block of lesson.blocks) {
    const b = block as ClassicalBlock;
    if (b.kind === "pythonImpl" && !b.expectError) {
      check(`${partLetter}/${lesson.slug} pythonImpl "${b.title}"`, b.code, b.output);
    }
    if (b.kind === "pythonImpl" && b.expectError) {
      check(`${partLetter}/${lesson.slug} pythonImpl "${b.title}" (error)`, b.code, undefined, b.expectError);
    }
    if (b.kind === "code" && b.output && b.lang === "python") {
      check(`${partLetter}/${lesson.slug} code "${b.title ?? ""}"`, b.code, b.output);
    }
    if (b.kind === "exercise" && b.exerciseKind === "write-code") {
      const src = runnable(b.starter) ?? runnable(b.solution);
      if (src && b.expectedOutput) {
        check(`${partLetter}/${lesson.slug} exercise ${b.id} (write-code)`, src, b.expectedOutput);
      }
    }
    if (b.kind === "exercise" && b.exerciseKind === "predict-output" && b.starter && b.expectedOutput) {
      // predict-output with a runnable starter: the starter's real stdout
      // is the expected answer
      const src = runnable(b.starter);
      if (src) {
        check(`${partLetter}/${lesson.slug} exercise ${b.id} (predict-output starter)`, src, b.expectedOutput);
      }
    }
  }
}

function walkExercise(ex: Exercise, partLetter: string) {
  if (!ex.expectedOutput) return;
  const src = runnable(ex.starter) ?? runnable(ex.solution);
  if (src) {
    check(`${partLetter} battery ${ex.id}`, src, ex.expectedOutput);
  }
}

for (const part of CLASSICAL_AI_COURSE.parts) {
  for (const mod of part.modules) {
    for (const ch of mod.chapters) {
      for (const lesson of ch.lessons) walkLesson(lesson, part.letter);
    }
  }
  for (const ex of part.exercises) walkExercise(ex, part.letter);
}

rmSync(dir, { recursive: true, force: true });

console.log(`\n=== Classical AI course outputs ===`);
console.log(`checked: ${checked}`);
console.log(`failed : ${failed}`);
if (problems.length > 0) {
  console.log("\nProblems:");
  for (const p of problems) console.log("  -", p.split("\n").join("\n    "));
  process.exit(1);
}
console.log("ALL OUTPUTS VERIFIED ✓");
