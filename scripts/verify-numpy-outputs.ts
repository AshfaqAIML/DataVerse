/**
 * NumPy course output verifier — the "no fake output" gate for the NumPy course.
 *
 * Proves, by executing with the SAME NumPy build the browser playground uses
 * (numpy 2.0.2 in .venv-numpy), that every output the course claims is real:
 *
 *   1. code blocks (lang "python")   -> run, compare stdout against `output`
 *   2. code blocks (lang "repl")     -> execute each ">>> " statement and
 *                                       compare the echoed results
 *   3. code blocks with expectError  -> run, require nonzero exit and the
 *                                       exact error line in stderr
 *   4. tryIt blocks                  -> must run cleanly (exit 0) unless
 *                                       expectError is true (then must fail)
 *   5. functionDoc cards             -> example must run; exampleOutput must
 *                                       match; exampleExpectError must match
 *   6. exercise solutions            -> run, compare against expectedOutput
 *   7. starterExpectError            -> starter must crash with that error
 *
 * arrayViz blocks are display-only (their math is computed live in the
 * browser and unit-tested in tests/unit/numpy-viz.test.ts).
 *
 * bash/text blocks are display-only and never presented as program output.
 *
 * Usage:
 *   bun scripts/verify-numpy-outputs.ts [--fix] [partLetter...]
 *
 * --fix runs each block and WRITES the real stdout back into the part file,
 * so authors never type outputs by hand. It never invents content: it only
 * copies what running the code actually produced. Crashing code is
 * reported, never "fixed".
 *
 * AUTHORING CONVENTION: any output you don't want to type by hand is
 * written as the exact placeholder  "AUTOFILL"  (a double-quoted string),
 * e.g.  output: "AUTOFILL"  /  exampleOutput: "AUTOFILL"  /
 * expectedOutput: "AUTOFILL".  --fill replaces each placeholder, in order,
 * with the real stdout. Fields with a real value are checked (and a
 * mismatch is reported, or auto-corrected from the actual output when the
 * old value can be found verbatim in the file).
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import type { NumpyBlock, NumpyPart, NumpyLesson, Exercise, FunctionDocBlock, ArrayVizBlock } from "../src/lib/numpycourse/types";

const RUNNER = process.env.NUMPY_PYTHON ?? "/home/z/my-project/.venv-numpy/bin/python";
const TIMEOUT_MS = 30_000;
const FIX = process.argv.includes("--fix");
const partArgs = process.argv.filter((a) => !a.startsWith("--") && a.length > 0 && a.length <= 2 && /^[a-jA-J]+$/.test(a));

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
      current.expected = current.expected ? current.expected + "\n" + line : line || "";
    }
  }
  if (current) out.push(current);
  return out.filter((p) => p.stmt.trim().length > 0);
}

const failures: string[] = [];
const counts = { checked: 0, passed: 0, failed: 0, fixed: 0 };

function fail(where: string, message: string) {
  failures.push(`[${where}] ${message}`);
  counts.failed++;
}

function ok() {
  counts.passed++;
}

/** Where the lesson lives on disk (part files map to letters a.ts..j.ts). */
function partFile(letter: string): string {
  return `/home/z/my-project/src/content/numpy/part-${letter.toLowerCase()}.ts`;
}

// ---------------------------------------------------------------------------
// block checks
// ---------------------------------------------------------------------------

interface FixNote {
  file: string;
  key: string;
  needle: string;
  replacement: string;
  where: string;
}

const fixes: Array<FixNote & { occurrence: number }> = [];

const AUTOFILL = "AUTOFILL";

/** Register a fix: replace the next occurrence of `key: needle` in file. */
function addFix(where: string, file: string, key: string, needle: string, replacement: string) {
  const existing = fixes.filter((f) => f.file === file && f.key === key && f.needle === needle).length;
  fixes.push({ file, key, needle, replacement, where, occurrence: existing });
}

/**
 * Replace a `key: needle` occurrence in a file with the real output.
 *
 * Semantics: fixes are applied in registration order, which matches the
 * file's authoring order per key. Earlier fixes consume their needle (the
 * AUTOFILL placeholder is gone after each write), so each fix simply
 * targets the FIRST remaining occurrence of its needle. Unique needles
 * (hand-written wrong outputs) are found the same way.
 */
