/**
 * Course output verifier — the "no fake output" gate.
 *
 * Proves, by executing with CPython, that every output the course claims is
 * real:
 *
 *   1. code blocks (lang "python")   -> run, compare stdout against `output`
 *   2. code blocks (lang "repl")     -> execute each ">>> " statement and
 *                                       compare the echoed results
 *   3. code blocks with expectError  -> run, require nonzero exit and the
 *                                       exact error line in stderr
 *   4. tryIt blocks                  -> must run cleanly (exit 0) unless
 *                                       expectError is true (then must fail)
 *   5. exercise solutions            -> run, compare against expectedOutput
 *   6. starterExpectError            -> starter must crash with that error
 *
 * Bash/text blocks are display-only (terminal sessions, machine-dependent
 * versions) and are never presented as program output — they are skipped.
 *
 * Usage: bun scripts/verify-course-outputs.ts [partLetter...]
 * Exits 1 on any failure.
 */
import { spawnSync } from "node:child_process";
import { PYTHON_COURSE } from "../src/content/python";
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
  if (res.error) {
    return { code: null, stdout: "", stderr: res.error.message };
  }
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

/** Execute REPL statements with REPL semantics (eval + repr echo). */
function runRepl(statements: string[]): Result {
  const lines = ["import sys"];
  for (const stmt of statements) {
    // eval expressions and echo their repr; exec everything else
    lines.push(
      `try:`,
      `    __v = eval(${JSON.stringify(stmt)}, globals())`,
      `    if __v is not None: print(repr(__v))`,
      `except SyntaxError:`,
      `    exec(${JSON.stringify(stmt)}, globals())`,
    );
  }
  return runPython(lines.join("\n"));
}

/** Parse a REPL transcript into [statement, expectedEcho] pairs. */
function parseRepl(code: string): Array<{ stmt: string; expected: string | null }> {
  const out: Array<{ stmt: string; expected: string | null }> = [];
  let current: { stmt: string; expected: string | null } | null = null;
  for (const raw of code.split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (line.startsWith(">>> ") || line === ">>>") {
      if (current) out.push(current);
      current = { stmt: line.slice(4), expected: null };
    } else if (current) {
      // continuation prompts (...) are not supported in course content
      current.expected = current.expected
        ? current.expected + "\n" + line
        : line || "";
    }
  }
  if (current) out.push(current);
  return out.filter((p) => p.stmt.trim().length > 0);
}

const failures: string[] = [];
const counts = { checked: 0, passed: 0, failed: 0 };

function fail(where: string, message: string) {
  failures.push(`[${where}] ${message}`);
  counts.failed++;
}

function ok() {
  counts.passed++;
}

function checkBlock(part: Part, lesson: Lesson, block: Block, bi: number) {
  const where = `${part.letter}/${lesson.slug} block#${bi}`;

  if (block.kind === "code") {
    const lang = block.lang ?? "python";

    if (lang === "python") {
      counts.checked++;
      const res = runPython(block.code);
      if (block.expectError) {
        if (res.code === 0) {
          fail(where, `expected an error (${block.expectError}) but the code ran cleanly:\n${res.stdout}`);
        } else if (!normalize(res.stderr).includes(block.expectError)) {
          fail(
            where,
            `expected error line "${block.expectError}" not found in stderr:\n${res.stderr.trim()}`,
          );
        } else ok();
      } else if (block.output === undefined) {
        if (res.code !== 0) {
          fail(where, `python block crashed and declares no output/expectError:\n${res.stderr.trim()}`);
        } else {
          fail(where, "python block has neither `output` nor `expectError` — every executed block must prove its output");
        }
      } else if (res.code !== 0) {
        fail(where, `claimed an output but the code crashes:\n${res.stderr.trim()}`);
      } else if (normalize(res.stdout) !== normalize(block.output)) {
        fail(
          where,
          `output mismatch.\n--- claimed ---\n${normalize(block.output)}\n--- actual ---\n${normalize(res.stdout)}`,
        );
      } else ok();
    }

    if (lang === "repl") {
      counts.checked++;
      const pairs = parseRepl(block.code);
      const res = runRepl(pairs.map((p) => p.stmt));
      if (res.code !== 0) {
        fail(where, `repl transcript fails to execute:\n${res.stderr.trim()}`);
        return;
      }
      const actualLines = normalize(res.stdout).split("\n");
      const expectedLines = pairs
        .map((p) => (p.expected === null ? null : normalize(p.expected)))
        .filter((e): e is string => e !== null && e.length > 0);
      // Compare the echoed outputs: every non-null expected echo must appear,
      // in order, as the actual output lines.
      const joined = actualLines.join("\n");
      const expectedJoined = expectedLines.join("\n");
      if (joined !== expectedJoined) {
        fail(
          where,
          `repl echo mismatch.\n--- claimed ---\n${expectedJoined}\n--- actual ---\n${joined}`,
        );
      } else ok();
    }

    // bash / text: display-only, skipped on purpose
  }

  if (block.kind === "tryIt") {
    counts.checked++;
    const res = runPython(block.code);
    if (block.expectError) {
      if (res.code === 0) {
        fail(where, `tryIt expected to crash but ran cleanly:\n${res.stdout}`);
      } else ok();
    } else if (res.code !== 0) {
      fail(where, `tryIt starter must run cleanly but crashes:\n${res.stderr.trim()}`);
    } else ok();
  }
}

