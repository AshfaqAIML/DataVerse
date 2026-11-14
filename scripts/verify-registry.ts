/**
 * Full-registry validation — the complete "no empty course shells" gate.
 *
 *   1. validateRegistry over all 77 subjects (structure, DAG, roadmaps)
 *   2. placement bank coverage: every placementEligible subject has a bank
 *      with 10 questions, all ids unique, all answers in range
 *   3. manifest integrity: counts recomputed and compared
 *   4. engine smoke: readiness, path planning, roadmap planning and
 *      next-actions over a fresh student state
 *
 * Usage: bun scripts/verify-registry.ts   (exits 1 on any failure)
 */
import { REGISTRY, PLACEMENT_BANKS, curriculum, availableSubjects } from "../src/lib/curriculum/data";
import { validateRegistry, subjectExercises, subjectHours, subjectLessons } from "../src/lib/curriculum/validate";
import { EMPTY_STUDENT_STATE } from "../src/lib/curriculum/types";

const errors: string[] = [];
const warnings: string[] = [];
const E = (msg: string) => errors.push(msg);

// ---- 1. registry rules
const report = validateRegistry(REGISTRY);
for (const e of report.errors) E(`[REGISTRY] ${e.path}: ${e.message}`);
for (const w of report.warnings) warnings.push(`[REGISTRY] ${w.path}: ${w.message}`);

// ---- 2. placement coverage
for (const s of availableSubjects) {
  const bank = PLACEMENT_BANKS[s.slug];
  if (!bank || bank.length === 0) {
    E(`[PLACEMENT] ${s.slug}: no bank (placementEligible=${s.placementEligible})`);
    continue;
  }
  if (!s.placementEligible) E(`[PLACEMENT] ${s.slug}: has a bank but placementEligible=false`);
  if (bank.length < 10) warnings.push(`[PLACEMENT] ${s.slug}: only ${bank.length} questions (want 10)`);
  const ids = new Set<string>();
  bank.forEach((q, i) => {
    if (ids.has(q.id)) E(`[PLACEMENT] ${s.slug} q${i + 1}: duplicate id '${q.id}'`);
    ids.add(q.id);
    if (q.answer < 0 || q.answer >= q.options.length) E(`[PLACEMENT] ${s.slug} q${i + 1}: answer out of range`);
    if (q.options.length < 3) E(`[PLACEMENT] ${s.slug} q${i + 1}: only ${q.options.length} options`);
    if (q.prompt.trim().length < 15) E(`[PLACEMENT] ${s.slug} q${i + 1}: prompt too short`);
    if (q.explanation.trim().length < 20) E(`[PLACEMENT] ${s.slug} q${i + 1}: explanation too short`);
  });
}
const strayBanks = Object.keys(PLACEMENT_BANKS).filter(
  (slug) => !availableSubjects.some((s) => s.slug === slug)
);
for (const slug of strayBanks) E(`[PLACEMENT] bank for unknown subject '${slug}'`);

// ---- 3. manifest integrity
const m = REGISTRY.manifest;
const recount = {
  subjects: availableSubjects.length,
  lessons: availableSubjects.reduce((n, s) => n + subjectLessons(s), 0),
  exercises: availableSubjects.reduce((n, s) => n + subjectExercises(s), 0),
  projects: availableSubjects.reduce((n, s) => n + s.projects.length, 0),
  hours: Math.round(availableSubjects.reduce((h, s) => h + subjectHours(s), 0) * 2) / 2,
};
if (m.subjects !== recount.subjects) E(`[MANIFEST] subjects ${m.subjects} != ${recount.subjects}`);
if (m.lessons !== recount.lessons) E(`[MANIFEST] lessons ${m.lessons} != ${recount.lessons}`);
if (m.exercises !== recount.exercises) E(`[MANIFEST] exercises ${m.exercises} != ${recount.exercises}`);
if (m.projects !== recount.projects) E(`[MANIFEST] projects ${m.projects} != ${recount.projects}`);
if (m.totalHours !== recount.hours) E(`[MANIFEST] totalHours ${m.totalHours} != ${recount.hours}`);
const schoolSum = Object.values(m.bySchool).reduce((a, b) => a + b.subjects, 0);
if (schoolSum !== recount.subjects) E(`[MANIFEST] bySchool subject sum ${schoolSum} != ${recount.subjects}`);

