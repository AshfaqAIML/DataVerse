/**
 * verify-one-lesson.ts — per-lesson gate for freshly dispatched lessons.
 *
 * Usage: bun scripts/verify-one-lesson.ts <path/to/lesson-x-nn.ts> [more...]
 *
 * 1. Runs every executable block's code with the system python3 and
 *    compares the REAL stdout against the claimed `output`/`expectedOutput`
 *    (same rules as verify-classical-outputs.ts).
 * 2. Auto-extracts every math mini-language expression in the lesson
 *    (math displays + derivation steps, propositions, truth-table columns,
 *    definition formal statements, predicateLogic entries/unification)
 *    and runs checkMath on each — must be null.
 * 3. Prints contract stats (block count, objectives/terms/mistakes/
 *    takeaways/quiz sizes, exercise ids, uniqueness) for a quick eyeball.
 */
import { checkMath } from "../src/lib/classicalai/mathexpr";
import type { ClassicalLesson, ClassicalBlock } from "../src/lib/classicalai/types";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.error("usage: bun scripts/verify-one-lesson.ts <lesson.ts> [...]");
  process.exit(2);
}

const dir = mkdtempSync(join(tmpdir(), "lesson-verify-"));
const norm = (s: string) => s.replace(/\r\n/g, "\n").replace(/\s+$/, "");

let checked = 0;
let failed = 0;
const problems: string[] = [];

function runPython(code: string): { stdout: string; stderr: string } {
  const file = join(dir, `t${Math.random().toString(36).slice(2)}.py`);
  writeFileSync(file, code, "utf-8");
  try {
    const stdout = execFileSync("python3", [file], { encoding: "utf-8", timeout: 20000 });
    return { stdout, stderr: "" };
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string };
    return { stdout: e.stdout ?? "", stderr: e.stderr ?? "" };
  }
}

function runnable(src: string | undefined): string | null {
  if (!src) return null;
  if (src.includes("TODO")) return null;
  if (!src.includes("print(")) return null;
  return src;
}

function fail(id: string, msg: string) {
  failed += 1;
  problems.push(`${id}: ${msg}`);
}

/* ---------------------------------------------------------------- python */

function checkPython(id: string, code: string, claimed: string | undefined, expectError?: string) {
  checked += 1;
  const { stdout, stderr } = runPython(code);
  if (expectError) {
    if (!stderr.includes(expectError)) {
      fail(id, `expected error "${expectError}" — stderr ends: ${stderr.trim().split("\n").slice(-1)[0]}`);
    }
    return;
  }
  if (claimed === undefined) return;
  if (norm(stdout) !== norm(claimed)) {
    fail(
      id,
      `output mismatch\n      claimed: ${JSON.stringify(claimed.trim().slice(0, 140))}\n      real:    ${JSON.stringify(stdout.trim().slice(0, 140))}`,
    );
  }
}

function walkPython(lesson: ClassicalLesson) {
  for (const block of lesson.blocks) {
    const b = block as ClassicalBlock & {
      output?: string; expectError?: string; code?: string; lang?: string;
      title?: string; starter?: string; solution?: string;
      expectedOutput?: string; exerciseKind?: string; id?: string;
    };
    if (b.kind === "pythonImpl") {
      checkPython(`${lesson.slug} pythonImpl "${b.title}"`, b.code!, b.output, b.expectError);
    }
    if (b.kind === "code" && b.output && b.lang === "python") {
      checkPython(`${lesson.slug} code "${b.title ?? ""}"`, b.code!, b.output);
    }
    if (b.kind === "exercise" && b.exerciseKind === "write-code") {
      const src = runnable(b.starter) ?? runnable(b.solution);
      if (src && b.expectedOutput) checkPython(`${lesson.slug} ${b.id} (write-code)`, src, b.expectedOutput);
    }
    if (b.kind === "exercise" && b.exerciseKind === "predict-output" && b.starter && b.expectedOutput) {
      const src = runnable(b.starter);
      if (src) checkPython(`${lesson.slug} ${b.id} (predict-output starter)`, src, b.expectedOutput);
    }
  }
}

/* ------------------------------------------------------------------ math */

function checkExpr(id: string, expr: string | undefined) {
  if (!expr || !expr.trim()) return;
  checked += 1;
  const err = checkMath(expr);
  if (err) fail(id, `checkMath -> ${err}\n      expr: ${expr.slice(0, 140)}`);
}

