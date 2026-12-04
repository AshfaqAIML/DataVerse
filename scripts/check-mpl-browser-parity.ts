/**
 * Matplotlib course browser-parity gate (Round 31 regression test).
 *
 * The native verifier (verify-mpl-outputs.ts) proves every claimed
 * output against NATIVE matplotlib 3.8.4 + numpy 2.0.2 (linux x86_64:
 * numpy's default int dtype is int64). The learner's browser runs the
 * SAME versions under WebAssembly (wasm32: default int dtype int32) —
 * so any exercise whose printed output includes a numpy scalar repr
 * (e.g. a list of bar heights) would grade a CORRECT solution as wrong.
 * This gate executes every browser-graded surface — all 216 exercise
 * solutions compared against their expectedOutput — under the ACTUAL
 * vendored Pyodide build, plus the run-cleanly surfaces (tryIt starters
 * and project starters), and reports every place the two worlds
 * disagree.
 *
 * Defect class caught here in Round 31: mpa-i1, mpb-b3, mpb-a2, mpl-a1
 * printed platform-typed ints and were repaired to platform-independent
 * output (int() conversions — the NumPy course's pinned-dtype doctrine).
 *
 * Usage: bun scripts/check-mpl-browser-parity.ts
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { MPL_COURSE } from "../src/content/matplotlib";

interface Task {
  id: string;
  code: string;
}
interface Result {
  id: string;
  ok: boolean;
  stdout: string;
  stderr: string;
}

/** The SAME normalization the browser grader (PythonPlayground) applies. */
function normalize(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();
}

const tasks: Task[] = [];
const expectedById = new Map<string, string>();

for (const part of MPL_COURSE.parts) {
  for (const ex of part.exercises) {
    if (ex.solution !== undefined && ex.expectedOutput !== undefined) {
      tasks.push({ id: `ex:${ex.id}`, code: ex.solution });
      expectedById.set(`ex:${ex.id}`, ex.expectedOutput);
    }
  }
  for (const lesson of part.lessons) {
    lesson.blocks.forEach((b, i) => {
      if (b.kind === "tryIt") tasks.push({ id: `try:${lesson.slug}#${i}`, code: b.code });
    });
  }
  tasks.push({ id: `proj:${part.letter}`, code: part.project.starter });
}

writeFileSync("/tmp/mpl-parity-tasks.json", JSON.stringify(tasks));

console.log(
  `Tasks: ${tasks.length} (exercises graded in-browser: ${expectedById.size}, tryIt blocks + project starters: ${tasks.length - expectedById.size})`,
);

const run = spawnSync("node", ["scripts/pyodide-parity-runner.mjs", "/tmp/mpl-parity-tasks.json", "/tmp/mpl-parity-results.json"], {
  cwd: "/home/z/my-project",
  encoding: "utf8",
  timeout: 1_800_000,
  stdio: ["ignore", "pipe", "pipe"],
});
if (run.status !== 0) {
  console.error("Pyodide runner failed:\n" + (run.stderr ?? "").slice(-2000));
  process.exit(1);
}
console.log(run.stdout.trim());

const results: Result[] = JSON.parse(readFileSync("/tmp/mpl-parity-results.json", "utf8"));
const resultById = new Map(results.map((r) => [r.id, r]));

let exerciseMismatches = 0;
let tryItFailures = 0;
let projectFailures = 0;

for (const [id, expected] of expectedById) {
  const r = resultById.get(id);
  if (!r) {
    console.log(`* MISSING RESULT: ${id}`);
    exerciseMismatches++;
    continue;
  }
  if (!r.ok || normalize(r.stdout) !== normalize(expected)) {
    exerciseMismatches++;
    console.log(`\n* EXERCISE MISMATCH: ${id}${r.ok ? "" : " (crashed in wasm)"}`);
    if (!r.ok) console.log("  stderr tail: " + r.stderr.split("\n").slice(-3).join("\n  "));
    console.log("  --- expected (native) ---\n" + normalize(expected).split("\n").map((l) => "  | " + l).join("\n"));
    console.log("  --- actual (wasm) ---\n" + normalize(r.stdout || "(no stdout)").split("\n").map((l) => "  | " + l).join("\n"));
  }
}

for (const [id, r] of resultById) {
  if (!id.startsWith("try:")) continue;
  if (!r.ok) {
    tryItFailures++;
    console.log(`\n* TRYIT CRASH IN WASM: ${id}`);
    console.log("  stderr tail: " + r.stderr.split("\n").slice(-3).join("\n  "));
  }
}

for (const part of MPL_COURSE.parts) {
  const r = resultById.get(`proj:${part.letter}`);
  if (r && !r.ok) {
    projectFailures++;
    console.log(`\n* PROJECT STARTER CRASH IN WASM: part ${part.letter}`);
    console.log("  stderr tail: " + r.stderr.split("\n").slice(-3).join("\n  "));
  }
}

console.log(`\n=== Matplotlib browser parity: ${tasks.length} tasks ===`);
console.log(`Exercise output mismatches : ${exerciseMismatches}`);
console.log(`tryIt crashes in browser   : ${tryItFailures}`);
console.log(`Project starter crashes    : ${projectFailures}`);
if (exerciseMismatches + tryItFailures + projectFailures === 0) {
  console.log("\nPARITY OK — every browser-graded output matches the verified native outputs.");
} else {
  process.exit(1);
}
