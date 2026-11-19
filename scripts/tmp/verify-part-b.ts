/**
 * verify-part-b — scratch structural gate for the Part B assembly
 * (task 2-a). Walks PART_V_B and checks the assembly contract:
 * part shape, the exact 12-lesson tree, exercise battery integrity,
 * assessment MCQ integrity, and the project's presence. Prints all
 * errors and exits 1 if any fail.
 */
import { PART_V_B } from "../../src/content/dataviz/part-b";

const errors: string[] = [];
const ok = (cond: boolean, msg: string) => {
  if (!cond) errors.push(msg);
};

/* ------------------------------------------------------------------ part */
ok(PART_V_B.letter === "B", `letter must be "B" (got "${PART_V_B.letter}")`);
ok(PART_V_B.modules.length >= 1, "part must have at least one module");
PART_V_B.modules.forEach((mod, mi) => {
  ok(mod.chapters.length >= 1, `module ${mi} (${mod.title}) has no chapters`);
  mod.chapters.forEach((ch, ci) => {
    ok(ch.lessons.length >= 1, `module ${mi} chapter ${ci} (${ch.title}) has no lessons`);
  });
});

/* ----------------------------------------------------------- lesson tree */
const slugs: string[] = [];
for (const mod of PART_V_B.modules)
  for (const ch of mod.chapters)
    for (const l of ch.lessons) slugs.push(l.slug);

const expected = Array.from({ length: 12 }, (_, i) =>
  `b-${String(i + 1).padStart(2, "0")}`,
);
ok(slugs.length === 12, `lesson tree holds ${slugs.length} lessons (expected 12)`);
for (const slug of expected) {
  const n = slugs.filter((s) => s === slug).length;
  ok(n === 1, `lesson ${slug} appears ${n} times (expected exactly 1)`);
}

/* -------------------------------------------------------------- exercises */
const ex = PART_V_B.exercises;
ok(ex.length >= 6 && ex.length <= 10, `exercises count ${ex.length} outside 6-10`);
const exIds = new Set<string>();
for (const e of ex) {
  ok(/^b-v[bia]\d+$/.test(e.id), `exercise id "${e.id}" fails /^b-v[bia]\\d+$/`);
  ok(!exIds.has(e.id), `duplicate exercise id "${e.id}"`);
  exIds.add(e.id);
  ok(e.prompt.length >= 60, `exercise ${e.id} prompt too short (${e.prompt.length} chars)`);
  ok((e.solution ?? "").length >= 40, `exercise ${e.id} solution too short`);
}
for (const tier of ["beginner", "intermediate", "advanced"] as const) {
  ok(ex.some((e) => e.tier === tier), `no ${tier} exercise present`);
}

/* ------------------------------------------------------------- assessment */
const quiz = PART_V_B.assessment;
ok(quiz.length >= 8 && quiz.length <= 14, `assessment count ${quiz.length} outside 8-14`);
const quizIds = new Set<string>();
for (const q of quiz) {
  ok(!quizIds.has(q.id), `duplicate assessment id "${q.id}"`);
  quizIds.add(q.id);
  const n = q.options.length;
  ok(n >= 3 && n <= 5, `question ${q.id} has ${n} options (expected 3-5)`);
  const nCorrect = q.options.filter((o) => o.correct).length;
  ok(nCorrect === 1, `question ${q.id} has ${nCorrect} correct options (expected exactly 1)`);
  q.options.forEach((o, oi) => {
    ok(o.feedback.length >= 10, `question ${q.id} option ${oi} feedback too short (${o.feedback.length} chars)`);
  });
  ok(q.explanation.length >= 30, `question ${q.id} explanation too short (${q.explanation.length} chars)`);
}

/* ---------------------------------------------------------------- project */
const p = PART_V_B.project;
ok(p.title.length > 0, "project title missing");
ok(p.brief.length >= 200, `project brief too short (${p.brief.length} chars, need >= 200)`);
ok(p.requirements.length >= 3, `project needs >= 3 requirements (has ${p.requirements.length})`);
ok(p.steps.length >= 3, `project needs >= 3 steps (has ${p.steps.length})`);

/* ------------------------------------------------------------------ report */
if (errors.length > 0) {
  console.error(`verify-part-b: ${errors.length} error(s)`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `verify-part-b: 0 errors — part B assembled: ${PART_V_B.modules.length} modules, ` +
    `${slugs.length} lessons (${slugs[0]}..${slugs[slugs.length - 1]}), ` +
    `${ex.length} exercises (${[...exIds].join(", ")}), ` +
    `${quiz.length} assessment questions, project "${p.title}".`,
);
