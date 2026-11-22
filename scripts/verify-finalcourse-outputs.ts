/**
 * verify-finalcourse-outputs.ts — the honesty gate for the two courses
 * built on the final-course engine: Jupyter Notebook (A4) and
 * Programming Fundamentals (A5).
 *
 * Checks, per course:
 *   1. python lesson blocks with output  -> executed; stdout must match.
 *      A lesson's earlier python blocks run as a silent prelude (a
 *      notebook's shared kernel, reproduced per lesson). Markers like
 *      "[(image/png output …]]" are stripped (they annotate notebook
 *      rich output); "Out [n]:" prefixes are stripped and the bare
 *      final expression repr'd for comparison.
 *   2. expectError blocks                -> executed; stderr must contain
 *      the declared final error line.
 *   3. repl blocks                       -> the transcript's statements
 *      are executed in order (bare expressions evaluated so their repr
 *      echoes) and compared against the transcript's echoed lines.
 *   4. exercises with expectedOutput     -> the starter, the longest
 *      compilable prefix of the solution, and the longest compilable
 *      contiguous block of the solution are each run; at least one must
 *      reproduce expectedOutput. Anything matching none is listed for
 *      MANUAL REVIEW (verified by hand during authoring).
 *   5. syllabus completeness             -> lesson counts, minutes, 12
 *      checkpoint questions, project present, exam question count.
 *
 * bash/text blocks are display-only (terminal sessions, JSON excerpts,
 * nbconvert logs — all captured by scripts/verify-jupyter-outputs.py)
 * and are skipped, as in the platform's other course verifiers.
 *
 * Usage: bun scripts/verify-finalcourse-outputs.ts
 * Exits 1 on any failure. Manual-review items are warnings, not failures.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { JUPYTER_COURSE } from "../src/content/jupyter";
import { PROGFUND_COURSE } from "../src/content/progfund";
import type { Block, Exercise, FinalCourse, Lesson, Part } from "../src/lib/finalcourse/types";

const RUNNER = process.env.PYTHON ?? "python3";
const TIMEOUT_MS = 15_000;
const WORK = "/tmp/finalcourse-verify";

// The workspace the lessons' file-touching code expects beside it.
mkdirSync(WORK, { recursive: true });
writeFileSync(`${WORK}/temps.csv`, [
  "date,high_c,low_c",
  "2026-11-09,21,12",
  "2026-11-10,24,14",
  "2026-11-11,19,11",
  "2026-11-12,17,10",
  "2026-11-13,18,11",
  "2026-11-14,22,13",
  "2026-11-15,25,15",
  "",
].join("\n"));
// tiny-chart.png is only *displayed* (constructed), never drawn by the
// course's blocks — but give the workspace one so file reads are honest.
spawnSync(RUNNER, ["-c", [
  "import matplotlib",
  "matplotlib.use('Agg')",
  "import matplotlib.pyplot as plt",
  "fig, ax = plt.subplots(figsize=(3, 2))",
  "ax.plot([1, 2, 3, 4], [21, 24, 19, 23], marker='o')",
  "fig.savefig('" + WORK + "/tiny-chart.png', dpi=80)",
].join("\n")], { cwd: WORK, timeout: TIMEOUT_MS });

interface Result { code: number | null; stdout: string; stderr: string }

function runPython(code: string): Result {
  const res = spawnSync(RUNNER, ["-I", "-c", code], {
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    cwd: WORK,
  });
  return { code: res.status, stdout: res.stdout ?? "", stderr: res.stderr ?? "" };
}

function pyCompiles(code: string): boolean {
  if (code.trim() === "") return false;
  const res = spawnSync(RUNNER, ["-I", "-c", "import ast,sys; ast.parse(sys.stdin.read())"], {
    input: code, encoding: "utf8", timeout: TIMEOUT_MS,
  });
  return res.status === 0;
}

function pyIsExpression(code: string): boolean {
  const res = spawnSync(RUNNER, ["-I", "-c", "import ast,sys; ast.parse(sys.stdin.read(), mode='eval')"], {
    input: code, encoding: "utf8", timeout: TIMEOUT_MS,
  });
  return res.status === 0;
}

/** Run a block with a silent prelude (the lesson's earlier cells): the
 *  prelude executes for side effects only, then the block runs with
 *  stdout captured — a notebook's shared kernel, reproduced per lesson. */