function walkMath(lesson: ClassicalLesson) {
  for (const [i, block] of lesson.blocks.entries()) {
    const b = block as ClassicalBlock & Record<string, any>;
    const tag = `${lesson.slug} block#${i} (${b.kind})`;
    if (b.kind === "math") {
      for (const [j, d] of (b.displays ?? []).entries()) checkExpr(`${tag} display[${j}]`, d.expr ?? d.formula);
      for (const [j, s] of (b.derivation?.steps ?? []).entries()) checkExpr(`${tag} derivation[${j}]`, s.expr);
    }
    if (b.kind === "propositions") {
      for (const [j, e] of (b.entries ?? []).entries()) checkExpr(`${tag} entry[${j}]`, e.formula);
    }
    if (b.kind === "truthTable") {
      for (const [j, c] of (b.columns ?? []).entries()) checkExpr(`${tag} column[${j}]`, c);
    }
    if (b.kind === "definition") {
      checkExpr(`${tag} formal`, b.formal);
    }
    if (b.kind === "predicateLogic") {
      for (const [j, e] of (b.entries ?? []).entries()) checkExpr(`${tag} entry[${j}]`, e.formula);
      for (const [j, u] of (b.unification ?? []).entries()) {
        checkExpr(`${tag} unif[${j}].lhs`, u.lhs);
        checkExpr(`${tag} unif[${j}].rhs`, u.rhs);
      }
    }
  }
}

/* -------------------------------------------------------------- contract */

function walkContract(lesson: ClassicalLesson) {
  const l = lesson as ClassicalLesson & { why?: string };
  const slug = l.slug ?? "?";
  const blocks = l.blocks.length;
  if (blocks < 8 || blocks > 16) fail(`${slug} contract`, `blocks = ${blocks} (need 8–16)`);
  if (!l.objectives || l.objectives.length < 3 || l.objectives.length > 5)
    fail(`${slug} contract`, `objectives = ${l.objectives?.length} (need 3–5)`);
  if (!l.why || l.why.length < 400) fail(`${slug} contract`, `why = ${l.why?.length} chars (need >= 400)`);
  if (!l.terms || l.terms.length < 3 || l.terms.length > 5)
    fail(`${slug} contract`, `terms = ${l.terms?.length} (need 3–5)`);
  if (!l.mistakes || l.mistakes.length < 2 || l.mistakes.length > 4)
    fail(`${slug} contract`, `mistakes = ${l.mistakes?.length} (need 2–4)`);
  if (!l.takeaways || l.takeaways.length < 3 || l.takeaways.length > 5)
    fail(`${slug} contract`, `takeaways = ${l.takeaways?.length} (need 3–5)`);
  if (!l.quiz || l.quiz.length < 2 || l.quiz.length > 3)
    fail(`${slug} contract`, `quiz = ${l.quiz?.length} (need 2–3)`);
  for (const q of l.quiz ?? []) {
    const n = (q.options ?? []).filter((o) => o.correct).length;
    if (n !== 1) fail(`${slug} quiz ${q.id}`, `${n} correct options (need exactly 1)`);
  }
  const kinds = l.blocks.map((b) => (b as { kind: string }).kind);
  const lastEx = kinds.map((k, i) => (k === "exercise" ? i : -1)).filter((i) => i >= 0);
  const after = kinds.slice(lastEx[0] ?? 0);
  if (lastEx.length > 0 && after.some((k) => k !== "exercise"))
    fail(`${slug} contract`, "non-exercise blocks appear after the first embedded exercise");
  for (const b of l.blocks as (ClassicalBlock & { id?: string })[]) {
    if ((b as { kind: string }).kind === "exercise" && !b.id?.startsWith(`${slug}-e`))
      fail(`${slug} contract`, `exercise id "${b.id}" lacks prefix ${slug}-e`);
  }
}

/* ------------------------------------------------------------------ main */

for (const target of targets) {
  const mod = await import(target.startsWith("/") ? target : join(process.cwd(), target));
  const lesson = Object.values(mod).find(
    (v) => v && typeof v === "object" && "slug" in v && "blocks" in v,
  ) as ClassicalLesson | undefined;
  if (!lesson) {
    fail(target, "no ClassicalLesson export found");
    continue;
  }
  walkPython(lesson);
  walkMath(lesson);
  walkContract(lesson);
  console.log(
    `${lesson.slug}: ${lesson.minutes}min ${lesson.kind} · blocks=${lesson.blocks.length} ` +
      `(${(lesson.blocks as { kind: string }[]).map((b) => b.kind).join(",")})`,
  );
}

rmSync(dir, { recursive: true, force: true });

console.log(`\n=== per-lesson gate ===`);
console.log(`checked: ${checked}`);
console.log(`failed : ${failed}`);
if (problems.length > 0) {
  console.log("\nProblems:");
  for (const p of problems) console.log("  -", p.split("\n").join("\n    "));
  process.exit(1);
}
console.log("LESSON VERIFIED ✓");
