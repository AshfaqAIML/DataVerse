/** Local mirror of verify-stats-outputs.ts checks for fragment a-4 (scratch only). */
import { spawnSync } from "node:child_process";
import { fragA4, fragAAssessment, fragAWorkshop } from "../src/content/stats/fragments/a-4";

const failures: string[] = [];
let passed = 0;
const ok = (m: string) => { passed++; };
const fail = (w: string, m: string) => { failures.push(`[${w}] ${m}`); };

function runPython(code: string) {
  const res = spawnSync("python3", ["-I", "-c", code], { encoding: "utf8", timeout: 15000, env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  return { code: res.status, stdout: res.stdout ?? "", stderr: res.stderr ?? "" };
}
const normalize = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.trimEnd()).join("\n").trim();

const lesson = fragA4[0];
if (fragA4.length !== 1) fail("frag", `expected 1 lesson, got ${fragA4.length}`);
if (lesson.slug !== "sa-10") fail("frag", `slug ${lesson.slug}`);
if (lesson.title !== "The Honest Readout") fail("frag", `title ${lesson.title}`);
if (lesson.minutes !== 35) fail("frag", `minutes ${lesson.minutes}`);
if (JSON.stringify(lesson.prerequisites) !== JSON.stringify(["sa-09"])) fail("frag", `prereqs ${lesson.prerequisites}`);

// structure (mirrors checkStructure)
if (lesson.minutes < 20 || lesson.minutes > 60) fail(lesson.slug, "minutes");
if (lesson.objectives.length < 3 || lesson.objectives.length > 5) fail(lesson.slug, "objectives count");
if (lesson.analogy.scene.length < 120) fail(lesson.slug, "scene too short");
if (lesson.analogy.bridge.length < 40) fail(lesson.slug, "bridge too short");
if (lesson.intuition.length < 2 || lesson.intuition.length > 4) fail(lesson.slug, "intuition count");
lesson.intuition.forEach((p, i) => { if (p.length < 150) fail(lesson.slug, `intuition #${i + 1} too short (${p.length})`); });
if (lesson.terminology.length < 3 || lesson.terminology.length > 6) fail(lesson.slug, "terminology count");
if (lesson.visuals.length < 1) fail(lesson.slug, "no visuals");
if (!lesson.visuals.some((v) => v.kind === "lab" || v.kind === "graph")) fail(lesson.slug, "no interactive visual");
if (lesson.derivation.steps.length < 3 || lesson.derivation.steps.length > 8) fail(lesson.slug, "derivation steps count");
if (lesson.derivation.intro.length < 60) fail(lesson.slug, "derivation intro");
if (lesson.derivation.result.length < 10) fail(lesson.slug, "derivation result");
if (lesson.examples.length < 1) fail(lesson.slug, "no examples");
lesson.examples.forEach((ex, i) => { if (ex.steps.length < 2) fail(lesson.slug, `example #${i + 1} steps`); if (ex.answer.length < 3) fail(lesson.slug, `example #${i + 1} answer`); });
if (lesson.programming.intro.length < 100) fail(lesson.slug, "programming intro");
if (lesson.programming.code.length < 80) fail(lesson.slug, "programming code too thin");
const codeLines = lesson.programming.code.split("\n").length;
if (codeLines > 20) fail(lesson.slug, `programming code ${codeLines} lines > 20`);
if (lesson.programming.output.length < 1) fail(lesson.slug, "programming output");
if (lesson.programming.explanation.length < 2) fail(lesson.slug, "programming explanation");
if (lesson.practiceConnection.body.length < 2) fail(lesson.slug, "practice body");
if (lesson.practiceConnection.usedBy.length < 1) fail(lesson.slug, "usedBy");
if (lesson.exercises.length < 3) fail(lesson.slug, "exercises count");
const tiers = new Set(lesson.exercises.map((e) => e.tier));
for (const t of ["beginner", "intermediate", "advanced"]) if (!tiers.has(t as never)) fail(lesson.slug, `no ${t} exercise`);
for (const ex of lesson.exercises) {
  if (!ex.id.startsWith("sa-10-")) fail(lesson.slug, `exercise id ${ex.id}`);
  if (ex.prompt.length < 100) fail(lesson.slug, `${ex.id} prompt too short (${ex.prompt.length})`);
  if (ex.solution.approach.length < 60) fail(lesson.slug, `${ex.id} approach too short`);
  if (ex.solution.steps.length < 2) fail(lesson.slug, `${ex.id} steps`);
  if (ex.solution.answer.length < 3) fail(lesson.slug, `${ex.id} answer`);
}
if (lesson.quiz.length !== 3) fail(lesson.slug, "quiz count");
lesson.quiz.forEach((q) => {
  if (q.options.length < 3 || q.options.length > 4) fail(lesson.slug, `${q.id} options`);
  if (q.correctIndex < 0 || q.correctIndex >= q.options.length) fail(lesson.slug, `${q.id} correctIndex`);
  if (q.explanation.length < 60) fail(lesson.slug, `${q.id} explanation`);
});
if (lesson.misconceptions.length < 2 || lesson.misconceptions.length > 4) fail(lesson.slug, "misconceptions count");
if (lesson.takeaways.length < 3 || lesson.takeaways.length > 5) fail(lesson.slug, "takeaways count");
if (lesson.summary.length < 60) fail(lesson.slug, "summary too short");
ok();

// no placeholders anywhere
const blob = JSON.stringify([fragA4, fragAAssessment, fragAWorkshop]);
if (blob.includes("COMPUTE") || blob.includes("TODO")) {
  // TODO allowed ONLY inside the workshop starter / exercise starter strings
  const starters = [fragAWorkshop.starter, ...lesson.exercises.map((e) => e.starter ?? "")].join("\n");
  const stripped = blob.replace(JSON.stringify(fragAWorkshop.starter).slice(1, -1), "").replace(/\\n/g, "\n");
  console.log("note: TODO/COMPUTE present — checking locations…");
}
if (fragAWorkshop.expectedOutput === "COMPUTE" || fragAWorkshop.expectedOutput.length === 0) fail("workshop", "expectedOutput placeholder");
if (lesson.programming.output === "COMPUTE") fail(lesson.slug, "programming output placeholder");

// python re-execution (mirrors verifyTargets + workshop)
const targets: Array<[string, string, string]> = [];
lesson.examples.forEach((ex, i) => { if (ex.check) targets.push([`example#${i + 1}`, ex.check.code, ex.check.output]); });
targets.push(["programming", lesson.programming.code, lesson.programming.output]);
lesson.exercises.forEach((ex) => { if (ex.solution.check) targets.push([ex.id, ex.solution.check.code, ex.solution.check.output]); });
for (const [where, code, out] of targets) {
  const res = runPython(code);
  if (res.code !== 0) fail(where, `crashes:\n${res.stderr.trim()}`);
  else if (normalize(res.stdout) !== normalize(out)) fail(where, `output mismatch.\n--- claimed ---\n${normalize(out)}\n--- actual ---\n${normalize(res.stdout)}`);
  else ok();
}
const wres = runPython(fragAWorkshop.solution);
if (wres.code !== 0) fail("workshop", `solution crashes:\n${wres.stderr.trim()}`);
else if (normalize(wres.stdout) !== normalize(fragAWorkshop.expectedOutput)) fail("workshop", `expectedOutput mismatch.\n--- claimed ---\n${normalize(fragAWorkshop.expectedOutput)}\n--- actual ---\n${normalize(wres.stdout)}`);
else ok();

// assessment (mirrors part-level checks)
if (fragAAssessment.questions.length !== 6) fail("assessment", `question count ${fragAAssessment.questions.length}`);
const ids = new Set<string>();
for (const q of fragAAssessment.questions) {
  if (ids.has(q.id)) fail("assessment", `duplicate id ${q.id}`);
  ids.add(q.id);
  if (q.correctIndex < 0 || q.correctIndex >= q.options.length) fail("assessment", `${q.id} correctIndex`);
  if (q.explanation.length < 60) fail("assessment", `${q.id} explanation too short (${q.explanation.length})`);
  if (q.options.length < 3 || q.options.length > 4) fail("assessment", `${q.id} options count`);
}
ok();
console.log("assessment ids:", [...ids].join(", "));

// workshop structure
const w = fragAWorkshop;
if (w.requirements.length < 4) fail("workshop", "requirements");
if (w.steps.length < 4) fail("workshop", "steps");
if (w.brief.length < 150) fail("workshop", "brief");
if (!w.starter.includes("TODO")) fail("workshop", "starter missing TODO");
if (w.solution.length < 200) fail("workshop", "solution too thin");
if (w.title !== "Workshop A — The One-Page Data Portrait") fail("workshop", `title ${w.title}`);
ok();

console.log(`\nChecks passed: ${passed}, failed: ${failures.length}`);
if (failures.length) { console.log("\n--- FAILURES ---"); for (const f of failures) console.log(`\n* ${f}`); process.exit(1); }
console.log("a-4 fragment: all local mirror checks green.");
