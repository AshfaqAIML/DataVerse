"use client";

/**
 * Dashboard chart kit — the bespoke visualizations for the student
 * analytics surface. Every chart consumes genuine API payloads and renders
 * an honest empty state when the learner has no data yet — nothing is
 * decorated with fabricated numbers.
 *
 *   ConsistencyHeatmap — a 12-week calendar grid of daily activity
 *   StudyTrendArea    — weekly recorded study hours as an area chart
 *   ScoreTimeline     — graded assessment attempts on a time axis
 *   SubjectBars       — subject-wise course progress as horizontal bars
 *   MilestoneTrack    — learning milestones along a connected track
 *
 * (Radar and weekly bars come from GraphKit; the ring lives in the
 * dashboard file.) All SVG is theme-token driven and responsive.
 */
import { useMemo } from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ shared */

export function ChartPanel({
  title,
  hint,
  icon,
  action,
  empty,
  children,
  className,
}: {
  title: string;
  hint?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  empty?: { line: string; cta?: React.ReactNode };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-border-subtle bg-surface p-5 shadow-e1", className)}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            {icon}
            {title}
          </h2>
          {hint && <p className="t-caption mt-0.5 max-w-xl">{hint}</p>}
        </div>
        {action}
      </div>
      {/* the empty branch only fires when a real empty line is provided —
          an empty state without a line means "render the chart" */}
      {empty?.line ? (
        <div className="flex min-h-[120px] flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface-subtle/40 px-6 py-8 text-center">
          <p className="t-body max-w-sm">{empty.line}</p>
          {empty.cta}
        </div>
      ) : (
        children
      )}
    </section>
  );
}

const WEEKDAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function isoDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/* ------------------------------------------------------ consistency heatmap */

export interface HeatCell {
  date: string;
  total: number;
  minutes: number;
}

/** GitHub-style calendar grid: 12 columns (weeks) × 7 rows (Mon–Sun). The
 *  intensity scale is computed from the learner's own busiest day — so the
 *  chart is honest about relative effort, never a fabricated gradient. */
