/**
 * verify-dataviz — structural gate for the Data Visualization course.
 *
 * Checks every lesson, part and battery for: block-count contract,
 * minimum chart/code/interpretation content, MCQ integrity (exactly one
 * correct option), ChartSpec validity per chart type (the fields the
 * renderer actually needs), id uniqueness across the whole course.
 *
 * Run: bun scripts/verify-dataviz.ts
 */
import { DATA_VIZ_COURSE } from "../src/content/dataviz";
import type { ChartSpec, DataVizLesson, DataVizPart } from "../src/lib/dataviz/types";

let errors = 0;
let warnings = 0;
const err = (m: string) => {
  errors++;
  console.error(`  ✗ ${m}`);
};
const warn = (m: string) => {
  warnings++;
  console.warn(`  ⚠ ${m}`);
};

function checkChart(spec: ChartSpec, where: string) {
  const t = spec.type;
  if (["bar", "grouped-bar", "stacked-bar", "line", "area", "pie"].includes(t)) {
    const cats = spec.categories ?? [];
    const series = spec.series ?? [];
    if (!cats.length) return err(`${where}: ${t} needs categories`);
    if (!series.length) return err(`${where}: ${t} needs at least one series`);
    if (series.length > 6) warn(`${where}: ${t} has ${series.length} series — more than 6 is hard to read`);
    for (const s of series) {
      if (s.values.length !== cats.length)
        err(`${where}: series "${s.name}" has ${s.values.length} values but there are ${cats.length} categories`);
      if (s.values.some((v) => !Number.isFinite(v)))
        err(`${where}: series "${s.name}" has non-finite values`);
    }
    if (t === "pie" && series.length > 1)
      err(`${where}: pie takes exactly one series (got ${series.length})`);
  } else if (t === "scatter") {
    const pts = spec.points ?? [];
    if (pts.length < 3) return err(`${where}: scatter needs at least 3 points`);
    if (pts.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y)))
      err(`${where}: scatter has non-finite coordinates`);
  } else if (t === "histogram") {
    const vals = spec.values ?? [];
    if (vals.length < 6) return err(`${where}: histogram needs at least 6 values`);
  } else if (t === "box") {
    const boxes = spec.boxes ?? [];
    if (!boxes.length) return err(`${where}: box needs boxes`);
    for (const b of boxes) {
      if (!(b.min <= b.q1 && b.q1 <= b.median && b.median <= b.q3 && b.q3 <= b.max))
        err(`${where}: box "${b.label}" quartiles out of order (min ${b.min} q1 ${b.q1} med ${b.median} q3 ${b.q3} max ${b.max})`);
    }
  } else if (t === "heatmap") {
    const m = spec.matrix;
    if (!m) return err(`${where}: heatmap needs a matrix`);
    if (m.cells.length !== m.rowLabels.length)
      err(`${where}: heatmap rows (${m.cells.length}) != rowLabels (${m.rowLabels.length})`);
    m.cells.forEach((row, i) => {
      if (row.length !== m.colLabels.length)
        err(`${where}: heatmap row ${i} has ${row.length} cells but ${m.colLabels.length} colLabels`);
    });
  } else {
    err(`${where}: unknown chart type ${t satisfies never}`);
  }
}

function checkOptions(
  opts: { text: string; correct: boolean }[],
  where: string,
  min = 3,
) {
  if (opts.length < min || opts.length > 5) err(`${where}: ${opts.length} options (need ${min}–5)`);
  const correct = opts.filter((o) => o.correct).length;
  if (correct !== 1) err(`${where}: ${correct} correct options (need exactly 1)`);
  for (const o of opts) {
    if (o.text.trim().length < 3) err(`${where}: empty-ish option text`);
    if (o.feedback === undefined || o.feedback.trim().length < 10)
      err(`${where}: option missing meaningful feedback`);
  }
}