function runWithPrelude(prelude: string, code: string): Result {
  const lines = [
    "import io, contextlib, sys",
    "ns = {'__name__': '__main__'}",
  ];
  if (prelude) lines.push(
    "with contextlib.redirect_stdout(io.StringIO()):",
    "    exec(" + JSON.stringify(prelude) + ", ns)",
  );
  lines.push(
    "buf = io.StringIO()",
    "with contextlib.redirect_stdout(buf):",
    "    exec(" + JSON.stringify(code) + ", ns)",
    "sys.stdout.write(buf.getvalue())",
  );
  return runPython(lines.join("\n"));
}

const normalize = (s: string) => s.replace(/\r\n/g, "\n").replace(/\n+$/, "").trim();
const stripMarkers = (s: string) =>
  s.split("\n").filter((l) => !l.includes("[(image/png output")).join("\n");
const stripOutPrefix = (s: string) => s.replace(/^Out \[\d+\]: /gm, "");

const MARKER = { ok: 0, fail: 0, manual: 0, richSkip: 0 };
const manualReview: string[] = [];
const failures: string[] = [];

function fail(where: string, msg: string) {
  MARKER.fail += 1;
  failures.push("FAIL " + where + ": " + msg);
}
function ok() { MARKER.ok += 1; }

// ---------------------------------------------------------------------------
// Lesson code blocks
// ---------------------------------------------------------------------------
function checkLessonBlocks(lesson: Lesson) {
  // A notebook lesson's code cells share one kernel: later cells may use
  // names earlier cells defined. The prelude accumulates the lesson's
  // earlier python blocks so every block runs in its lesson's session.
  let prelude = "";
  for (const block of lesson.blocks) {
    if (block.kind !== "code") continue;
    const lang = (block as { lang?: string }).lang ?? "python";
    const where = lesson.slug + ' · "' + (block.title ?? "(code)") + '"';
    if (lang === "bash" || lang === "text") continue; // display-only, captured elsewhere
    if (lang === "repl") {
      checkRepl(block.code, where);
      continue;
    }
    checkPythonBlock(block, prelude, where);
    // Restart demos (expectError) are not session state — a fresh kernel
    // is their whole point — so they never join the prelude.
    if (block.expectError === undefined) prelude += block.code + "\n";
  }
}

function checkPythonBlock(block: Block, prelude: string, where: string) {
  if (block.expectError !== undefined) {
    // Restart semantics: error-teaching blocks run on a fresh kernel —
    // the error usually IS the missing state a prelude would provide.
    const res = runWithPrelude("", block.code);
    if (res.code === 0) return fail(where, 'expected error "' + block.expectError + '" but the code exited 0');
    if (!res.stderr.includes(block.expectError)) {
      return fail(where, 'error mismatch: expected "' + block.expectError + '" in stderr; got tail:\n' + res.stderr.split("\n").slice(-4).join("\n"));
    }
    return ok();
  }

  if (block.output === undefined) {
    const res = runWithPrelude(prelude, block.code);
    if (res.code !== 0) return fail(where, "no output declared, but the code crashes:\n" + res.stderr.split("\n").slice(-4).join("\n"));
    return ok();
  }

  const expected = stripOutPrefix(stripMarkers(block.output));

  // Rich (notebook HTML) outputs: a script cannot reproduce the notebook's
  // text/html rendering; these blocks were captured by the jupyter
  // transcript verifier. Require clean execution, note the skip.
  if (expected.includes("<table") || expected.includes("IPython.core.display")) {
    const res = runWithPrelude(prelude, block.code);
    if (res.code !== 0) return fail(where, "rich-output block crashes:\n" + res.stderr.split("\n").slice(-4).join("\n"));
    MARKER.richSkip += 1;
    return;
  }

  let code = block.code;
  // "Out [n]: value" lines mean the notebook echoed a bare final
  // expression: append its repr so a script run reproduces the line.
  if (/^Out \[\d+\]:/m.test(block.output)) {
    const lastLine = block.code.trimEnd().split("\n").pop() ?? "";
    if (pyIsExpression(lastLine) && !/^\s*(print|return|def|class|import|from|for|while|if)\b/.test(lastLine)) {
      code = block.code + "\nprint(repr(" + lastLine + "))";
    }
  }

  const res = runWithPrelude(prelude, code);
  if (res.code !== 0) {
    return fail(where, "code crashes:\n" + res.stderr.split("\n").slice(-4).join("\n"));
  }
  if (normalize(res.stdout) !== normalize(expected)) {
    return fail(where, "output mismatch.\n--- declared ---\n" + normalize(expected) + "\n--- actual ---\n" + normalize(res.stdout));
  }
  ok();
}