// ---- 4. engine smoke over the full registry
try {
  const state = EMPTY_STUDENT_STATE;
  const fresh = curriculum.unlockedSubjects(state);
  if (fresh.length === 0) E(`[ENGINE] no unlocked subjects for a fresh student — entry points missing`);
  const python = curriculum.getSubject("python");
  if (!python) E(`[ENGINE] python subject missing from registry`);
  const goal = curriculum.planPathTo(state, "transformers");
  if (goal.steps.length === 0 || goal.steps[goal.steps.length - 1].slug !== "transformers")
    E(`[ENGINE] planPathTo(transformers) malformed: ${goal.steps.map((s) => s.slug).join(" -> ")}`);
  if (!goal.steps.some((s) => s.slug === "linear-algebra"))
    E(`[ENGINE] planPathTo(transformers) missing linear-algebra — math-before-ML violated`);
  const placement = curriculum.planPlacement(state, "ml-fundamentals", PLACEMENT_BANKS);
  if (placement.tests.length === 0)
    E(`[ENGINE] planPlacement(ml-fundamentals) returned no tests despite banks`);
  const placementResult = curriculum.applyPlacement(placement, Object.fromEntries(placement.tests.map((t) => [t.slug, 95])));
  if (placementResult.waived.length === 0)
    E(`[ENGINE] applyPlacement with all-95 scores waived nothing`);
  for (const rm of REGISTRY.roadmaps) {
    const plan = curriculum.planRoadmap(rm.slug, { state });
    if (plan.stages.length < 2) E(`[ENGINE] roadmap '${rm.slug}' has < 2 stages`);
    if (plan.totalHours <= 0) E(`[ENGINE] roadmap '${rm.slug}' has zero remaining hours for a fresh student`);
  }
  const next = curriculum.nextActions(state);
  if (!next.suggestedStart) E(`[ENGINE] nextActions found no suggested start`);
  const search = curriculum.searchSubjects({ q: "pandas" });
  if (!search.items.some((s) => s.slug === "pandas")) E(`[ENGINE] searchSubjects('pandas') failed`);
} catch (err) {
  E(`[ENGINE] threw: ${(err as Error).message}`);
}

// ---- report
console.log(`=== Full registry validation ===`);
console.log(`Subjects : ${REGISTRY.subjects.length} across ${REGISTRY.schools.length} schools`);
console.log(`Lessons  : ${REGISTRY.manifest.lessons}`);
console.log(`Modules  : ${REGISTRY.manifest.modules} · chapters ${REGISTRY.manifest.chapters}`);
console.log(`Exercises: ${REGISTRY.manifest.exercises} · assessments ${REGISTRY.manifest.assessments} · projects ${REGISTRY.manifest.projects}`);
console.log(`Placement: ${Object.keys(PLACEMENT_BANKS).length} banks, ${Object.values(PLACEMENT_BANKS).reduce((n, b) => n + b.length, 0)} questions`);
console.log(`Hours    : ${REGISTRY.manifest.totalHours} total estimated`);
console.log(`Roadmaps : ${REGISTRY.roadmaps.map((r) => `${r.slug} (${r.stages.length} stages, ${r.stages.reduce((n, s) => n + s.subjects.length, 0)} subjects)`).join(" | ")}`);
console.log(`Errors   : ${errors.length}`);
console.log(`Warnings : ${warnings.length}`);
if (errors.length > 0) {
  console.log(`\n--- ERRORS ---`);
  for (const e of errors) console.log(`* ${e}`);
  process.exit(1);
}
if (warnings.length > 0) {
  console.log(`\n--- WARNINGS ---`);
  for (const w of warnings) console.log(`* ${w}`);
}
console.log(`\nREGISTRY: CLEAN — no empty course shells, DAG valid, roadmaps honest.`);