function checkExercise(part: Part, ex: Exercise) {
  const where = `${part.letter}/${ex.id} (${ex.tier})`;

  if (ex.starterExpectError) {
    counts.checked++;
    const res = runPython(ex.starter ?? "");
    if (res.code === 0) {
      fail(where, `starterExpectError declared but starter runs cleanly`);
    } else if (!normalize(res.stderr).includes(ex.starterExpectError)) {
      fail(where, `starter does not produce the declared error "${ex.starterExpectError}":\n${res.stderr.trim()}`);
    } else ok();
  }

  if (ex.solution !== undefined) {
    counts.checked++;
    const res = runPython(ex.solution);
    if (res.code !== 0) {
      fail(where, `solution crashes:\n${res.stderr.trim()}`);
      return;
    }
    if (ex.expectedOutput !== undefined) {
      if (normalize(res.stdout) !== normalize(ex.expectedOutput)) {
        fail(
          where,
          `solution output mismatch.\n--- expectedOutput ---\n${normalize(ex.expectedOutput)}\n--- actual ---\n${normalize(res.stdout)}`,
        );
      } else ok();
    } else ok();
  } else if (ex.expectedOutput !== undefined) {
    fail(where, "expectedOutput declared without a solution — nothing to verify against");
  }
}

// ---------------------------------------------------------------------------
// Syllabus completeness — the course contract. A part that is missing a
// lesson (truncated file, bad merge) fails loudly here, even if every block
// that IS present happens to verify.
// ---------------------------------------------------------------------------

/** Required lesson slugs per part letter. */
const SYLLABUS: Record<string, string[]> = {
  A: ["a-01", "a-02", "a-03", "a-04", "a-05", "a-06", "a-07", "a-08", "a-09"],
  B: ["b-01", "b-02", "b-03", "b-04", "b-05", "b-06", "b-07", "b-08", "b-09", "b-10"],
  C: ["c-01", "c-02", "c-03", "c-04", "c-05", "c-06"],
  D: ["d-01", "d-02", "d-03", "d-04", "d-05", "d-06", "d-07"],
  E: ["e-01", "e-02", "e-03", "e-04", "e-05", "e-06", "e-07", "e-08"],
  F: ["f-01", "f-02", "f-03", "f-04", "f-05", "f-06", "f-07", "f-08"],
  G: ["g-01", "g-02", "g-03", "g-04", "g-05", "g-06", "g-07", "g-08"],
  H: ["h-01", "h-02", "h-03", "h-04", "h-05", "h-06", "h-07", "h-08", "h-09"],
  I: ["i-01", "i-02", "i-03", "i-04", "i-05", "i-06", "i-07", "i-08", "i-09", "i-10"],
  J: ["j-01", "j-02", "j-03", "j-04", "j-05"],
};

function checkSyllabus(part: Part) {
  const required = SYLLABUS[part.letter] ?? [];
  if (required.length === 0) return; // syllabus not pinned for this part yet
  const actual = part.lessons.map((l) => l.slug);
  const missing = required.filter((slug) => !actual.includes(slug));
  const extra = actual.filter((slug) => !required.includes(slug));
  if (missing.length > 0) {
    fail(`syllabus/${part.letter}`, `missing lessons: ${missing.join(", ")} (found: ${actual.join(", ")})`);
  }
  if (extra.length > 0) {
    fail(`syllabus/${part.letter}`, `unexpected lessons not in syllabus: ${extra.join(", ")}`);
  }
  if (missing.length === 0 && extra.length === 0) ok();
}

function checkPart(part: Part) {
  checkSyllabus(part);
  for (const lesson of part.lessons) {
    lesson.blocks.forEach((block, i) => checkBlock(part, lesson, block, i));
  }
  for (const ex of part.exercises) checkExercise(part, ex);
}

// ---------------------------------------------------------------------------

const requested = process.argv.slice(2).map((s) => s.toUpperCase());
const parts = requested.length
  ? PYTHON_COURSE.parts.filter((p) => requested.includes(p.letter))
  : PYTHON_COURSE.parts;

if (parts.length === 0) {
  console.error(`No parts matched: ${requested.join(", ") || "(course has no parts)"}`);
  process.exit(1);
}

for (const part of parts) checkPart(part);

console.log(`\n=== Output verification (${RUNNER}) ===`);
console.log(`Parts checked : ${parts.map((p) => p.letter).join(", ")}`);
console.log(`Blocks checked: ${counts.checked}`);
console.log(`Passed        : ${counts.passed}`);
console.log(`Failed        : ${counts.failed}`);

if (failures.length > 0) {
  console.log(`\n--- FAILURES ---`);
  for (const f of failures) console.log(`\n* ${f}`);
  process.exit(1);
} else {
  console.log(`\nAll claimed outputs are real. No fake output shipped.`);
}