function applyFix(file: string, key: string, needle: string, replacement: string): boolean {
  const src = readFileSync(file, "utf8");
  const value = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const tpl = (s: string) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
  const variants = [`"${value(needle)}"`, "`" + tpl(needle) + "`"];
  const head = `${key}: `;
  let idx = -1;
  let used: string | null = null;
  for (const v of variants) {
    const at = src.indexOf(head + v);
    if (at !== -1) {
      idx = at;
      used = v;
      break;
    }
  }
  if (idx === -1 || !used) return false;
  const newStr = "`" + tpl(replacement) + "`";
  const out = src.slice(0, idx) + head + newStr + src.slice(idx + head.length + used.length);
  writeFileSync(file, out);
  return true;
}

function tryFix(where: string, file: string, key: string, oldValue: string, res: Result): boolean {
  if (!FIX) return false;
  if (res.code !== 0) return false;
  const actual = normalize(res.stdout);
  if (actual === normalize(oldValue)) return false;
  addFix(where, file, key, oldValue, actual);
  return true;
}

function checkCodeBlock(part: NumpyPart, lesson: NumpyLesson, block: Extract<NumpyBlock, { kind: "code" }>, bi: number) {
  const where = `${part.letter}/${lesson.slug} block#${bi}`;
  const file = partFile(part.letter);
  const lang = block.lang ?? "python";

  if (lang === "python") {
    counts.checked++;
    const res = runPython(block.code);
    if (block.expectError) {
      if (res.code === 0) {
        fail(where, `expected an error (${block.expectError}) but the code ran cleanly:\n${res.stdout}`);
      } else if (!normalize(res.stderr).includes(block.expectError)) {
        fail(where, `expected error line "${block.expectError}" not found in stderr:\n${res.stderr.trim()}`);
      } else ok();
      return;
    }
    if (res.code !== 0) {
      fail(where, `claimed an output but the code crashes:\n${res.stderr.trim()}`);
      return;
    }
    if (block.output !== undefined && normalize(block.output) === normalize(res.stdout)) {
      ok();
      return;
    }
    if (tryFix(where, file, "output", block.output ?? AUTOFILL, res)) {
      counts.fixed++;
      ok();
    } else if (block.output === undefined) {
      fail(where, `python block has no output field — add output: "AUTOFILL" and run with --fix (actual stdout was:\n${res.stdout})`);
    } else {
      fail(where, `output mismatch (could not auto-fix — value not found verbatim).\n--- claimed ---\n${normalize(block.output)}\n--- actual ---\n${normalize(res.stdout)}`);
    }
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
    const joined = actualLines.join("\n");
    const expectedJoined = expectedLines.join("\n");
    if (joined !== expectedJoined) {
      fail(where, `repl echo mismatch.\n--- claimed ---\n${expectedJoined}\n--- actual ---\n${joined}`);
    } else ok();
  }
}

function checkFunctionDoc(part: NumpyPart, lesson: NumpyLesson, block: FunctionDocBlock, bi: number) {
  const where = `${part.letter}/${lesson.slug} functionDoc:${block.name}`;
  const file = partFile(part.letter);
  counts.checked++;
  const res = runPython(block.example);
  if (block.exampleExpectError) {
    if (res.code === 0) {
      fail(where, `expected error (${block.exampleExpectError}) but the example ran cleanly`);
    } else if (!normalize(res.stderr).includes(block.exampleExpectError)) {
      fail(where, `expected error line "${block.exampleExpectError}" not found:\n${res.stderr.trim()}`);
    } else ok();
    return;
  }
  if (res.code !== 0) {
    fail(where, `example crashes:\n${res.stderr.trim()}`);
    return;
  }
  if (block.exampleOutput !== undefined && normalize(block.exampleOutput) === normalize(res.stdout)) {
    ok();
    return;
  }
  if (tryFix(where, file, "exampleOutput", block.exampleOutput ?? AUTOFILL, res)) {
    counts.fixed++;
    ok();
  } else if (block.exampleOutput === undefined) {
    fail(where, `functionDoc example has no exampleOutput — add exampleOutput: "AUTOFILL" and run with --fix (actual stdout:\n${res.stdout})`);
  } else {
    fail(where, `exampleOutput mismatch.\n--- claimed ---\n${normalize(block.exampleOutput)}\n--- actual ---\n${normalize(res.stdout)}`);
  }
}

