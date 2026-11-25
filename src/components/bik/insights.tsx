"use client";

/**
 * bik/insights.tsx — My Learning Insights: a real BI dashboard over the
 * signed-in learner's own platform history.
 *
 * Data contract: GET /api/analytics/insights returns 12-week series,
 * 30-day dailies, 28-day vs previous-28-day comparison, subject mix,
 * quiz-score distributions, weekday heatmap and enrollments — all
 * computed live from the progress tables. This component never
 * fabricates: zero-history accounts get honest empty states, guests get
 * a sign-in prompt, and every delta/sparkline is derived from the
 * payload. Figure captions state what each aggregation actually counts.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, BookOpen, Brain, CheckCircle2, Loader2, LogIn, RefreshCw } from "lucide-react";
import { GkSurfaceProvider, GkReadouts } from "@/components/graphkit/frame";
import { Heatmap } from "@/components/graphkit/matrixviz";
import { KpiBand, KpiPanel } from "./kpi";
import { GroupedBarChart, HorizontalBarChart } from "./bars";
import { ViolinPlot } from "./violin";
import { AnalyticsTable } from "./table";
import { AuthDialog } from "@/components/academy/auth-dialogs";
import { deltaPct, fmtInt, fmtDeltaPct } from "@/lib/bik/stats";

/* ------------------------------- payload types ----------------------------- */

interface InsightsPayload {
  generatedAt: string;
  weeks: Array<{ weekStart: string; label: string; lessons: number; exercises: number; quizzes: number; minutes: number }>;
  days: Array<{ date: string; lessons: number; exercises: number; quizzes: number; minutes: number }>;
  current: { lessons: number; exercises: number; quizzes: number; minutes: number; quizAvg: number | null };
  previous: { lessons: number; exercises: number; quizzes: number; minutes: number; quizAvg: number | null };
  subjectMix: Array<{ subject: string; color: string; lessons: number; exercises: number; quizzes: number; minutes: number }>;
  scoreBySubject: Array<{ subject: string; color: string; scores: number[] }>;
  weekdayHeat: { dayLabels: string[]; matrix: number[][] };
  enrollments: Array<{
    courseTitle: string;
    subject: string | null;
    color: string;
    percentage: number;
    lessonsCompleted: number;
    lessonsTotal: number;
    lastTouchedAt: string | null;
  }>;
}

async function api<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(path, { cache: "no-store", ...init });
    if (!res.ok) return null;
    const body = await res.json();
    return (body?.data ?? body) as T;
  } catch {
    return null;
  }
}