function checkLesson(l: DataVizLesson, partLetter: string) {
  const where = `${l.slug} (${partLetter})`;
  if (!/^[a-e]-\d{2}$/.test(l.slug)) err(`${where}: slug format`);
  if (l.title.trim().length < 4) err(`${where}: title too short`);
  if (l.minutes < 10 || l.minutes > 45) warn(`${where}: ${l.minutes} min outside 10–45`);
  if (l.objectives.length < 3) err(`${where}: needs ≥3 objectives`);
  if (!l.why || l.why.length < 60) err(`${where}: needs a substantive why hook (≥60 chars)`);

  const n = l.blocks.length;
  if (n < 8 || n > 14) err(`${where}: ${n} blocks (need 8–14)`);

  const charts = l.blocks.filter((b) => b.kind === "chart");
  const interps = l.blocks.filter((b) => b.kind === "interpretation");
  const exercises = l.blocks.filter((b) => b.kind === "exercise");
  const codes = l.blocks.filter((b) => b.kind === "code");
  const headings = l.blocks.filter((b) => b.kind === "heading");

  if (charts.length < 2) err(`${where}: only ${charts.length} chart blocks (need ≥2)`);
  if (interps.length < 1) err(`${where}: needs ≥1 interpretation exercise`);
  if (exercises.length < 1) err(`${where}: needs ≥1 exercise`);
  if (l.tool && codes.length < 1) err(`${where}: tool lesson needs ≥1 code block`);
  if (headings.length < 1) warn(`${where}: no section headings`);
  const minVisual = l.tool ? 3 : 2;
  if (charts.length + codes.length < minVisual)
    err(`${where}: needs ≥${minVisual} chart+code blocks total`);

  const ids = new Set<string>();
  for (const b of l.blocks) {
    if (b.kind === "chart") checkChart(b.chart, `${where} chart`);
    if (b.kind === "interpretation") {
      checkChart(b.chart, `${where} interpretation ${b.id}`);
      checkOptions(b.options, `${where} interpretation ${b.id}`);
      if (!b.explanation || b.explanation.length < 40) err(`${where}: interpretation ${b.id} needs an explanation`);
      ids.add(b.id);
    }
    if (b.kind === "exercise") {
      if (b.chart) checkChart(b.chart, `${where} exercise ${b.id}`);
      checkOptions(b.options, `${where} exercise ${b.id}`);
      if (!b.explanation || b.explanation.length < 40) err(`${where}: exercise ${b.id} needs an explanation`);
      ids.add(b.id);
    }
    if (b.kind === "code") {
      if (!b.code || b.code.trim().length < 40) err(`${where}: code block "${b.title}" too thin`);
      if (!b.produces && !b.note) warn(`${where}: code block "${b.title}" has neither produces nor note`);
    }
  }
  if (ids.size !== interps.length + exercises.length)
    err(`${where}: duplicate exercise/interpretation ids`);

  if (l.takeaways.length < 3) err(`${where}: needs ≥3 takeaways`);
  if (l.quiz.length !== 3) err(`${where}: ${l.quiz.length} quiz items (need exactly 3)`);
  for (const q of l.quiz) {
    checkOptions(q.options, `${where} quiz ${q.id}`);
    if (!q.explanation || q.explanation.length < 30) err(`${where}: quiz ${q.id} explanation too thin`);
  }
}

function checkPart(p: DataVizPart) {
  if (!/^[A-E]$/.test(p.letter)) err(`Part ${p.letter}: letter format`);
  if (!p.modules.length) err(`Part ${p.letter}: no modules`);
  for (const m of p.modules) {
    if (!m.chapters.length) err(`Part ${p.letter} module "${m.title}": no chapters`);
    for (const c of m.chapters) {
      if (!c.lessons.length) err(`Part ${p.letter} chapter "${c.title}": no lessons`);
    }
  }
  const lessons = p.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons));
  for (const l of lessons) checkLesson(l, p.letter);

  if (p.exercises.length < 6 || p.exercises.length > 10)
    err(`Part ${p.letter}: ${p.exercises.length} exercises (need 6–10)`);
  const tiers = { beginner: 0, intermediate: 0, advanced: 0 } as Record<string, number>;
  for (const ex of p.exercises) {
    tiers[ex.tier] = (tiers[ex.tier] ?? 0) + 1;
    if (!ex.prompt || ex.prompt.length < 60) err(`Part ${p.letter} exercise ${ex.id}: prompt too thin`);
    if (!ex.solution || ex.solution.length < 40) err(`Part ${p.letter} exercise ${ex.id}: solution too thin`);
  }
  if (!tiers.beginner || !tiers.intermediate || !tiers.advanced)
    warn(`Part ${p.letter}: tier mix ${JSON.stringify(tiers)} — want at least 2 of each`);
  if (p.assessment.length < 8 || p.assessment.length > 14)
    err(`Part ${p.letter}: ${p.assessment.length} assessment questions (need 8–14)`);
  for (const q of p.assessment) checkOptions(q.options, `Part ${p.letter} ${q.id}`);
  if (!p.project.title || !p.project.brief || p.project.requirements.length < 3 || p.project.steps.length < 3)
    err(`Part ${p.letter}: project incomplete`);
}

/* ------------------------------------------------------------------- run */

const seenSlugs = new Set<string>();
const seenIds = new Set<string>();
for (const part of DATA_VIZ_COURSE.parts) {
  checkPart(part);
  for (const l of part.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons))) {
    if (seenSlugs.has(l.slug)) err(`duplicate lesson slug ${l.slug}`);
    seenSlugs.add(l.slug);
    for (const b of l.blocks) {
      if (b.kind === "interpretation" || b.kind === "exercise") {
        if (seenIds.has(b.id)) err(`duplicate exercise id ${b.id}`);
        seenIds.add(b.id);
      }
    }
  }
  for (const q of part.assessment) {
    if (seenIds.has(q.id)) err(`duplicate assessment id ${q.id}`);
    seenIds.add(q.id);
  }
}

const lessons = DATA_VIZ_COURSE.parts.flatMap((p) =>
  p.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons)),
);
console.log(`\ndata-viz course: ${DATA_VIZ_COURSE.parts.length} parts · ${lessons.length} lessons · ${seenIds.size} exercises+questions`);
if (errors) {
  console.error(`\nDATAVIZ: ${errors} error(s), ${warnings} warning(s) — FIX REQUIRED`);
  process.exit(1);
}
console.log(`DATAVIZ: CLEAN (${warnings} warning(s))`);