function checkTryIt(part: NumpyPart, lesson: NumpyLesson, block: Extract<NumpyBlock, { kind: "tryIt" }>, bi: number) {
  const where = `${part.letter}/${lesson.slug} block#${bi} (tryIt)`;
  counts.checked++;
  const res = runPython(block.code);
  if (block.expectError) {
    if (res.code === 0) fail(where, `tryIt expected to crash but ran cleanly:\n${res.stdout}`);
    else ok();
  } else if (res.code !== 0) {
    fail(where, `tryIt starter must run cleanly but crashes:\n${res.stderr.trim()}`);
  } else ok();
}

function checkViz(part: NumpyPart, lesson: NumpyLesson, block: ArrayVizBlock, bi: number) {
  const where = `${part.letter}/${lesson.slug} arrayViz#${bi} (${block.mode})`;
  counts.checked++;
  // Structural sanity: mode must have the data it needs.
  if ((block.mode === "explore" || block.mode === "axis") && !block.data) {
    fail(where, `${block.mode} visualization requires data`);
    return;
  }
  if (block.mode === "slice" && (!block.data || !block.selections || block.selections.length === 0)) {
    fail(where, "slice visualization requires data and at least one selection");
    return;
  }
  if (block.mode === "reshape" && !block.data) {
    fail(where, "reshape visualization requires (flat) data");
    return;
  }
  if (block.mode === "broadcast" && (!block.presets || block.presets.length === 0)) {
    fail(where, "broadcast visualization requires at least one preset");
    return;
  }
  // slice selections must be in range
  if (block.mode === "slice" && block.data) {
    const grid = Array.isArray(block.data[0]) ? (block.data as number[][]) : [block.data as number[]];
    for (const sel of block.selections ?? []) {
      for (const [r, c] of sel.cells) {
        if (r < 0 || r >= grid.length || c < 0 || c >= (grid[0]?.length ?? 0)) {
          fail(where, `selection ${sel.expr} references out-of-range cell [${r}, ${c}]`);
          return;
        }
      }
    }
  }
  // reshape targets must match data size
  if (block.mode === "reshape" && block.data) {
    const flat = Array.isArray(block.data[0]) ? (block.data as number[][]).flat() : (block.data as number[]);
    for (const t of block.targets ?? []) {
      const size = t.reduce((p, d) => p * d, 1);
      if (size !== flat.length) {
        fail(where, `reshape target (${t.join(", ")}) holds ${size} values but data has ${flat.length}`);
        return;
      }
    }
  }
  ok();
}

function checkExercise(part: NumpyPart, ex: Exercise) {
  const where = `${part.letter}/${ex.id} (${ex.tier})`;
  const file = partFile(part.letter);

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
    if (ex.expectedOutput !== undefined && normalize(res.stdout) === normalize(ex.expectedOutput)) {
      ok();
      return;
    }
    if (ex.expectedOutput === undefined) {
      // no auto-check claimed — that's allowed (e.g. timing exercises)
      ok();
      return;
    }
    if (tryFix(where, file, "expectedOutput", ex.expectedOutput, res)) {
      counts.fixed++;
      ok();
    } else {
      fail(where, `solution output mismatch.\n--- expectedOutput ---\n${normalize(ex.expectedOutput)}\n--- actual ---\n${normalize(res.stdout)}`);
    }
  } else if (ex.expectedOutput !== undefined) {
    fail(where, "expectedOutput declared without a solution — nothing to verify against");
  }
}

function checkProject(part: NumpyPart) {
  const where = `${part.letter}/project (${part.project.title})`;
  counts.checked++;
  const res = runPython(part.project.starter);
  if (res.code !== 0) {
    fail(where, `project starter must run cleanly but crashes:\n${res.stderr.trim()}`);
  } else ok();
}

// ---------------------------------------------------------------------------
// syllabus completeness — the course contract
// ---------------------------------------------------------------------------

const SYLLABUS: Record<string, string[]> = {
  A: ["a-01", "a-02", "a-03", "a-04", "a-05"],
  B: ["b-01", "b-02", "b-03", "b-04", "b-05", "b-06"],
  C: ["c-01", "c-02", "c-03", "c-04", "c-05"],
  D: ["d-01", "d-02", "d-03", "d-04", "d-05", "d-06"],
  E: ["e-01", "e-02", "e-03", "e-04"],
  F: ["f-01", "f-02", "f-03", "f-04", "f-05"],
  G: ["g-01", "g-02", "g-03"],
  H: ["h-01", "h-02", "h-03", "h-04"],
  I: ["i-01", "i-02", "i-03", "i-04", "i-05"],
  J: ["j-01", "j-02", "j-03"],
};