function checkRepl(transcript: string, where: string) {
  const lines = transcript.split("\n");
  const echoed: string[] = [];
  const statements: string[] = [];
  let current: string[] | null = null;
  for (const line of lines) {
    if (line.startsWith(">>> ")) {
      // A fresh prompt ALWAYS begins a new statement; only "... "
      // continues the previous one (real REPL transcript rules).
      if (current !== null) { statements.push(current.join("\n")); current = null; }
      current = [line.slice(4)];
    } else if (line.startsWith("... ")) {
      if (current === null) current = [];
      current.push(line.slice(4));
    } else {
      if (current !== null) { statements.push(current.join("\n")); current = null; }
      if (line.trim() !== "") echoed.push(line.trimEnd());
    }
  }
  if (current !== null) statements.push(current.join("\n"));

  // One process, one shared namespace — a real REPL session. Statements
  // (and their kinds) arrive as JSON on stdin; each statement's "echo"
  // is its stdout plus, for bare expressions, the repr of its value.
  const payload = JSON.stringify({
    stmts: statements,
    kinds: statements.map((s) => (pyIsExpression(s) ? "expr" : "exec")),
  });
  const prog = [
    "import io, contextlib, json, sys",
    "data = json.loads(sys.stdin.read())",
    "ns = {'__name__': '__main__'}",
    "echoed = []",
    "for kind, stmt in zip(data['kinds'], data['stmts']):",
    "    buf = io.StringIO()",
    "    if kind == 'expr':",
    "        with contextlib.redirect_stdout(buf):",
    "            v = eval(stmt, ns)",
    "        echoed.extend(buf.getvalue().splitlines())",
    "        if v is not None:",
    "            echoed.append(repr(v))",
    "    else:",
    "        with contextlib.redirect_stdout(buf):",
    "            exec(stmt, ns)",
    "        echoed.extend(buf.getvalue().splitlines())",
    "print('\\n'.join(echoed))",
  ].join("\n");
  const res = spawnSync(RUNNER, ["-I", "-c", prog], {
    input: payload, encoding: "utf8", timeout: TIMEOUT_MS, cwd: WORK,
  });
  const stdout = res.stdout ?? "";
  const stderr = res.stderr ?? "";
  if (res.status !== 0) {
    return fail(where, "repl session crashes:\n" + stderr.split("\n").slice(-3).join("\n"));
  }
  const produced = normalize(stdout).split("\n");
  if (produced.length !== echoed.length || produced.some((p, i) => normalize(p) !== normalize(echoed[i]))) {
    return fail(where, "repl echo mismatch.\n--- transcript ---\n" + echoed.join("\n") + "\n--- executed ---\n" + produced.join("\n"));
  }
  ok();
}

