"use client";

/**
 * Academy home — the front door: what to continue, what to start, the
 * recommended roadmap, the placement offer, and the nine schools.
 */
import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap, Layers, LineChart, Play, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { curriculum, PLACEMENT_BANKS } from "@/lib/curriculum/data";
import { DATA_SCIENTIST_ROADMAP } from "@/lib/curriculum/data/roadmaps";
import { useStudentState } from "@/lib/academy/student";
import { SchoolIcon, formatHours } from "./shared";

const ROADMAP_ORDER = DATA_SCIENTIST_ROADMAP.stages.flatMap((s) => s.subjects);

export function AcademyHome({ navigate }: { navigate: (hash: string) => void }) {
  const state = useStudentState();
  const manifest = curriculum.stats();
  const [query, setQuery] = useState("");

  const actions = useMemo(() => curriculum.nextActions(state, ROADMAP_ORDER), [state]);
  const mastered = curriculum.masteredSubjects(state).length;
  const searchResults = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return curriculum.searchSubjects({ q, pageSize: 8 }).items;
  }, [query]);

  const readyTests = actions.unlocked.filter((s) => (PLACEMENT_BANKS[s.slug]?.length ?? 0) > 0);

  // The stage the student is currently inside (first with unmastered subjects).
  const plan = curriculum.planRoadmap("data-scientist", { state, hoursPerWeek: 8 });
  const currentStage = plan.stages.find((st) => st.subjects.some((s) => s.status !== "mastered")) ?? null;
  const remainingStages = currentStage ? plan.stages.length - currentStage.index + 1 : 0;

  return (
    <div className="space-y-10">
      {/* ------------------------------------------------------------- hero */}
      <section className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <GraduationCap className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">DataVerse Academy</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Nine schools, {manifest.subjects} subjects and a dependency-honest path from your first line of code to
              shipped data-science work. Math and statistics always arrive before the machine learning that needs
              them — and placement tests let you skip what you already know.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Schools", value: String(curriculum.registry.schools.length) },
            { label: "Subjects", value: String(manifest.subjects) },
            { label: "Lessons", value: manifest.lessons.toLocaleString() },
            { label: "Estimated hours", value: `${manifest.totalHours.toLocaleString()} h` },
          ].map((s) => (
            <Card key={s.label} className="py-4">
              <CardContent className="px-4">
                <p className="text-lg font-bold leading-tight">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card className="border-emerald-200 bg-emerald-50/50 py-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <CardContent className="flex flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-sm font-semibold">
                  Your record: {mastered} of {manifest.subjects} subjects mastered
                </p>
                <p className="text-xs text-muted-foreground">
                  {actions.inProgress.length > 0
                    ? `${actions.inProgress.length} subject${actions.inProgress.length > 1 ? "s" : ""} in progress`
                    : "Placement tests can waive subjects you already know"}
                </p>
              </div>
            </div>
            <div className="w-full sm:w-56">
              <Progress value={(mastered / manifest.subjects) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* ------------------------------------------------- continue learning */}
      {(actions.resume || actions.inProgress.length > 0) && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">Continue learning</h2>
          {actions.resume && (
            <Card className="border-sky-200 bg-sky-50/50 py-5 dark:border-sky-900 dark:bg-sky-950/30">
              <CardContent className="flex flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-sky-700 dark:text-sky-300">
                    Return to where you left off
                  </p>
                  <p className="mt-1 font-semibold">
                    {curriculum.subject(actions.resume.slug).title}{" "}
                    <span className="text-sm font-normal text-muted-foreground">
                      ({actions.resume.lessonsCompleted}/{actions.resume.lessonsTotal} lessons)
                    </span>
                  </p>
                </div>
                <Button onClick={() => navigate(`#/subject/${actions.resume!.slug}`)} className="shrink-0">
                  <Play className="mr-1.5 h-4 w-4" /> Resume
                </Button>
              </CardContent>
            </Card>
          )}
          {actions.inProgress
            .filter((s) => s.slug !== actions.resume?.slug)
            .slice(0, 4)
            .map((s) => (
              <button
                key={s.slug}
                onClick={() => navigate(`#/subject/${s.slug}`)}
                className="flex w-full items-center justify-between rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:bg-muted/50"
              >
                <span className="font-medium">
                  {curriculum.subject(s.slug).title}
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {s.lessonsCompleted}/{s.lessonsTotal} lessons
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
        </section>
      )}

      {/* ---------------------------------------------------- ready to start */}
      {actions.unlocked.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight">Ready to start right now</h2>
          <p className="text-sm text-muted-foreground">
            Prerequisites satisfied — unlocked by what you have already done.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {actions.unlocked.slice(0, 6).map((s) => (
              <button
                key={s.slug}
                onClick={() => navigate(`#/subject/${s.slug}`)}
                className="group rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="font-mono text-xs">
                    {curriculum.subject(s.slug).code}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatHours(s.hours)}</span>
                </div>
                <p className="mt-2 font-semibold leading-snug group-hover:underline">{s.title}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* --------------------------------------------------- roadmap + placement */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card className="py-5">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <LineChart className="h-4 w-4 text-emerald-600" /> The Data Scientist Roadmap
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            <p className="text-sm text-muted-foreground">
              {currentStage
                ? `You are in Stage ${currentStage.index} of ${plan.stages.length}: ${currentStage.title}. About ${currentStage.weeks} week${currentStage.weeks === 1 ? "" : "s"} at 8 h/week — ${remainingStages} stage${remainingStages === 1 ? "" : "s"} remain in total.`
                : "Roadmap complete — every stage mastered."}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {plan.stages.map((st) => (
                <Badge
                  key={st.index}
                  variant={currentStage?.index === st.index ? "default" : st.index < (currentStage?.index ?? 99) ? "secondary" : "outline"}
                  className="text-xs"
                >
                  {st.index}. {st.title}
                </Badge>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate("#/roadmap")} className="w-full">
              Open the full roadmap
            </Button>
          </CardContent>
        </Card>

        <Card className="py-5">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Layers className="h-4 w-4 text-violet-600" /> Test your existing knowledge
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            <p className="text-sm text-muted-foreground">
              Score 90%+ on a subject&apos;s placement test to waive it — its dependents unlock immediately, and its
              prerequisite chain is subsumed. 75–89% starts you at module 2.
            </p>
            <p className="text-sm">
              {readyTests.length > 0
                ? `${readyTests.length} unlocked subject${readyTests.length > 1 ? "s" : ""} you could test out of right now.`
                : "Placement tests are available for every subject — pick one from the placement hub."}
            </p>
            <Button size="sm" onClick={() => navigate("#/placement")} className="w-full">
              Open the placement hub
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* -------------------------------------------------------- the schools */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">The nine schools</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {curriculum.registry.schools.map((school) => {
            const stats = manifest.bySchool[school.code];
            return (
              <button
                key={school.code}
                onClick={() => navigate(`#/school/${school.slug}`)}
                className="group rounded-xl border bg-card p-4 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                    style={{ backgroundColor: school.color }}
                  >
                    <SchoolIcon name={school.icon} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight group-hover:underline">
                      School {school.code} · {school.name}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{school.tagline}</p>
                  </div>
                </div>
                <Separator className="my-3" />
                <p className="text-xs text-muted-foreground">
                  {stats.subjects} subjects · {stats.lessons} lessons · {formatHours(stats.hours)}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------- search */}
      <section className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all subjects — try 'pandas', 'confidence', 'dashboard'…"
            className="pl-9"
          />
        </div>
        {searchResults.length > 0 && (
          <div className="rounded-xl border bg-card divide-y">
            {searchResults.map((s) => (
              <button
                key={s.slug}
                onClick={() => navigate(`#/subject/${s.slug}`)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-muted/50"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Badge variant="outline" className="shrink-0 font-mono text-xs">
                    {s.code}
                  </Badge>
                  <span className="truncate font-medium">{s.title}</span>
                </span>
                <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