function relDay(iso: string | null): string {
  if (!iso) return "—";
  const days = Math.round((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString();
}

/* --------------------------------- the view -------------------------------- */

export function LearningInsights({ navigate }: { navigate: (hash: string) => void }) {
  const [authState, setAuthState] = useState<"checking" | "signed-out" | "signed-in">("checking");
  const [data, setData] = useState<InsightsPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const payload = await api<InsightsPayload>("/api/analytics/insights");
    if (!payload) setError(true);
    else setData(payload);
    setLoading(false);
  }, []);

  useEffect(() => {
    (async () => {
      const session = await api<{ authenticated: boolean }>("/api/auth/session");
      if (!session?.authenticated) {
        setAuthState("signed-out");
        return;
      }
      setAuthState("signed-in");
      await load();
    })();
  }, [load]);

  const empty = useMemo(() => {
    if (!data) return false;
    return (
      data.current.lessons === 0 &&
      data.current.exercises === 0 &&
      data.current.quizzes === 0 &&
      data.current.minutes === 0 &&
      data.weeks.every((w) => w.lessons + w.exercises + w.quizzes === 0)
    );
  }, [data]);

  const busiestWeek = useMemo(() => {
    if (!data) return null;
    let best: { label: string; total: number } | null = null;
    for (const w of data.weeks) {
      const total = w.lessons + w.exercises + w.quizzes;
      if (total > 0 && (!best || total > best.total)) best = { label: w.label, total };
    }
    return best;
  }, [data]);

  const topSubject = useMemo(() => {
    if (!data || !data.subjectMix.length) return null;
    return [...data.subjectMix].sort(
      (a, b) => b.lessons + b.exercises + b.quizzes - (a.lessons + a.exercises + a.quizzes),
    )[0];
  }, [data]);

  /* ------------------------------------------------------------------ guests */
  if (authState === "checking") {
    return (
      <div className="grid place-items-center rounded-2xl border border-border-subtle bg-surface py-24">
        <Loader2 className="h-5 w-5 animate-spin text-ink-3" aria-label="Checking session" />
      </div>
    );
  }

  if (authState === "signed-out") {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-e1 sm:p-12">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-viz-1/12">
          <LogIn className="h-5 w-5 text-viz-1" aria-hidden />
        </span>
        <h3 className="mt-4 font-display text-xl font-semibold text-ink">Your insights need your account</h3>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-3">
          This dashboard is computed live from your own progress tables — lessons completed, exercises
          submitted, quizzes graded. Sign in and everything you have studied paints the panels.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="rounded-xl bg-primary px-5 py-2.5 text-[13.5px] font-semibold text-primary-foreground shadow-e1 transition-shadow hover:shadow-e2"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => navigate("#/explore")}
            className="rounded-xl border border-border-subtle px-5 py-2.5 text-[13.5px] font-semibold text-ink-2 transition-colors hover:border-border"
          >
            Browse the catalogue first
          </button>
        </div>
        <AuthDialog
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onAuthed={() => window.location.reload()}
          reason="Learning insights are personalized — they need your account."
        />
      </div>
    );
  }

  /* ------------------------------------------------------------------ states */
  if (error) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center">
        <p className="text-sm text-ink-2">The insights service did not respond.</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border-subtle px-4 py-2 text-[13px] font-semibold text-ink-2 hover:border-border"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </button>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="grid place-items-center rounded-2xl border border-border-subtle bg-surface py-24">
        <div className="flex items-center gap-3 text-ink-3">
          <Loader2 className="h-5 w-5 animate-spin" aria-label="Loading insights" />
          <span className="text-sm">Aggregating your progress…</span>
        </div>
      </div>
    );
  }

  if (!data) return null;

  if (empty) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center shadow-e1 sm:p-12">
        <span className="mx-auto flex h-11 w-11 items-center rounded-xl bg-viz-1/12">
          <Activity className="h-5 w-5 text-viz-1" aria-hidden />
        </span>
        <h3 className="mt-4 font-display text-xl font-semibold text-ink">Nothing to analyze yet</h3>
        <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-3">
          The panels here fill from real events — a completed lesson, a passed exercise, a graded quiz.
          Start any course and this dashboard will begin describing it honestly.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate("#/explore")}
            className="rounded-xl bg-primary px-5 py-2.5 text-[13.5px] font-semibold text-primary-foreground shadow-e1 hover:shadow-e2"
          >
            Explore courses
          </button>
          <button
            type="button"
            onClick={() => navigate("#/placement")}
            className="rounded-xl border border-border-subtle px-5 py-2.5 text-[13.5px] font-semibold text-ink-2 hover:border-border"
          >
            Take a placement test
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ panels */
  const d = data;
  const hasScores = d.scoreBySubject.some((s) => s.scores.length > 0);
  const hasMix = d.subjectMix.length > 0;
  const heatMax = Math.max(1, ...d.weekdayHeat.matrix.flat());

  return (
    <GkSurfaceProvider mode="paper">
      <div className="space-y-6">
        {/* ------------------------------------------------------ KPI band ---- */}
        <KpiBand>
          <KpiPanel
            label="Lessons · 28 days"
            value={d.current.lessons}
            format={fmtInt}
            delta={deltaPct(d.current.lessons, d.previous.lessons)}
            deltaNote="vs the previous 28 days"
            absolute={`${d.current.lessons} completed`}
            spark={d.days.map((x) => x.lessons)}
            sparkLabel="lessons completed per day, last 30 days"
            sparkColor="var(--dv-viz-1)"
            emptyHint="No lessons completed in the last 28 days"
          />
          <KpiPanel
            label="Exercises · 28 days"
            value={d.current.exercises}
            format={fmtInt}
            delta={deltaPct(d.current.exercises, d.previous.exercises)}
            deltaNote="submissions vs previous 28 days"
            spark={d.days.map((x) => x.exercises)}
            sparkLabel="exercise submissions per day, last 30 days"
            sparkColor="var(--dv-viz-2)"
            emptyHint="No exercise submissions in the last 28 days"
          />
          <KpiPanel
            label="Quizzes · 28 days"
            value={d.current.quizzes}
            format={fmtInt}
            delta={deltaPct(d.current.quizzes, d.previous.quizzes)}
            deltaNote="graded attempts vs previous 28 days"
            spark={d.days.map((x) => x.quizzes)}
            sparkLabel="quizzes graded per day, last 30 days"
            sparkColor="var(--dv-viz-9)"
            emptyHint="No graded quizzes in the last 28 days"
          />
          <KpiPanel
            label="Learning minutes · 28 days"
            value={d.current.minutes}
            format={fmtInt}
            delta={deltaPct(d.current.minutes, d.previous.minutes)}
            deltaNote="time recorded on completed lessons"
            spark={d.days.map((x) => x.minutes)}
            sparkLabel="minutes per day, last 30 days"
            sparkColor="var(--dv-viz-5)"
            emptyHint="No recorded learning time in the last 28 days"
          />
        </KpiBand>

        {/* ------------------------------------------ hero + supporting rail -- */}
        <div className="grid gap-6 xl:grid-cols-[1.9fr_1.1fr]">
          <GroupedBarChart
            title="Weekly learning activity"
            subtitle="Twelve weeks of lessons, exercises and quizzes, stacked per week — all counted from your progress tables."
            eyebrow="My analytics"
            categories={d.weeks.map((w) => w.label)}
            mode="stacked"
            series={[
              { label: "Lessons", values: d.weeks.map((w) => w.lessons) },
              { label: "Exercises", values: d.weeks.map((w) => w.exercises) },
              { label: "Quizzes", values: d.weeks.map((w) => w.quizzes) },
            ]}
            yLabel="events / week"
            format={fmtInt}
            readouts={[
              { label: "12-week events", value: fmtInt(d.weeks.reduce((s, w) => s + w.lessons + w.exercises + w.quizzes, 0)) },
              { label: "12-week minutes", value: fmtInt(d.weeks.reduce((s, w) => s + w.minutes, 0)) },
              {
                label: "quiz avg · 28d",
                value: d.current.quizAvg !== null ? `${d.current.quizAvg.toFixed(1)}%` : "—",
              },
              ...(busiestWeek
                ? [{ label: "busiest week", value: `${busiestWeek.label} · ${busiestWeek.total} events` }]
                : []),
            ]}
            explanation={
              busiestWeek
                ? `Your busiest week in the window was the week of ${busiestWeek.label} with ${busiestWeek.total} learning events. ${topSubject ? `Your strongest subject is ${topSubject.subject} (${topSubject.lessons + topSubject.exercises + topSubject.quizzes} events so far).` : ""}`
                : "Every bar is a real count — nothing here is estimated."
            }
          />

          <Heatmap
            title="When you learn"
            subtitle="Learning events by weekday × week. Colour deepens with real counts — no smoothing."
            eyebrow="My analytics"
            scale="sequential"
            domain={[0, heatMax]}
            matrix={d.weekdayHeat.matrix}
            rowLabels={d.weekdayHeat.dayLabels}
            colLabels={d.weeks.map((w) => w.label)}
            formatValue={(v) => (v > 0 ? String(v) : "")}
          />
        </div>

        {/* ---------------------------------------- distributions + subject mix */}
        <div className="grid gap-6 xl:grid-cols-2">
          {hasScores ? (
            <ViolinPlot
              title="Quiz scores by subject"
              subtitle="Every graded attempt, plotted as a distribution per subject (strip of dots when attempts are scarce)."
              eyebrow="My analytics"
              groups={d.scoreBySubject.map((s) => ({ label: s.subject, values: s.scores, color: s.color }))}
              yLabel="score (%)"
              format={(v) => `${Math.round(v)}`}
              explanation="Density shapes are Gaussian kernel estimates with Scott's rule; the inner box is the interquartile range with the median bar. n under each violin is the true attempt count."
            />
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed border-border-subtle bg-surface p-10 text-center">
              <div>
                <Brain className="mx-auto h-5 w-5 text-ink-3" aria-hidden />
                <p className="mt-3 text-[14px] font-semibold text-ink">No graded quizzes yet</p>
                <p className="mt-1 max-w-xs text-[12.5px] leading-relaxed text-ink-3">
                  Take any lesson checkpoint quiz and its score joins this distribution.
                </p>
              </div>
            </div>
          )}

          {hasMix ? (
            <HorizontalBarChart
              title="Where your time goes"
              subtitle="Learning minutes recorded on completed lessons, ranked by subject."
              eyebrow="My analytics"
              items={d.subjectMix.map((s) => ({
                key: s.subject,
                value: s.minutes,
                color: s.color,
                note: `${s.lessons} lessons · ${s.exercises} exercises · ${s.quizzes} quizzes`,
              }))}
              valueLabel="minutes"
              format={fmtInt}
              readouts={[
                { label: "subjects studied", value: String(d.subjectMix.length) },
                { label: "total minutes", value: fmtInt(d.subjectMix.reduce((s, x) => s + x.minutes, 0)) },
              ]}
              explanation="Ranked by minutes recorded on completed lessons. Hover a row for the subject's full activity counts."
            />
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed border-border-subtle bg-surface p-10 text-center">
              <div>
                <BookOpen className="mx-auto h-5 w-5 text-ink-3" aria-hidden />
                <p className="mt-3 text-[14px] font-semibold text-ink">No subject history yet</p>
                <p className="mt-1 max-w-xs text-[12.5px] leading-relaxed text-ink-3">
                  Complete a lesson to anchor your first subject here.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ------------------------------------------------- enrollment table -- */}
        <AnalyticsTable
          title="Course portfolio"
          subtitle="Every active enrollment with live completion percentage, lesson counts and last-touch recency."
          eyebrow="My analytics"
          rowKey="courseTitle"
          sample={false}
          columns={[
            { key: "courseTitle", label: "Course" },
            { key: "subject", label: "Subject" },
            { key: "percentage", label: "Progress", bar: true, suffix: "%" },
            {
              key: "lessonsCompleted",
              label: "Lessons",
              noSort: false,
              format: (r) => (
                <span className="font-mono tabular">
                  {r.lessonsCompleted as number}/{r.lessonsTotal as number}
                </span>
              ),
            },
            { key: "lastTouchedAt", label: "Last touched", noSort: true, format: (r) => relDay(r.lastTouchedAt as string | null) },
          ]}
          rows={d.enrollments.map((e) => ({
            courseTitle: e.courseTitle,
            subject: e.subject ?? "—",
            percentage: e.percentage,
            lessonsCompleted: e.lessonsCompleted,
            lessonsTotal: e.lessonsTotal,
            lastTouchedAt: e.lastTouchedAt,
          }))}
          readouts={
            d.enrollments.length
              ? [
                  { label: "enrollments", value: String(d.enrollments.length) },
                  { label: "furthest along", value: `${[...d.enrollments].sort((a, b) => b.percentage - a.percentage)[0].courseTitle}` },
                ]
              : undefined
          }
          explanation="Progress bars are the course-progress percentage stored by the study reader — the same number your dashboard shows."
        />

        {/* footer honesty strip */}
        <GkReadouts
          items={[
            { label: "data source", value: "/api/analytics/insights" },
            { label: "computed", value: new Date(d.generatedAt).toLocaleString() },
            { label: "window", value: "12 weeks / 30 days / 28-day compare" },
            { label: "fabrication", value: "none — own data only" },
          ]}
        />
        <div className="flex items-center justify-between gap-3 pb-2">
          <p className="flex items-center gap-1.5 text-[11px] text-ink-3">
            <CheckCircle2 className="h-3.5 w-3.5 text-viz-5" aria-hidden />
            Every figure above is derived from the signed-in learner&rsquo;s own progress tables.
          </p>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-border-subtle px-3.5 py-1.5 text-[12px] font-semibold text-ink-3 transition-colors hover:border-border hover:text-ink-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Recompute
          </button>
        </div>
      </div>
    </GkSurfaceProvider>
  );
}
