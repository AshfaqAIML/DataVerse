/**
 * Scratch verification for the Part C (Seaborn) assembly.
 * Run: bun scripts/tmp/verify-part-c.ts   (0 errors => pass)
 */
import { PART_V_C } from "../../src/content/dataviz/part-c";
import type { Exercise, QuizQuestion } from "../../src/lib/course/types";

const errors: string[] = [];
const ok = (cond: boolean, msg: string) => {
  if (!cond) errors.push(msg);
};

/* ------------------------------------------------------------- part shape */
ok(PART_V_C.letter === "C", `letter must be "C" (got "${PART_V_C.letter}")`);
ok(
  Array.isArray(PART_V_C.modules) && PART_V_C.modules.length >= 1,
  "modules.length must be >= 1",
);
ok(PART_V_C.title === "Seaborn", `title must be "Seaborn" (got "${PART_V_C.title}")`);
ok(
  Array.isArray(PART_V_C.subjectSlugs) &&
    PART_V_C.subjectSlugs.includes("statistical-charts"),
  'subjectSlugs must include "statistical-charts"',
);
ok(PART_V_C.tagline.length > 0, "tagline missing");
ok(PART_V_C.description.length > 0, "description missing");

const chapters = PART_V_C.modules.flatMap((m) => m.chapters);
for (const [mi, m] of PART_V_C.modules.entries()) {
  ok(m.title.length > 0, `module ${mi} has no title`);
  ok(m.summary.length > 0, `module ${mi} ("${m.title}") has no summary`);
  ok(m.chapters.length >= 1, `module ${mi} ("${m.title}") has no chapters`);
  for (const [ci, c] of m.chapters.entries()) {
    ok(c.title.length > 0, `chapter ${mi}.${ci} has no title`);
    ok(c.focus.length > 0, `chapter "${c.title}" has no focus`);
    ok(
      c.lessons.length >= 1,
      `chapter "${c.title}" has no lessons`,
    );
  }
}

/* ------------------------------------------------------- lesson tree walk */
const slugs: string[] = [];
for (const m of PART_V_C.modules) {
  for (const c of m.chapters) {
    for (const l of c.lessons) slugs.push(l.slug);
  }
}
const expected = ["c-01", "c-02", "c-03", "c-04", "c-05", "c-06", "c-07", "c-08"];
for (const s of expected) {
  const n = slugs.filter((x) => x === s).length;
  ok(n === 1, `lesson ${s} must appear exactly once in the tree (found ${n})`);
}
ok(
  slugs.length === 8,
  `tree must contain exactly 8 lessons (found ${slugs.length}: ${slugs.join(", ")})`,
);

/* ------------------------------------------------------------- exercises */
const exs = PART_V_C.exercises as Exercise[];
ok(exs.length >= 6 && exs.length <= 10, `exercises count must be 6-10 (got ${exs.length})`);
const exIds = new Set<string>();
for (const ex of exs) {
  const label = ex.id ?? "(no id)";
  ok(!!ex.id, `exercise with title "${ex.title}" has no id`);
  ok(!exIds.has(ex.id), `duplicate exercise id ${ex.id}`);
  exIds.add(ex.id);
  ok(/^c-v[bia]\d+$/.test(ex.id), `exercise id ${ex.id} must match /^c-v[bia]\\d+$/`);
  ok(ex.tier === "beginner" || ex.tier === "intermediate" || ex.tier === "advanced", `exercise ${label} has invalid tier "${ex.tier}"`);
  ok(ex.prompt.length >= 60, `exercise ${label} prompt must be >= 60 chars (got ${ex.prompt.length})`);
  ok(!!ex.solution && ex.solution.length >= 40, `exercise ${label} solution must be >= 40 chars`);
  ok(Array.isArray(ex.concepts) && ex.concepts.length >= 2, `exercise ${label} needs >= 2 concepts`);
}
for (const tier of ["beginner", "intermediate", "advanced"] as const) {
  ok(
    exs.some((e) => e.tier === tier),
    `no ${tier} exercises found`,
  );
}

/* ------------------------------------------------------------- assessment */
const qs = PART_V_C.assessment as QuizQuestion[];
ok(qs.length >= 8 && qs.length <= 14, `assessment count must be 8-14 (got ${qs.length})`);
const qIds = new Set<string>();
for (const q of qs) {
  const label = q.id ?? "(no id)";
  ok(!!q.id, `question with prompt "${q.prompt.slice(0, 40)}..." has no id`);
  ok(!qIds.has(q.id), `duplicate assessment id ${q.id}`);
  qIds.add(q.id);
  ok(
    Array.isArray(q.options) && q.options.length >= 3 && q.options.length <= 5,
    `question ${label} must have 3-5 options (got ${q.options?.length})`,
  );
  const nCorrect = q.options.filter((o) => o.correct).length;
  ok(nCorrect === 1, `question ${label} must have exactly one correct option (got ${nCorrect})`);
  for (const [oi, o] of q.options.entries()) {
    ok(
      typeof o.feedback === "string" && o.feedback.length >= 10,
      `question ${label} option ${oi} feedback must be >= 10 chars`,
    );
  }
  ok(
    typeof q.explanation === "string" && q.explanation.length >= 30,
    `question ${label} explanation must be >= 30 chars`,
  );
}

/* ---------------------------------------------------------------- project */
const p = PART_V_C.project;
ok(!!p.title && p.title.length > 0, "project title missing");
ok(!!p.brief && p.brief.length >= 200, `project brief must be >= 200 chars (got ${p.brief?.length ?? 0})`);
ok(Array.isArray(p.requirements) && p.requirements.length >= 3, "project needs >= 3 requirements");
ok(Array.isArray(p.steps) && p.steps.length >= 3, "project needs >= 3 steps");
ok(!!p.starter && p.starter.includes("TODO"), "project starter must exist and contain TODO markers");
ok(Array.isArray(p.concepts) && p.concepts.length >= 2, "project needs >= 2 concepts");

/* ----------------------------------------------------------------- report */
if (errors.length === 0) {
  console.log(`PART C assembly verified: 0 errors`);
  console.log(`  modules: ${PART_V_C.modules.length}, chapters: ${chapters.length}, lessons: ${slugs.join(", ")}`);
  console.log(`  exercises: ${exs.length} (${exs.map((e) => e.id).join(", ")})`);
  console.log(`  assessment: ${qs.length} questions (${qs[0].id}..${qs[qs.length - 1].id})`);
  console.log(`  project: "${p.title}" — ${p.requirements.length} requirements, ${p.steps.length} steps`);
  process.exit(0);
} else {
  console.error(`PART C assembly FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