export function ConsistencyHeatmap({ days, streak }: { days: HeatCell[]; streak: number }) {
  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // grid starts on the Monday of the week 11 weeks before this one
  const mondayThis = new Date(today);
  mondayThis.setDate(mondayThis.getDate() - ((mondayThis.getDay() + 6) % 7));
  const gridStart = new Date(mondayThis);
  gridStart.setDate(gridStart.getDate() - 11 * 7);

  const weeks = Array.from({ length: 12 }, (_, w) =>
    Array.from({ length: 7 }, (_, dw) => {
      const d = new Date(gridStart);
      d.setDate(d.getDate() + w * 7 + dw);
      return d;
    })
  );

  const maxTotal = Math.max(1, ...days.map((d) => d.total));
  const activeDays = days.filter((d) => d.total > 0).length;
  const level = (total: number) => (total === 0 ? 0 : Math.max(1, Math.ceil((total / maxTotal) * 4)));

  const CELL = 13;
  const GAP = 3.5;
  const LABEL_W = 26;
  const W = LABEL_W + 12 * (CELL + GAP) + 4;
  const H = 18 + 7 * (CELL + GAP) + 26;

  return (
    <div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[430px]" role="img" aria-label={`Daily learning activity over the last 12 weeks: ${activeDays} active days`}>
          {/* weekday labels */}
          {WEEKDAY.map((wd, i) =>
            i % 2 === 0 ? (
              <text key={wd} x={0} y={22 + i * (CELL + GAP) + CELL / 2 + 3.5} fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
                {wd}
              </text>
            ) : null
          )}
          {/* month labels above the columns where the month changes */}
          {weeks.map((week, w) => {
            const first = week[0];
            const prev = week.length > 0 && w > 0 ? weeks[w - 1][0] : null;
            if (w === 0 || (prev && prev.getMonth() !== first.getMonth())) {
              const x = LABEL_W + w * (CELL + GAP);
              return (
                <text key={`m-${w}`} x={x} y={11} fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
                  {first.toLocaleDateString(undefined, { month: "short" })}
                </text>
              );
            }
            return null;
          })}
          {/* the cells */}
          {weeks.map((week, w) =>
            week.map((d, dw) => {
              const key = isoDay(d);
              const cell = byDate.get(key);
              const total = cell?.total ?? 0;
              const minutes = cell?.minutes ?? 0;
              const isFuture = d > today;
              const lv = level(total);
              const fill =
                lv === 0 || isFuture
                  ? "color-mix(in srgb, var(--dv-ink) 7%, transparent)"
                  : `color-mix(in srgb, var(--dv-viz-3) ${[0, 22, 44, 66, 88, 100][lv]}%, var(--dv-surface))`;
              return (
                <rect
                  key={key}
                  x={LABEL_W + w * (CELL + GAP)}
                  y={18 + dw * (CELL + GAP)}
                  width={CELL}
                  height={CELL}
                  rx={3}
                  fill={fill}
                  stroke={d.getTime() === today.getTime() ? "var(--dv-primary)" : "transparent"}
                  strokeWidth={d.getTime() === today.getTime() ? 1.6 : 0}
                  style={{ transition: "fill 200ms" }}
                >
                  <title>
                    {d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} ·{" "}
                    {total === 0 ? "no activity" : `${total} activit${total === 1 ? "y" : "ies"}${minutes > 0 ? ` · ${Math.round(minutes / 6) / 10}h recorded` : ""}`}
                  </title>
                </rect>
              );
            })
          )}
          {/* legend */}
          <g>
            <text x={LABEL_W} y={H - 8} fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
              less
            </text>
            {[1, 2, 3, 4].map((lv) => (
              <rect
                key={lv}
                x={LABEL_W + 32 + (lv - 1) * (CELL + GAP)}
                y={H - 19}
                width={CELL}
                height={CELL}
                rx={3}
                fill={`color-mix(in srgb, var(--dv-viz-3) ${[0, 22, 44, 66, 88][lv]}%, var(--dv-surface))`}
              />
            ))}
            <text x={LABEL_W + 32 + 4 * (CELL + GAP) + 4} y={H - 8} fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
              more
            </text>
          </g>
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border-subtle pt-3 text-[12px] text-ink-2">
        <span className="tabular">
          <strong className="text-ink">{activeDays}</strong> active days / 84
        </span>
        <span className="tabular">
          <strong className="text-ink">{Math.round((activeDays / 84) * 100)}%</strong> consistency
        </span>
        <span className="tabular">
          current streak <strong className="text-ink">{streak}d</strong>
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------- study hour trend */

/** Weekly recorded study hours as a smooth area + line. Buckets are
 *  computed from the API's daily cells — sums, never smoothed. */
export function StudyTrendArea({ days }: { days: HeatCell[] }) {
  const buckets = useMemo(() => {
    // 12 weekly buckets ending with the current week (Mon-based)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const mondayThis = new Date(today);
    mondayThis.setDate(mondayThis.getDate() - ((mondayThis.getDay() + 6) % 7));
    const out: Array<{ label: string; hours: number }> = [];
    for (let w = 11; w >= 0; w--) {
      const start = new Date(mondayThis);
      start.setDate(start.getDate() - w * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      let minutes = 0;
      for (const d of days) {
        const t = new Date(d.date + "T00:00:00");
        if (t >= start && t < end) minutes += d.minutes;
      }
      out.push({
        label: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        hours: Math.round((minutes / 60) * 10) / 10,
      });
    }
    return out;
  }, [days]);

  const W = 640;
  const H = 210;
  const PAD = { l: 34, r: 14, t: 16, b: 26 };
  const maxHours = Math.max(1, ...buckets.map((b) => b.hours));
  const yMax = Math.ceil(maxHours / 2) * 2 || 2;
  const n = buckets.length;
  const xOf = (i: number) => PAD.l + (i / Math.max(1, n - 1)) * (W - PAD.l - PAD.r);
  const yOf = (h: number) => H - PAD.b - (h / yMax) * (H - PAD.t - PAD.b);

  const line = buckets.map((b, i) => `${i ? "L" : "M"} ${xOf(i).toFixed(1)} ${yOf(b.hours).toFixed(1)}`).join(" ");
  const area = `${line} L ${xOf(n - 1).toFixed(1)} ${H - PAD.b} L ${xOf(0).toFixed(1)} ${H - PAD.b} Z`;
  const totalHours = Math.round(buckets.reduce((s, b) => s + b.hours, 0) * 10) / 10;
  const avg = buckets.reduce((s, b) => s + b.hours, 0) / n;
  const last = buckets[n - 1]?.hours ?? 0;
  const prev = buckets[n - 2]?.hours ?? 0;
  const delta = Math.round((last - prev) * 10) / 10;

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Weekly recorded study hours over 12 weeks, ${totalHours} hours in total`}>
        <defs>
          <linearGradient id="study-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--dv-viz-3)" stopOpacity="0.30" />
            <stop offset="100%" stopColor="var(--dv-viz-3)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* y grid */}
        {[0, yMax / 2, yMax].map((g) => (
          <g key={g}>
            <line x1={PAD.l} y1={yOf(g)} x2={W - PAD.r} y2={yOf(g)} stroke="var(--dv-border-subtle)" strokeWidth="1" />
            <text x={PAD.l - 6} y={yOf(g) + 3.5} textAnchor="end" fontSize="9" className="fill-[var(--dv-ink-3)] font-mono">
              {Math.round(g)}h
            </text>
          </g>
        ))}
        {/* average rail */}
        <line x1={PAD.l} y1={yOf(avg)} x2={W - PAD.r} y2={yOf(avg)} stroke="var(--dv-ink-3)" strokeWidth="1" strokeDasharray="4 4" opacity="0.55" />
        <text x={W - PAD.r} y={yOf(avg) - 5} textAnchor="end" fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
          avg {avg.toFixed(1)}h
        </text>
        {/* the area and line */}
        <path d={area} fill="url(#study-area)" />
        <path d={line} fill="none" stroke="var(--dv-viz-3)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
        {buckets.map((b, i) => (
          <g key={i}>
            <circle cx={xOf(i)} cy={yOf(b.hours)} r={i === n - 1 ? 4 : 3} fill="var(--dv-surface)" stroke="var(--dv-viz-3)" strokeWidth="2" style={{ transition: "cy 200ms" }}>
              <title>{`week of ${b.label}: ${b.hours}h recorded`}</title>
            </circle>
            {(i === 0 || i === n - 1 || i === Math.floor(n / 2)) && (
              <text x={xOf(i)} y={H - 8} textAnchor="middle" fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
                {b.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border-subtle pt-3 text-[12px] text-ink-2">
        <span className="tabular">
          <strong className="text-ink">{totalHours}h</strong> recorded in 12 weeks
        </span>
        <span className="tabular">
          avg <strong className="text-ink">{avg.toFixed(1)}h</strong>/week
        </span>
        {delta !== 0 && (
          <span className={cn("tabular font-semibold", delta > 0 ? "text-success-text" : "text-danger-text")}>
            {delta > 0 ? "▲" : "▼"} {Math.abs(delta)}h vs last week
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ score timeline */

export interface ScorePoint {
  at: string;
  score: number;
  passed: boolean;
  quizTitle: string;
  courseTitle: string;
}

/** Graded attempts as a chronological dot timeline — pass/fail carries the
 *  verdict, the y axis carries the score. */
export function ScoreTimeline({ points }: { points: ScorePoint[] }) {
  const W = 640;
  const H = 220;
  const PAD = { l: 34, r: 14, t: 18, b: 30 };
  const n = points.length;
  const t0 = points[0] ? new Date(points[0].at).getTime() : 0;
  const t1 = points[n - 1] ? new Date(points[n - 1].at).getTime() : 1;
  const span = Math.max(1, t1 - t0);
  const xOf = (i: number) => PAD.l + ((new Date(points[i].at).getTime() - t0) / span) * (W - PAD.l - PAD.r);
  const yOf = (s: number) => H - PAD.b - (s / 100) * (H - PAD.t - PAD.b);
  const avg = Math.round(points.reduce((s, p) => s + p.score, 0) / n);
  const passRate = Math.round((points.filter((p) => p.passed).length / n) * 100);

  const line = points.map((p, i) => `${i ? "L" : "M"} ${xOf(i).toFixed(1)} ${yOf(p.score).toFixed(1)}`).join(" ");

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${n} graded assessment attempts, average ${avg} percent, pass rate ${passRate} percent`}>
        {/* grid */}
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={PAD.l} y1={yOf(g)} x2={W - PAD.r} y2={yOf(g)} stroke="var(--dv-border-subtle)" strokeWidth="1" />
            <text x={PAD.l - 6} y={yOf(g) + 3.5} textAnchor="end" fontSize="9" className="fill-[var(--dv-ink-3)] font-mono">
              {g}
            </text>
          </g>
        ))}
        {/* average rail */}
        <line x1={PAD.l} y1={yOf(avg)} x2={W - PAD.r} y2={yOf(avg)} stroke="var(--dv-viz-3)" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.65" />
        <text x={W - PAD.r} y={yOf(avg) - 5} textAnchor="end" fontSize="8.5" className="fill-[var(--dv-viz-3)] font-mono">
          avg {avg}%
        </text>
        {/* the chronological line */}
        <path d={line} fill="none" stroke="var(--dv-border-strong)" strokeWidth="1.4" opacity="0.7" />
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={xOf(i)}
              cy={yOf(p.score)}
              r={4.2}
              fill={p.passed ? "var(--dv-success-text)" : "var(--dv-danger-text)"}
              stroke="var(--dv-surface)"
              strokeWidth="1.6"
              style={{ transition: "cy 200ms" }}
            >
              <title>{`${new Date(p.at).toLocaleDateString()} · ${p.courseTitle} — ${p.quizTitle}: ${p.score}% (${p.passed ? "passed" : "not passed"})`}</title>
            </circle>
            {(i === 0 || i === n - 1) && (
              <text x={xOf(i)} y={H - 10} textAnchor={i === 0 ? "start" : "end"} fontSize="8.5" className="fill-[var(--dv-ink-3)] font-mono">
                {new Date(p.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border-subtle pt-3 text-[12px] text-ink-2">
        <span className="tabular">
          <strong className="text-ink">{n}</strong> graded attempts
        </span>
        <span className="tabular">
          average <strong className="text-ink">{avg}%</strong>
        </span>
        <span className="tabular">
          pass rate <strong className={cn("text-ink", passRate >= 70 ? "text-success-text" : passRate < 50 ? "text-danger-text" : undefined)}>{passRate}%</strong>
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- subject bars */

export interface SubjectBarRow {
  subject: string;
  color: string;
  courses: number;
  lessonsCompleted: number;
  lessonsTotal: number;
  pct: number;
}

export function SubjectBars({ rows }: { rows: SubjectBarRow[] }) {
  return (
    <div className="space-y-4">
      {rows.slice(0, 7).map((r) => (
        <div key={r.subject}>
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <p className="truncate text-[13px] font-semibold text-ink">
              {r.subject}
              <span className="ml-1.5 font-normal text-ink-3">
                {r.courses} course{r.courses === 1 ? "" : "s"}
              </span>
            </p>
            <span className="tabular text-[12px] font-semibold text-ink-2">
              {r.lessonsCompleted}/{r.lessonsTotal}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-inset" role="progressbar" aria-valuenow={r.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.subject}: ${r.lessonsCompleted} of ${r.lessonsTotal} lessons`}>
            <div
              className="dv-meter h-full rounded-full"
              style={{ width: `${r.pct}%`, background: r.color, transition: "width 400ms ease-out" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- milestone track */

export interface Milestone {
  id: string;
  label: string;
  sub?: string;
  state: "done" | "current" | "future";
  pct?: number;
}

/** A connected horizontal track of learning milestones. States are decided
 *  by the caller from genuine data — the track itself never invents them. */
export function MilestoneTrack({ items }: { items: Milestone[] }) {
  const currentIndex = items.findIndex((m) => m.state === "current");
  return (
    <div className="overflow-x-auto pb-2">
      <ol className="relative flex min-w-[560px] items-start justify-between gap-2 pt-1">
        {/* the connector line: solid up to the current milestone, faint after */}
        <span
          aria-hidden
          className="absolute left-[13px] right-[13px] top-[17px] h-[2px] rounded-full"
          style={{
            background:
              currentIndex >= 0
                ? `linear-gradient(to right, var(--dv-success-text) 0%, var(--dv-success-text) ${(currentIndex / Math.max(1, items.length - 1)) * 100}%, var(--dv-border-strong) ${(currentIndex / Math.max(1, items.length - 1)) * 100}%)`
                : "var(--dv-border-strong)",
          }}
        />
        {items.map((m) => {
          const done = m.state === "done";
          const current = m.state === "current";
          return (
            <li key={m.id} className="relative z-10 flex w-[92px] shrink-0 flex-col items-center text-center">
              <span
                className={cn(
                  "tabular flex h-[28px] w-[28px] items-center justify-center rounded-full text-[12px] font-bold ring-4 ring-surface",
                  done && "bg-success-solid text-white",
                  current && "border-2 border-primary bg-surface text-primary",
                  m.state === "future" && "border border-border-strong bg-surface text-ink-3"
                )}
              >
                {done ? "✓" : current ? `${Math.round(m.pct ?? 0)}%` : ""}
              </span>
              {current && <span aria-hidden className="absolute top-[38px] h-1 w-6 rounded-full bg-primary/70 dv-pulse" />}
              <p className={cn("mt-2 text-[11.5px] font-semibold leading-tight", done ? "text-ink-2" : current ? "text-ink" : "text-ink-3")}>{m.label}</p>
              {m.sub && <p className="t-meta mt-0.5 leading-tight">{m.sub}</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