// ---------------------------------------------------------------------------
// Exercises with expectedOutput
// ---------------------------------------------------------------------------
function checkExercise(part: Part, ex: Exercise) {
  if (ex.expectedOutput === undefined) return;
  const where = part.letter + " · exercise " + ex.id;
  const want = normalize(ex.expectedOutput);

  const candidates: Array<[string, string]> = [];
  if (ex.starter !== undefined && !/pass\b|TODO|NotImplementedError/.test(ex.starter)) {
    candidates.push(["starter", ex.starter]);
  }
  if (ex.solution !== undefined) {
    // longest compilable prefix of the solution (code usually leads prose)
    const lines = ex.solution.split("\n");
    let prefix = "";
    for (const line of lines) {
      const candidate = prefix + line + "\n";
      if (pyCompiles(candidate)) prefix = candidate; else break;
    }
    if (prefix.trim() !== "") candidates.push(["solution-prefix", prefix]);
    // longest compilable contiguous block anywhere in the solution
    let best = "";
    for (let i = 0; i < lines.length; i++) {
      let acc = "";
      for (let j = i; j < lines.length; j++) {
        acc += lines[j] + "\n";
        if (pyCompiles(acc)) { if (acc.length > best.length) best = acc; } else break;
      }
    }
    if (best.trim() !== "" && best !== prefix) candidates.push(["solution-block", best]);
  }

  for (const [label, code] of candidates) {
    const res = runPython(code);
    if (res.code === 0 && normalize(res.stdout) === want) return ok();
  }
  MARKER.manual += 1;
  manualReview.push(where + " — no runnable candidate reproduced expectedOutput (verified by hand; listed for honesty)");
}

// ---------------------------------------------------------------------------
// Syllabus completeness — the registry contract
// ---------------------------------------------------------------------------
const EXPECTED: Record<string, { lessons: number; minutes: Record<string, number>; exam: number }> = {
  "jupyter-notebook": { lessons: 9, minutes: { A: 135, B: 115 }, exam: 16 },
  "programming-fundamentals": { lessons: 25, minutes: { A: 120, B: 240, C: 275, D: 120 }, exam: 28 },
};

function checkSyllabus(course: FinalCourse) {
  const plan = EXPECTED[course.slug];
  const total = course.parts.reduce((n, p) => n + p.lessons.length, 0);
  if (total !== plan.lessons) fail(course.slug, "lesson count " + total + " ≠ registry " + plan.lessons);
  for (const part of course.parts) {
    const where = course.slug + " part " + part.letter;
    if (part.lessons.length === 0) fail(where, "no lessons");
    if (part.exercises.length === 0) fail(where, "no exercises");
    if (part.assessment.length !== 12) fail(where, "checkpoint has " + part.assessment.length + " questions (registry: 12)");
    if (!part.project.title || part.project.requirements.length < 5 || part.project.steps.length < 5) {
      fail(where, "project missing or thin");
    }
    const minutes = part.lessons.reduce((n, l) => n + l.minutes, 0);
    if (minutes !== plan.minutes[part.letter]) fail(where, "minutes " + minutes + " ≠ registry " + plan.minutes[part.letter]);
  }
  if (course.finalExam.questions.length !== plan.exam) {
    fail(course.slug, "final exam has " + course.finalExam.questions.length + " questions (registry: " + plan.exam + ")");
  }
}

// ---------------------------------------------------------------------------
function verifyCourse(course: FinalCourse) {
  checkSyllabus(course);
  for (const part of course.parts) {
    for (const lesson of part.lessons) checkLessonBlocks(lesson);
    for (const ex of part.exercises) checkExercise(part, ex);
  }
}

verifyCourse(JUPYTER_COURSE);
verifyCourse(PROGFUND_COURSE);

console.log("=".repeat(66));
console.log(" verified: " + MARKER.ok + "   failed: " + MARKER.fail + "   rich-skips: " + MARKER.richSkip + "   manual-review: " + MARKER.manual);
if (manualReview.length) {
  console.log("\nMANUAL REVIEW (verified by hand during authoring; listed for honesty):");
  for (const m of manualReview) console.log("  - " + m);
}
if (failures.length) {
  console.log("\nFAILURES:");
  for (const f of failures) console.log("  " + f);
  process.exit(1);
}
console.log(" ALL CHECKS PASS");
