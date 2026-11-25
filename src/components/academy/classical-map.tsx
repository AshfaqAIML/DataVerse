"use client";

/**
 * The Classical AI programme map — a dedicated progress graph over the
 * course's real structure (six parts A–F, their modules, checkpoints and
 * projects). Completion comes from the course's own progress store
 * (this browser): lessons done, checkpoint questions answered, exercises
 * passed. Nothing is simulated; an untouched course shows untouched
 * zeroes with an honest starting point.
 */
import { useMemo } from "react";
import { CheckCircle2, Flag, ListChecks, BookOpen, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";
import { CLASSICAL_AI_COURSE } from "@/content/classical-ai";
import { useClassicalProgress } from "@/lib/classicalai/progress";

export function ClassicalAIProgressMap({ navigate }: { navigate: (hash: string) => void }) {
  const { lessonsDone, quizAnswers, exercisesPassed, lastLesson } = useClassicalProgress();

  const parts = useMemo(() => {
    return CLASSICAL_AI_COURSE.parts.map((part) => {
      const lessons = part.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons));
      const done = lessons.filter((l) => lessonsDone[l.slug] === true).length;
      const assessmentTotal = part.assessment.length;
      const assessmentDone = part.assessment.filter((q) => quizAnswers[q.id] !== undefined).length;
      const exercisesTotal = part.exercises.length;
      const exercisesDone = part.exercises.filter((e) => exercisesPassed[e.id] === true).length;
      const hasProject = part.project != null;
      return {
        letter: part.letter,
        title: part.title,
        tagline: part.tagline,
        modules: part.modules.map((m) => {
          const mLessons = m.chapters.flatMap((c) => c.lessons);
          return {
            title: m.title,
            total: mLessons.length,
            done: mLessons.filter((l) => lessonsDone[l.slug] === true).length,
          };
        }),
        lessonsTotal: lessons.length,
        lessonsDone: done,
        pct: lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0,
        assessmentTotal,
        assessmentDone,
        exercisesTotal,
        exercisesDone,
        hasProject,
      };
    });
  }, [lessonsDone, quizAnswers, exercisesPassed]);

  const totals = parts.reduce(
    (a, p) => ({
      lessons: a.lessons + p.lessonsTotal,
      done: a.done + p.lessonsDone,
      assessment: a.assessment + p.assessmentTotal,
      assessmentDone: a.assessmentDone + p.assessmentDone,
      exercises: a.exercises + p.exercisesTotal,
      exercisesDone: a.exercisesDone + p.exercisesDone,
    }),
    { lessons: 0, done: 0, assessment: 0, assessmentDone: 0, exercises: 0, exercisesDone: 0 }
  );
  const modulesTotal = parts.reduce((a, p) => a + p.modules.length, 0);
  const overallPct = totals.lessons > 0 ? Math.round((totals.done / totals.lessons) * 100) : 0;
  const started = totals.done + totals.assessmentDone + totals.exercisesDone > 0;
  const currentPart = useMemo(() => {
    if (lastLesson) {
      const hit = parts.find((p) => p.letter.toLowerCase() === lastLesson.split("-")[0]);
      if (hit) return hit;
    }
    return parts.find((p) => p.pct < 100) ?? parts[parts.length - 1];
  }, [lastLesson, parts]);

  return (
    <section className="space-y-4" id="classical-map">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Classical AI — the programme map</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {parts.length} parts · {modulesTotal} modules · {totals.lessons} lessons · {totals.assessment} checkpoints ·{" "}
            {totals.exercises} exercises — progress tracked in this browser, live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("#/classical")}
          className="flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-primary transition-colors hover:bg-surface-subtle"
        >
          Open the course <Flag className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* the part spine */}
      <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1">
        <svg
          viewBox={`0 0 ${Math.max(560, parts.length * 96)} 104`}
          className="h-auto w-full min-w-[520px]"
          role="img"
          aria-label={`Classical AI programme progress: ${overallPct} percent of lessons complete`}
        >
          {parts.slice(0, -1).map((p, i) => {
            const x1 = 48 + (i / (parts.length - 1)) * (Math.max(560, parts.length * 96) - 96);
            const x2 = 48 + ((i + 1) / (parts.length - 1)) * (Math.max(560, parts.length * 96) - 96);
            const color = p.pct >= 100 ? "var(--dv-success-text)" : p.pct > 0 ? "var(--dv-viz-3)" : "var(--dv-border-strong)";
            return (
              <g key={`seg-${p.letter}`}>
                <line x1={x1} y1={34} x2={x2} y2={34} stroke={color} strokeWidth="5" strokeLinecap="round" opacity={p.pct > 0 ? 1 : 0.65} />
                <circle cx={(x1 + x2) / 2} cy={34} r="2.4" fill="var(--dv-surface)" stroke={color} strokeWidth="1.4" opacity={p.pct > 0 ? 1 : 0.6} />
              </g>
            );
          })}
          {parts.map((p, i) => {
            const x = 48 + (i / (parts.length - 1)) * (Math.max(560, parts.length * 96) - 96);
            const complete = p.pct >= 100;
            const isCurrent = currentPart?.letter === p.letter;
            return (
              <g key={p.letter}>
                {isCurrent && !complete && <circle cx={x} cy={34} r={19} fill="none" stroke="var(--dv-viz-3)" strokeWidth="1.6" className="dv-pulse" />}
                <circle
                  cx={x}
                  cy={34}
                  r={complete ? 15 : 13}
                  fill={complete ? "var(--dv-success-solid)" : p.pct > 0 ? "var(--dv-viz-3)" : "var(--dv-surface)"}
                  stroke={complete || p.pct > 0 ? "transparent" : "var(--dv-border-strong)"}
                  strokeWidth="1.6"
                />
                <text x={x} y={38} textAnchor="middle" fontSize="12" className="font-mono font-bold" fill={complete || p.pct > 0 ? "#fff" : "var(--dv-ink-3)"} pointerEvents="none">
                  {complete ? "✓" : p.letter}
                </text>
                <text x={x} y={9} textAnchor="middle" fontSize="9" className="fill-[var(--dv-ink)] font-semibold" pointerEvents="none">
                  {p.pct > 0 ? `${p.pct}%` : ""}
                </text>
                <text x={x} y={62} textAnchor="middle" fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono" pointerEvents="none">
                  {p.lessonsDone}/{p.lessonsTotal}
                </text>
                {twoLine(p.title).map((linePart, li) => (
                  <text key={li} x={x} y={li === 0 ? 76 : 88} textAnchor="middle" fontSize="8.5" className="fill-[var(--dv-ink-3)]" pointerEvents="none">
                    {linePart}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* the summary strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MapStat icon={BookOpen} label="lessons" value={`${totals.done}/${totals.lessons}`} pct={totals.lessons > 0 ? Math.round((totals.done / totals.lessons) * 100) : 0} />
        <MapStat icon={ListChecks} label="checkpoint questions" value={`${totals.assessmentDone}/${totals.assessment}`} pct={totals.assessment > 0 ? Math.round((totals.assessmentDone / totals.assessment) * 100) : 0} />
        <MapStat icon={Terminal} label="exercises passed" value={`${totals.exercisesDone}/${totals.exercises}`} pct={totals.exercises > 0 ? Math.round((totals.exercisesDone / totals.exercises) * 100) : 0} />
        <MapStat icon={Flag} label="programme" value={`${overallPct}%`} pct={overallPct} />
      </div>

      {/* the part cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {parts.map((p) => {
          const complete = p.pct >= 100;
          const isCurrent = currentPart?.letter === p.letter;
          return (
            <button
              key={p.letter}
              type="button"
              onClick={() => navigate("#/classical")}
              className={cn(
                "group rounded-2xl border p-4 text-left shadow-e1 transition-all dv-lift",
                complete ? "border-success-text/30 bg-surface" : "border-border-subtle bg-surface",
                isCurrent && "ring-1 ring-viz-3/50"
              )}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-[13px] font-bold",
                    complete ? "bg-success-solid text-white" : p.pct > 0 ? "bg-viz-3/15 text-viz-3" : "bg-surface-inset text-ink-3"
                  )}
                >
                  {complete ? "✓" : p.letter}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold text-ink">{p.title}</p>
                  <p className="t-caption line-clamp-2">{p.tagline}</p>
                </div>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex items-baseline justify-between text-[11.5px]">
                  <span className="t-meta">lessons</span>
                  <span className="tabular font-semibold text-ink-2">
                    {p.lessonsDone}/{p.lessonsTotal}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-inset" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Part ${p.letter}: ${p.lessonsDone} of ${p.lessonsTotal} lessons`}>
                  <div className="h-full rounded-full bg-viz-3 transition-[width] duration-400" style={{ width: `${p.pct}%` }} />
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {p.modules.map((m, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", m.done >= m.total && m.total > 0 ? "bg-success-text" : m.done > 0 ? "bg-primary" : "bg-border-strong")} />
                    <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink-3">{m.title}</span>
                    <span className="tabular shrink-0 text-[11px] text-ink-3">
                      {m.done}/{m.total}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border-subtle pt-2.5">
                <MilestoneChip
                  done={p.assessmentDone > 0}
                  complete={p.assessmentTotal > 0 && p.assessmentDone === p.assessmentTotal}
                  label={`checkpoint ${p.assessmentDone}/${p.assessmentTotal}`}
                />
                <MilestoneChip
                  done={p.exercisesDone > 0}
                  complete={p.exercisesTotal > 0 && p.exercisesDone === p.exercisesTotal}
                  label={`exercises ${p.exercisesDone}/${p.exercisesTotal}`}
                />
                {p.hasProject && <MilestoneChip done={false} complete={complete} label="project" />}
              </div>
            </button>
          );
        })}
      </div>

      {!started && (
        <p className="rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-4 py-3 text-center text-[13px] text-ink-3">
          No Classical AI progress yet — the map is honest about that. Open the course, finish lesson a-01, and this page
          comes alive.
        </p>
      )}
    </section>
  );
}

function MapStat({ icon: Icon, label, value, pct }: { icon: React.ElementType; label: string; value: string; pct: number }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-3 shadow-e1">
      <div className="flex items-center gap-1.5">
        <Icon className="h-3.5 w-3.5 text-ink-3" />
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">{label}</p>
      </div>
      <p className="tabular mt-1 text-[17px] font-semibold text-ink">{value}</p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-inset" aria-hidden="true">
        <div className="h-full rounded-full bg-primary/70 transition-[width] duration-400" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function MilestoneChip({ done, complete, label }: { done: boolean; complete: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
        complete ? "bg-success-text/12 text-success-text" : done ? "bg-primary/10 text-primary" : "bg-surface-inset text-ink-3"
      )}
    >
      {complete && <CheckCircle2 className="h-3 w-3" />}
      {label}
    </span>
  );
}

/** split a part title onto two balanced svg label lines */
function twoLine(s: string): string[] {
  if (s.length <= 16) return [s];
  const cut = s.lastIndexOf(" ", 16);
  const at = cut > 6 ? cut : 16;
  return [s.slice(0, at), s.slice(at + 1).slice(0, 16)];
}