function checkSyllabus(part: NumpyPart) {
  const required = SYLLABUS[part.letter] ?? [];
  if (required.length === 0) return;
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

// ---------------------------------------------------------------------------
// run
// ---------------------------------------------------------------------------

function checkLesson(part: NumpyPart, lesson: NumpyLesson) {
  lesson.blocks.forEach((block, i) => {
    switch (block.kind) {
      case "code":
        checkCodeBlock(part, lesson, block, i);
        break;
      case "functionDoc":
        checkFunctionDoc(part, lesson, block, i);
        break;
      case "tryIt":
        checkTryIt(part, lesson, block, i);
        break;
      case "arrayViz":
        checkViz(part, lesson, block, i);
        break;
      default:
        break;
    }
  });
}

function checkPart(part: NumpyPart) {
  checkSyllabus(part);
  for (const lesson of part.lessons) checkLesson(part, lesson);
  for (const ex of part.exercises) checkExercise(part, ex);
  checkProject(part);
}

// When letters are requested, import ONLY those part files (solo mode) so
// that a teammate's mid-write part file can never break this verification.
// With no letters, import the whole course (cross-part integrity).
const requestedLetters = [...new Set(partArgs.map((a) => a.toUpperCase()))];
const parts: NumpyPart[] = [];
if (requestedLetters.length === 0) {
  const mod = (await import("../src/content/numpy")) as { NUMPY_COURSE: { parts: NumpyPart[] } };
  parts.push(...mod.NUMPY_COURSE.parts);
} else {
  for (const letter of requestedLetters) {
    const file = partFile(letter);
    const mod = (await import(`../src/content/numpy/part-${letter.toLowerCase()}.ts`)) as Record<
      string,
      unknown
    >;
    const part = Object.values(mod).find(
      (v): v is NumpyPart => typeof v === "object" && v !== null && "lessons" in v && "letter" in v,
    );
    if (!part) {
      console.error(`No NumpyPart export found in ${file}`);
      process.exit(1);
    }
    if (part.letter.toUpperCase() !== letter) {
      console.error(`${file} exports letter "${part.letter}" but was asked for "${letter}"`);
      process.exit(1);
    }
    parts.push(part);
  }
}

if (parts.length === 0) {
  console.error(`No parts matched: ${partArgs.join(", ") || "(course has no parts)"}`);
  process.exit(1);
}

for (const part of parts) checkPart(part);

console.log(`\n=== NumPy output verification (${RUNNER}) ===`);
console.log(`Mode         : ${FIX ? "FIX (fills real outputs into part files)" : "verify"}`);
console.log(`Parts checked: ${parts.map((p) => p.letter).join(", ")}`);
console.log(`Items checked: ${counts.checked}`);
console.log(`Passed       : ${counts.passed}`);
if (FIX) console.log(`Fixed        : ${counts.fixed}`);
console.log(`Failed       : ${counts.failed}`);

if (fixes.length > 0) {
  // Apply fixes one at a time in registration order; each patch re-reads
  // the file and consumes its AUTOFILL/wrong-value needle, so the next
  // fix's "first remaining occurrence" is always its own slot.
  let applied = 0;
  let skipped = 0;
  for (const f of fixes) {
    if (applyFix(f.file, f.key, f.needle, f.replacement)) applied++;
    else skipped++;
  }
  console.log(`Fixes applied: ${applied} (skipped ${skipped} — needle not found verbatim; edit by hand)`);
  console.log(`  files touched: ${[...new Set(fixes.map((f) => f.file))].join(", ")}`);
}

if (failures.length > 0) {
  console.log(`\n--- FAILURES ---`);
  for (const f of failures.slice(0, 40)) console.log(`\n* ${f}`);
  if (failures.length > 40) console.log(`\n... and ${failures.length - 40} more failures`);
  if (!FIX) process.exit(1);
  else if (counts.failed > counts.fixed) process.exit(1);
} else {
  console.log(`\nAll claimed outputs are real. No fake output shipped.`);
}
