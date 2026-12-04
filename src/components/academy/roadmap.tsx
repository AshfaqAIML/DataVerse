"use client";

/**
 * Roadmap view — the academy's learning paths as a metro map.
 *
 * Each roadmap renders as a connected graph: a stage ribbon (one node per
 * stage, segments shaded by that stage's mastery), then stage clusters —
 * cards of subject nodes whose state (mastered / in-progress / ready /
 * locked) is computed by the curriculum engine from the learner's own
 * progress. Stage ends carry milestone flags; the closing milestone is the
 * programme itself. The Classical AI programme map (its six parts, real
 * lesson completion from the course store) closes the page.
 */
import { useMemo, useState } from "react";
import { CheckCircle2, Clock, Flag, Lock, Minus, Plus, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { curriculum } from "@/lib/curriculum/data";
import { useStudentState } from "@/lib/academy/student";
import { formatHours } from "./shared";
import { Reveal } from "./motion";
import { ClassicalAIProgressMap } from "./classical-map";

const PACES = [4, 6, 8, 10, 12, 16, 20];

/** school code → theme hue (registry metadata, contrast-validated). */
const SCHOOL_HUE: Record<string, string> = Object.fromEntries(
  curriculum.registry.schools.map((s) => [s.code, s.color])
);

function stageMastery(subjects: Array<{ status: string }>): number {
  if (subjects.length === 0) return 0;
  const score = subjects.reduce((s, x) => s + (x.status === "mastered" ? 1 : x.status === "in-progress" ? 0.5 : 0), 0);
  return score / subjects.length;
}

export function RoadmapView({ navigate, initialRoadmap }: { navigate: (hash: string) => void; initialRoadmap?: string }) {
  const state = useStudentState();
  const [roadmapSlug, setRoadmapSlug] = useState(initialRoadmap ?? curriculum.registry.roadmaps[0].slug);
  const [hoursPerWeek, setHoursPerWeek] = useState(8);

  const plan = useMemo(() => curriculum.planRoadmap(roadmapSlug, { state, hoursPerWeek }), [roadmapSlug, state, hoursPerWeek]);
  const totalSubjects = plan.stages.reduce((n, s) => n + s.subjects.length, 0);
  const masteredCount = plan.stages.reduce((n, s) => n + s.subjects.filter((x) => x.status === "mastered").length, 0);
  const overall = totalSubjects > 0 ? masteredCount / totalSubjects : 0;
  const currentStageIndex = plan.stages.findIndex((st) => st.subjects.some((s) => s.status !== "mastered"));

  const roadmapChips = curriculum.registry.roadmaps.filter((r) => r.slug !== "full-academy");

  return (
    <div className="space-y-8">
      {/* ---------------------------------------------- header + summary */}
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{plan.title}</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{plan.description}</p>
          <p className="mt-1 text-xs text-muted-foreground">{plan.audience}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {roadmapChips.map((rm) => (
            <button
              key={rm.slug}
              type="button"
              onClick={() => setRoadmapSlug(rm.slug)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                rm.slug === roadmapSlug
                  ? "border-transparent bg-primary text-primary-foreground shadow-e1"
                  : "border-border-subtle bg-surface text-ink-2 hover:border-border-strong hover:text-ink"
              )}
            >
              {rm.title.replace(" Roadmap", "")}
              {/* UX-02 D1a: opacity-70 dropped the 11px meta to 4.07:1/3.89:1 on
                  the active pill; full-inherit colour measures 6.49/6.08. */}
              <span className="ml-1.5 hidden text-[12px] font-normal sm:inline">
                {rm.stages.length} stages
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1">
            <div className="flex items-baseline justify-between">
              <p className="text-lg font-bold leading-tight">
                {masteredCount}
                <span className="text-sm font-normal text-muted-foreground">/{totalSubjects} subjects</span>
              </p>
              <span className="tabular text-[12px] font-semibold text-primary">{Math.round(overall * 100)}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${overall * 100}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              mastered{plan.stages[0] && currentStageIndex > 0 ? ` · stage ${currentStageIndex} cleared` : ""}
            </p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1">
            <p className="text-lg font-bold leading-tight">{formatHours(plan.totalHours)}</p>
            <p className="mt-1 text-xs text-muted-foreground">study time remaining</p>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold leading-tight">{plan.totalWeeks}</p>
                <p className="mt-1 text-xs text-muted-foreground">weeks at your pace</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Slower pace"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface"
                  onClick={() => setHoursPerWeek(PACES[Math.max(0, PACES.indexOf(hoursPerWeek) - 1)] ?? hoursPerWeek)}
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="flex w-14 items-center justify-center gap-1 text-sm font-semibold">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                  {hoursPerWeek}h
                </span>
                <button
                  type="button"
                  aria-label="Faster pace"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface"
                  onClick={() => setHoursPerWeek(PACES[Math.min(PACES.length - 1, PACES.indexOf(hoursPerWeek) + 1)] ?? hoursPerWeek)}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- the stage ribbon */}
      <Reveal as="section" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold tracking-tight">The path</h2>
          <p className="text-xs text-muted-foreground">one node per stage · the shade is that stage's mastery</p>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1">
          <StageRibbon stages={plan.stages.map((s) => ({ title: s.title, mastery: stageMastery(s.subjects), weeks: s.weeks }))} overall={overall} />
        </div>
      </Reveal>

      {/* ------------------------------------------------- the stage clusters */}
      <Reveal as="section" className="space-y-4">
        <h2 className="text-sm font-semibold tracking-tight">Stage clusters</h2>
        {plan.stages.map((stage) => {
          const mastery = stageMastery(stage.subjects);
          const complete = stage.subjects.every((s) => s.status === "mastered");
          const isCurrent = stage.index - 1 === currentStageIndex;
          return (
            <div
              key={stage.index}
              id={`stage-${stage.index}`}
              className={cn(
                "relative overflow-hidden rounded-2xl border py-0 shadow-e1 transition-opacity",
                complete ? "border-success-text/25 opacity-80" : "border-border-subtle",
                isCurrent && "ring-1 ring-primary/40"
              )}
            >
              <div className="flex">
                {/* the spine column */}
                <div className="relative w-14 shrink-0 border-r border-border-subtle bg-surface-subtle/40">
                  <span aria-hidden className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-border-subtle" />
                  <span
                    aria-hidden
                    className="absolute left-1/2 top-8 w-[2px] -translate-x-1/2 rounded-full bg-success-text/70"
                    style={{ height: `calc(${Math.min(100, mastery * 100)}% - 2rem)` }}
                  />
                  <div className="relative z-10 flex h-full items-start justify-center pt-6">
                    <span
                      className={cn(
                        "tabular flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-bold ring-4 ring-surface",
                        complete ? "bg-success-solid text-white" : mastery > 0 ? "border-2 border-primary bg-surface text-primary" : "border border-border-strong bg-surface text-ink-3"
                      )}
                    >
                      {complete ? <CheckCircle2 className="h-4.5 w-4.5" /> : stage.index}
                    </span>
                  </div>
                </div>
                {/* the cluster card */}
                <div className="min-w-0 flex-1 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{stage.title}</p>
                    <span className="rounded-full bg-surface-inset px-2 py-0.5 text-[11px] font-medium text-ink-3">
                      {complete ? "complete" : stage.hours > 0 ? `${formatHours(stage.hours)} · ${stage.weeks} wk` : "done"}
                    </span>
                    {complete && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-text/10 px-2 py-0.5 text-[11px] font-semibold text-success-text">
                        <Flag className="h-3 w-3" /> milestone: stage {stage.index} cleared
                      </span>
                    )}
                    {isCurrent && (
                      <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-semibold text-primary">you are here</span>
                    )}
                    <span className="ml-auto text-xs text-muted-foreground">
                      week {stage.weeksFromStart - stage.weeks + 1}
                      {stage.weeks > 1 ? `–${stage.weeksFromStart}` : ""} at {hoursPerWeek} h/wk
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{stage.focus}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {stage.subjects.map((s) => {
                      const subject = curriculum.subject(s.slug);
                      const hue = SCHOOL_HUE[subject.school] ?? "var(--dv-primary)";
                      const done = s.status === "mastered";
                      const active = s.status === "in-progress";
                      const locked = s.status === "locked";
                      return (
                        <button
                          key={s.slug}
                          type="button"
                          onClick={() => navigate(`#/subject/${s.slug}`)}
                          title={
                            locked
                              ? `${s.title} — unlocks after ${s.unmetPrerequisites.map((p) => curriculum.subject(p).code).join(", ")}`
                              : `${s.title} · ${s.status.replace("-", " ")} · ${formatHours(s.hours)}`
                          }
                          className={cn(
                            "group flex max-w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-[13px] transition-all dv-lift",
                            done && "border-success-text/30 bg-success-text/8 text-ink-2",
                            active && "border-primary/50 bg-primary/8 text-ink",
                            s.status === "ready" && "border-border-subtle bg-surface text-ink hover:border-border-strong",
                            locked && "border-dashed border-border bg-surface/60 text-ink-3"
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                              done ? "text-white" : active ? "border-2 border-current" : locked ? "border border-dashed border-current" : "border border-current"
                            )}
                            style={done ? { background: hue } : { color: hue, borderColor: hue }}
                          >
                            {done ? "✓" : active ? Math.round((curriculum.lessonsCompletedOf(state, s.slug) / Math.max(1, curriculum.lessonCount(s.slug))) * 100) + "%" : ""}
                          </span>
                          <span className="min-w-0 truncate font-medium">
                            {subject.code}
                            <span className="ml-1.5 font-normal text-ink-3">{s.title}</span>
                          </span>
                          <span className="ml-1 shrink-0 text-[11px] text-ink-3">{formatHours(s.hours)}</span>
                          {locked && <Lock className="h-3 w-3 shrink-0 text-ink-3/70" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </Reveal>

      {/* --------------------------------------------- the closing milestone */}
      <Reveal as="section" className="flex items-center gap-3 rounded-2xl border border-dashed border-border-strong bg-surface-subtle/40 px-5 py-4">
        <Trophy className="h-5 w-5 shrink-0 text-warning-text" />
        <p className="text-sm text-ink-2">
          <strong className="text-ink">The programme milestone</strong> — all {totalSubjects} subjects mastered,
          {" "}{plan.outcomes.length} outcomes earned: {plan.outcomes[0]?.toLowerCase()}.
        </p>
        <span className="ml-auto shrink-0 text-xs text-muted-foreground">
          {masteredCount}/{totalSubjects} there
        </span>
      </Reveal>

      <Reveal as="section" className="space-y-2">
        <h2 className="text-sm font-semibold tracking-tight">What this roadmap gives you</h2>
        <ul className="ml-4 list-disc space-y-1 text-sm text-muted-foreground">
          {plan.outcomes.map((o, i) => (
            <li key={i}>{o}</li>
          ))}
        </ul>
      </Reveal>

      {/* ------------------------------------------- the classical AI map */}
      <ClassicalAIProgressMap navigate={navigate} />
    </div>
  );
}

/* ------------------------------------------------------------- the ribbon */

/**
 * The metro line: one node per stage, the segment shade carrying that
 * stage's mastery, a milestone flag on the closing node. Pure SVG over
 * computed values — nothing decorative.
 */
function StageRibbon({ stages, overall }: { stages: Array<{ title: string; mastery: number; weeks: number }>; overall: number }) {
  const W = Math.max(640, stages.length * 104 + 96);
  const H = 116;
  const y = 40;
  const xOf = (i: number) => 48 + (i / Math.max(1, stages.length - 1)) * (W - 96);
  const segColor = (m: number) =>
    m >= 0.999 ? "var(--dv-success-text)" : m > 0 ? "var(--dv-primary)" : "var(--dv-border-strong)";

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Roadmap progress ribbon: ${stages.length} stages, ${Math.round(overall * 100)} percent mastered overall`}>
        {/* segments */}
        {stages.slice(0, -1).map((st, i) => {
          return (
            <g key={i}>
              <line x1={xOf(i)} y1={y} x2={xOf(i + 1)} y2={y} stroke={segColor(st.mastery)} strokeWidth="5" strokeLinecap="round" opacity={st.mastery > 0 ? 1 : 0.65} />
              {/* the direction arrow sits at each segment midpoint */}
              <circle cx={(xOf(i) + xOf(i + 1)) / 2} cy={y} r="2.4" fill="var(--dv-surface)" stroke={segColor(st.mastery)} strokeWidth="1.4" opacity={st.mastery > 0 ? 1 : 0.6} />
            </g>
          );
        })}
        {/* nodes */}
        {stages.map((st, i) => {
          const done = st.mastery >= 0.999;
          const started = st.mastery > 0;
          const r = done ? 15 : 13;
          return (
            <g key={i}>
              {started && !done && <circle cx={xOf(i)} cy={y} r={r + 5} fill="none" stroke="var(--dv-primary)" strokeWidth="1.6" className="dv-pulse" />}
              <circle
                cx={xOf(i)}
                cy={y}
                r={r}
                fill={done ? "var(--dv-success-solid)" : started ? "var(--dv-primary)" : "var(--dv-surface)"}
                stroke={done || started ? "transparent" : "var(--dv-border-strong)"}
                strokeWidth="1.6"
              />
              <text
                x={xOf(i)}
                y={y + 4}
                textAnchor="middle"
                fontSize="11"
                className="font-mono font-bold"
                fill={done || started ? "#fff" : "var(--dv-ink-3)"}
                pointerEvents="none"
              >
                {done ? "✓" : i + 1}
              </text>
              {/* labels — two balanced lines, no ellipsis */}
              {splitLabel(st.title).map((lineTxt, li) => (
                <text key={li} x={xOf(i)} y={y - 25 + li * 11} textAnchor="middle" fontSize="9" className="fill-[var(--dv-ink)] font-semibold" pointerEvents="none">
                  {lineTxt}
                </text>
              ))}
              <text x={xOf(i)} y={y + 34} textAnchor="middle" fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono" pointerEvents="none">
                {st.mastery > 0 ? `${Math.round(st.mastery * 100)}% · ` : ""}
                {st.weeks} wk
              </text>
            </g>
          );
        })}
        {/* the closing milestone flag */}
        {stages.length > 0 && (
          <g>
            <path
              d={`M ${xOf(stages.length - 1) + 18} ${y - 10} L ${xOf(stages.length - 1) + 38} ${y - 10} L ${xOf(stages.length - 1) + 38} ${y - 3} L ${xOf(stages.length - 1) + 18} ${y - 3} Z`}
              fill="var(--dv-gold-400)"
              opacity={overall >= 1 ? 1 : 0.5}
            />
            <line x1={xOf(stages.length - 1) + 18} y1={y - 10} x2={xOf(stages.length - 1) + 18} y2={y + 6} stroke="var(--dv-ink-3)" strokeWidth="1.4" />
          </g>
        )}
      </svg>
    </div>
  );
}

/** split a stage title onto two balanced label lines (ribbon nodes) */
function splitLabel(s: string): string[] {
  if (s.length <= 14) return [s];
  const cut = s.lastIndexOf(" ", 15);
  const at = cut > 5 ? cut : 15;
  const second = s.slice(at + 1);
  if (second.length === 0) return [s];
  return [s.slice(0, at), second];
}
