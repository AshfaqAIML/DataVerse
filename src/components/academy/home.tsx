"use client";

/**
 * Academy home — the entrance to a serious international learning
 * institution. Fourteen composed sections (hero → footer):
 *
 *   1  Hero — mission, CTAs, animated artwork over a brand wash
 *   2  Introduction — what the academy is, honestly (real registry numbers)
 *   3  Learning schools — the ten schools
 *   4  Career learning paths — the staged roadmaps
 *   5  Featured programmes — the five interactive courses
 *   6  Classical AI introduction — school J, the symbolic half
 *   7  Mathematics and statistics — schools B + C
 *   8  Programming and data science — schools A + E
 *   9  Interactive learning laboratories — the engines in the browser
 *   10 AI personal tutor — Ada
 *   11 Practical project learning — the build-to-learn record
 *   12 Career development — the graduation arc
 *   13 Final call to action
 *   14 Professional footer (SiteFooter, in the shell)
 *
 * Typography carries the hierarchy; color is restrained; every number,
 * subject, project and destination is real registry data.
 */
import { useMemo } from "react";
import {
  ArrowRight,
  Cpu,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Database,
  FlaskConical,
  GraduationCap,
  Grid3x3,
  Map,
  MessagesSquare,
  Play,
  Sigma,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { curriculum } from "@/lib/curriculum/data";
import { DATA_SCIENTIST_ROADMAP } from "@/lib/curriculum/data/roadmaps";
import { useStudentState } from "@/lib/academy/student";
import { SchoolIcon, formatHours } from "./shared";
import { PROGRAMMES } from "./programmes";
import {
  AdaArt,
  CodeCardArt,
  CompassArt,
  DistributionArt,
  HeroArtwork,
  ProjectArt,
  RoadmapArt,
  SearchTreeArt,
} from "./artwork";

const PROGRAMME_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  book: BookOpen,
  database: Database,
  sigma: Sigma,
  grid: Grid3x3,
  chart: BarChart3,
  cpu: Cpu,
  code: Terminal,
};

export function AcademyHome({ navigate }: { navigate: (hash: string) => void }) {
  const state = useStudentState();
  const manifest = curriculum.stats();

  const actions = useMemo(() => curriculum.nextActions(state, DATA_SCIENTIST_ROADMAP.stages.flatMap((s) => s.subjects)), [state]);
  const registryProjectCount = useMemo(
    () => curriculum.registry.subjects.reduce((n, s) => n + s.projects.length, 0),
    []
  );

  const classical = curriculum.registry.schools.find((s) => s.slug === "classical-ai")!;
  const classicalSubjects = curriculum.registry.subjects.filter((s) => s.school === "J");

  const schoolsByCode = (code: string) => curriculum.registry.subjects.filter((s) => s.school === code);
  const roadmapSubjects = DATA_SCIENTIST_ROADMAP.stages.flatMap((s) => s.subjects).length;

  /** Real registry stats for the paired-school art captions. */
  const pairStats = (a: string, b: string) => {
    const sa = manifest.bySchool[a];
    const sb = manifest.bySchool[b];
    return {
      subjects: sa.subjects + sb.subjects,
      lessons: sa.lessons + sb.lessons,
      hours: formatHours(sa.hours + sb.hours),
    };
  };
  const mathAndStats = pairStats("B", "C");
  const progAndDs = pairStats("A", "E");
  const careerSchool = pairStats("I", "I");

  const primaryCta = actions.resume
    ? { label: "Continue learning", hash: `#/subject/${actions.resume.slug}` }
    : { label: "Start learning", hash: "#/course" };

  return (
    <div className="min-w-0">
      {/* ============================================================ 1 · HERO */}
      <section className="dv-wash relative overflow-hidden border-b border-border-subtle">
        <div className="dv-grid-texture absolute inset-0" aria-hidden="true" />
        <div className="dv-container relative pb-14 pt-12 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
          <div className="min-w-0 dv-rise">
            <p className="eyebrow text-indigo-700 dark:text-indigo-300">DataVerse Academy</p>
            <h1 className="t-hero mt-4 text-ink">
              Learn the <em className="font-display italic text-primary">Foundations</em>.
              Master the <em className="font-display italic text-primary">Intelligence</em>.
              Build the <em className="font-display italic text-primary">Future</em>.
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-2 sm:text-base">
              From programming and mathematics to classical artificial intelligence, data science and
              machine learning — develop real skills through structured learning, interactive
              laboratories and practical projects.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(primaryCta.hash)}
                className="flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground shadow-e2 transition-all duration-150 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-e3"
              >
                {actions.resume ? <Play className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
                {primaryCta.label}
              </button>
              <button
                type="button"
                onClick={() => navigate("#/explore")}
                className="flex h-11 items-center gap-2 rounded-lg border border-border bg-surface px-5 text-sm font-medium text-ink shadow-e1 transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-e2"
              >
                <Compass className="h-4 w-4 text-ink-3" />
                Explore courses
              </button>
            </div>
            <p className="mt-5 grid grid-cols-1 gap-x-5 gap-y-1.5 text-xs text-ink-3 sm:grid-cols-3">
              <span className="flex items-center gap-1.5 leading-snug">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success-text" />
                Every output machine-verified
              </span>
              <span className="flex items-center gap-1.5 leading-snug">
                <FlaskConical className="h-3.5 w-3.5 shrink-0 text-primary" />
                Labs run in your browser
              </span>
              <span className="flex items-center gap-1.5 leading-snug">
                <Map className="h-3.5 w-3.5 shrink-0 text-ink-3" />
                Ten staged schools · {manifest.subjects} subjects
              </span>
            </p>
          </div>
          <div className="min-w-0 dv-rise dv-delay-2 mx-auto w-full max-w-md pr-2 lg:max-w-[33rem]">
            <HeroArtwork className="h-auto w-full" />
          </div>
        </div>

        {/* returning learners: the honest next step, right where the eye lands */}
        {actions.resume && (
          <div className="relative mt-8">
            <button
              type="button"
              onClick={() => navigate(`#/subject/${actions.resume!.slug}`)}
              className="group flex w-full items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-surface/80 px-5 py-3.5 text-left shadow-e1 backdrop-blur-sm transition-all duration-150 hover:shadow-e2 dark:border-indigo-800 dark:bg-surface/70"
            >
              <div className="min-w-0">
                <p className="eyebrow text-primary">Pick up where you left off</p>
                <p className="mt-1 truncate text-[15px] font-medium text-ink">
                  {curriculum.subject(actions.resume.slug).title}
                  <span className="tabular ml-2 text-sm font-normal text-ink-3">
                    {actions.resume.lessonsCompleted}/{actions.resume.lessonsTotal} lessons
                  </span>
                </p>
              </div>
              <span className="flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 group-hover:bg-primary-hover">
                <Play className="h-3.5 w-3.5" /> Resume
              </span>
            </button>
          </div>
        )}
        </div>
      </section>

      {/* ================================================ 2 · INTRODUCTION */}
      <section className="dv-container dv-section">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">The institution</p>
            <h2 className="t-section mt-2 text-ink">
              An academy built the honest way
            </h2>
            <p className="t-lede mt-4">
              DataVerse Academy is a complete, dependency-honest curriculum: mathematics and
              statistics always arrive before the machine learning that needs them, and nothing
              unlocks before you are ready for it.
            </p>
            <p className="t-body mt-4">
              Every program output you will ever see on this platform was executed by a real
              engine and verified before it reached the page. The engines themselves — Python,
              NumPy, PostgreSQL — run locally in your browser, so practice is safe, instant and
              private. And if you already know a subject, a placement test lets you prove it and
              move on.
            </p>
          </div>
          <div className="min-w-0 grid grid-cols-2 gap-x-8 gap-y-8 self-center border-y border-border-subtle py-8 sm:grid-cols-2 lg:border-0 lg:py-0">
            {[
              { value: String(curriculum.registry.schools.length), label: "Learning schools" },
              { value: String(manifest.subjects), label: "Prerequisite-mapped subjects" },
              { value: manifest.lessons.toLocaleString(), label: "Lessons in the registry" },
              { value: `${manifest.totalHours.toLocaleString()} h`, label: "Estimated study time" },
            ].map((s) => (
              <div key={s.label}>
                <p className="tabular font-display text-4xl font-medium leading-none text-ink">{s.value}</p>
                <p className="t-caption mt-2">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================== 3 · LEARNING SCHOOLS */}
      <section className="dv-band border-y border-border-subtle dv-section">
        <div className="dv-container">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="eyebrow">The curriculum</p>
              <h2 className="t-section mt-2 text-ink">Ten learning schools</h2>
              <p className="t-caption mt-1.5 max-w-xl">
                From first tools to classical AI — each school is a coherent discipline, and the
                dependency graph between subjects keeps the order honest.
              </p>
            </div>
            <button type="button" onClick={() => navigate("#/explore")} className="link-dv w-fit text-sm">
              Browse every subject →
            </button>
          </div>
          <div className="mt-8 grid gap-x-10 gap-y-1 sm:grid-cols-2">
            {curriculum.registry.schools.map((school) => {
              const stats = manifest.bySchool[school.code];
              return (
                <button
                  key={school.code}
                  type="button"
                  onClick={() => navigate(`#/school/${school.slug}`)}
                  className="group flex items-start gap-3.5 rounded-lg px-3 py-3 text-left transition-colors duration-150 hover:bg-surface"
                >
                  <span
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${school.color} 12%, transparent)`,
                      color: school.color,
                    }}
                  >
                    <SchoolIcon name={school.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium leading-tight text-ink group-hover:text-primary">
                      <span className="mr-1.5 font-mono text-xs font-normal text-ink-3">{school.code}</span>
                      {school.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-ink-3">{school.tagline}</p>
                    <p className="tabular mt-1.5 text-xs text-ink-3">
                      {stats.subjects} subjects · {stats.lessons} lessons
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ========================================== 4 · CAREER LEARNING PATHS */}
      <section className="dv-container dv-section">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Guided journeys</p>
            <h2 className="t-section mt-2 text-ink">Career learning paths</h2>
            <p className="t-lede mt-4">
              The recommended Data Scientist path sequences {roadmapSubjects} subjects into ten
              dependency-honest stages — you always arrive prepared, never ahead of yourself.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {DATA_SCIENTIST_ROADMAP.stages.map((st, i) => (
                <span
                  key={st.title}
                  className="tabular rounded-full border border-border-subtle bg-surface-subtle px-3 py-1 text-xs font-medium text-ink-2"
                >
                  {i + 1} · {st.title}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("#/roadmap")}
                className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
              >
                <Map className="h-4 w-4" />
                Open the roadmaps
              </button>
              <button
                type="button"
                onClick={() => navigate("#/placement")}
                className="flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink shadow-e1 transition-colors duration-150 hover:bg-surface-subtle"
              >
                Test out of what you know
              </button>
            </div>
          </div>
          <div className="min-w-0 space-y-4">
            <RoadmapArt className="w-full" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {curriculum.registry.roadmaps.map((r) => (
                <div key={r.slug} className="rounded-xl border border-border-subtle bg-surface p-4 shadow-e1">
                  <p className="t-item text-ink">{r.title}</p>
                  <p className="t-caption mt-1 line-clamp-2">{r.audience}</p>
                  <p className="tabular mt-2.5 text-xs text-ink-3">
                    {r.stages.length} stages · {r.stages.flatMap((s) => s.subjects).length} subjects
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================ 5 · FEATURED PROGRAMMES */}
      <section className="dv-band border-y border-border-subtle dv-section">
        <div className="dv-container">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="eyebrow">The programmes</p>
              <h2 className="t-section mt-2 text-ink">{PROGRAMMES.length} interactive programmes</h2>
              <p className="t-caption mt-1.5 max-w-xl">
                Authored end to end — lessons, tiered exercises, chapter assessments and a project
                in every part. Every claimed output verified on the real engine.
              </p>
            </div>
            <button type="button" onClick={() => navigate("#/explore")} className="link-dv w-fit text-sm">
              Explore the catalogue →
            </button>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMMES.map((p, i) => {
              const Icon = PROGRAMME_ICONS[p.icon];
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => navigate(p.hash)}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface p-5 text-left shadow-e1 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-e2",
                    i === 0 && "sm:col-span-2 lg:col-span-1 lg:row-span-1"
                  )}
                >
                  <span
                    className="absolute inset-x-0 top-0 h-0.5"
                    style={{ background: `linear-gradient(to right, ${p.hue}, transparent 72%)` }}
                  />
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `color-mix(in srgb, ${p.hue} 12%, transparent)` }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-ink-3 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </div>
                  <p className="t-item mt-4 text-ink group-hover:text-primary">{p.title}</p>
                  <p className="t-caption mt-1.5 line-clamp-2 flex-1">{p.subtitle}</p>
                  <p className="tabular mt-4 flex flex-wrap gap-x-2 text-xs text-ink-3">
                    <span>{p.lessons} lessons</span>
                    <span>· {Number.isInteger(p.hours) ? p.hours : p.hours.toFixed(1)} h</span>
                    <span>· {p.engine}</span>
                  </p>
                </button>
              );
            })}
            {/* the catalogue tile — a real destination, completing the grid */}
            <button
              type="button"
              onClick={() => navigate("#/explore")}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-dashed border-border-strong bg-surface-subtle/50 p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/60 hover:bg-accent"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface shadow-e1">
                  <Compass className="h-5 w-5 text-primary" />
                </span>
                <ArrowRight className="h-4 w-4 text-ink-3 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <p className="t-item mt-4 text-ink group-hover:text-primary">Explore the full catalogue</p>
              <p className="t-caption mt-1.5 line-clamp-2 flex-1">
                Ten schools and every subject in the registry, with placement tests to test out of what you already know.
              </p>
              <p className="tabular mt-4 flex flex-wrap gap-x-2 text-xs text-ink-3">
                <span>{manifest.subjects} subjects</span>
                <span>· {manifest.projects} projects</span>
                <span>· placement ready</span>
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================== 6 · CLASSICAL AI (SCHOOL J) */}
      <section className="dv-container dv-section">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow" style={{ color: classical.color }}>
              School {classical.code} · {classical.name}
            </p>
            <h2 className="t-section mt-2 text-ink">The symbolic half of intelligence</h2>
            <p className="t-lede mt-4">
              Before neural networks, AI was search, logic and planning — and it still powers the
              systems that must explain themselves. This school teaches classical AI the honest
              way: every algorithm implemented by hand at least once.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {classicalSubjects.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => navigate(`#/subject/${s.slug}`)}
                  className="group flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-left shadow-e1 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-e2"
                >
                  <span className="mt-0.5 font-mono text-[11px] text-ink-3">{s.code}</span>
                  <span className="line-clamp-2 min-w-0 flex-1 text-[13px] font-medium leading-snug text-ink group-hover:text-primary">
                    {s.title}
                  </span>
                  <span className="tabular mt-0.5 shrink-0 text-[11px] text-ink-3">{formatHours(curriculum.hours(s.slug))}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate("#/school/classical-ai")}
              className="mt-6 flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
            >
              Enter the Classical AI school
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="min-w-0 dv-band rounded-2xl p-6 sm:p-8">
            <SearchTreeArt className="mx-auto w-full max-w-sm" />
          </div>
        </div>
      </section>

      {/* ================================= 7 · MATHEMATICS AND STATISTICS (B+C) */}
      <section className="dv-band border-y border-border-subtle dv-section">
        <div className="dv-container grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div className="min-w-0 order-2 flex flex-col rounded-2xl bg-surface p-6 shadow-e1 sm:p-8 lg:order-1">
            <DistributionArt className="mx-auto w-full max-w-sm" />
            <div className="mt-5 border-t border-border-subtle pt-4">
              <p className="text-center font-mono text-[11px] tracking-wide text-ink-3">
                Schools B + C · {mathAndStats.subjects} subjects · {mathAndStats.lessons} lessons · {mathAndStats.hours}
              </p>
              <p className="mt-1.5 text-center text-xs leading-relaxed text-ink-3">
                Hand calculation before libraries — the distribution above is derived, not plotted.
              </p>
            </div>
          </div>
          <div className="min-w-0 order-1 lg:order-2">
            <p className="eyebrow">Schools B + C</p>
            <h2 className="t-section mt-2 text-ink">Mathematics and statistics</h2>
            <p className="t-lede mt-4">
              The mathematics you skipped in school, rebuilt for data work — then the statistics
              that turn numbers into defensible conclusions. Hand calculations before libraries,
              always.
            </p>
            <div className="mt-6 space-y-2">
              {[...schoolsByCode("B"), ...schoolsByCode("C")].slice(0, 6).map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => navigate(`#/subject/${s.slug}`)}
                  className="group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150 hover:bg-surface"
                >
                  <span className="font-mono text-[11px] text-ink-3">{s.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink group-hover:text-primary">
                    {s.title}
                  </span>
                  <span className="tabular shrink-0 text-xs text-ink-3">{formatHours(curriculum.hours(s.slug))}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("#/math")}
                className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
              >
                <Sigma className="h-4 w-4" />
                The Mathematics course
              </button>
              <button
                type="button"
                onClick={() => navigate("#/stats")}
                className="flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink shadow-e1 transition-colors duration-150 hover:bg-surface-subtle"
              >
                <BarChart3 className="h-4 w-4 text-ink-3" />
                The Statistics course
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ 8 · PROGRAMMING AND DATA SCIENCE (A + E) */}
      <section className="dv-container dv-section">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Schools A + E</p>
            <h2 className="t-section mt-2 text-ink">Programming and data science</h2>
            <p className="t-lede mt-4">
              Start with the tools every data workflow is built on — Python, SQL, Git, notebooks —
              then the scientific stack that makes Python a data power tool. From zero to
              professional, one verified program at a time.
            </p>
            <div className="mt-6 space-y-2">
              {[...schoolsByCode("A"), ...schoolsByCode("E")].slice(0, 6).map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => navigate(`#/subject/${s.slug}`)}
                  className="group flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors duration-150 hover:bg-surface-subtle"
                >
                  <span className="font-mono text-[11px] text-ink-3">{s.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink group-hover:text-primary">
                    {s.title}
                  </span>
                  <span className="tabular shrink-0 text-xs text-ink-3">{formatHours(curriculum.hours(s.slug))}</span>
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("#/course")}
                className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
              >
                <BookOpen className="h-4 w-4" />
                Start with Python
              </button>
              <button
                type="button"
                onClick={() => navigate("#/numpy")}
                className="flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink shadow-e1 transition-colors duration-150 hover:bg-surface-subtle"
              >
                <Grid3x3 className="h-4 w-4 text-ink-3" />
                The NumPy course
              </button>
            </div>
          </div>
          <div className="min-w-0 dv-band flex flex-col rounded-2xl p-6 sm:p-8">
            <CodeCardArt className="mx-auto w-full max-w-sm" />
            <div className="mt-5 border-t border-border-subtle pt-4">
              <p className="text-center font-mono text-[11px] tracking-wide text-ink-3">
                Schools A + E · {progAndDs.subjects} subjects · {progAndDs.lessons} lessons · {progAndDs.hours}
              </p>
              <p className="mt-1.5 text-center text-xs leading-relaxed text-ink-3">
                The first program of the Python course — executed and verified before it reached this page.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================== 9 · INTERACTIVE LEARNING LABORATORIES */}
      <section className="dv-band border-y border-border-subtle dv-section">
        <div className="dv-container">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="eyebrow">Practice, safely</p>
              <h2 className="t-section mt-2 text-ink">Interactive learning laboratories</h2>
              <p className="t-caption mt-1.5 max-w-xl">
                Real engines, compiled to WebAssembly and running locally — nothing you write here
                can touch a production system, and nothing is simulated.
              </p>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                hash: "#/playground",
                title: "Python Playground",
                desc: "A complete CPython build — write, run and experiment instantly.",
                engine: "CPython · WebAssembly",
                icon: Terminal,
                hue: "var(--dv-viz-1)",
              },
              {
                hash: "#/sql/lab",
                title: "SQL Laboratory",
                desc: "Free-form queries against six realistic PostgreSQL databases.",
                engine: "PostgreSQL 18 · PGlite",
                icon: Database,
                hue: "var(--dv-viz-7)",
              },
              {
                hash: "#/numpy/playground",
                title: "NumPy Playground",
                desc: "The array sandbox with every course example, editable.",
                engine: "NumPy · WebAssembly",
                icon: Grid3x3,
                hue: "var(--dv-viz-5)",
              },
              {
                hash: "#/math/diagnostic",
                title: "Mathematics Diagnostic",
                desc: "A placement diagnostic that finds your exact starting level.",
                engine: "Interactive · in-browser",
                icon: Sigma,
                hue: "var(--dv-viz-2)",
              },
            ].map((lab) => {
              const Icon = lab.icon;
              return (
                <button
                  key={lab.hash}
                  type="button"
                  onClick={() => navigate(lab.hash)}
                  className="group flex flex-col rounded-xl border border-border-subtle bg-surface p-5 text-left shadow-e1 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-e2"
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `color-mix(in srgb, ${lab.hue} 12%, transparent)` }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="t-item mt-4 text-ink group-hover:text-primary">{lab.title}</p>
                  <p className="t-caption mt-1.5 flex-1">{lab.desc}</p>
                  <p className="mt-3 font-mono text-[11px] text-ink-3">{lab.engine}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================== 10 · AI TUTOR */}
      <section className="dv-container dv-section">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="min-w-0 order-2 lg:order-1">
            <p className="eyebrow">Personal guidance</p>
            <h2 className="t-section mt-2 text-ink">The AI personal tutor</h2>
            <p className="t-lede mt-4">
              Ada is your patient, lesson-grounded tutor. Her teaching contract is Socratic: she
              guides with questions, breaks problems into smaller steps, and never hands over a
              quiz answer or an exercise solution.
            </p>
            <ul className="mt-5 space-y-2.5">
              {[
                "Answers stay on-syllabus — grounded in the lesson you are studying",
                "Replies end with exactly one concrete next step",
                "Conversations are saved to your academy account",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-text" />
                  {line}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => navigate("#/tutor")}
              className="mt-7 flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
            >
              <MessagesSquare className="h-4 w-4" />
              Meet Ada
            </button>
          </div>
          <div className="min-w-0 order-1 dv-band rounded-2xl p-6 sm:p-8 lg:order-2">
            <AdaArt className="mx-auto w-full max-w-sm" />
          </div>
        </div>
      </section>

      {/* ============================================ 11 · PROJECT LEARNING */}
      <section className="dv-band border-y border-border-subtle dv-section">
        <div className="dv-container grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">Learn by building</p>
            <h2 className="t-section mt-2 text-ink">Practical project learning</h2>
            <p className="t-lede mt-4">
              Knowledge becomes a skill the first time you build something that runs. Every part of
              every interactive course closes with a project — and the wider curriculum defines{" "}
              {registryProjectCount} more, from guided first builds to capstone work scored like a
              hiring panel.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4 border-y border-border-subtle py-5">
              {[
                { value: String(PROGRAMMES.reduce((n, p) => n + p.partProjects, 0)), label: "course part-projects" },
                { value: String(registryProjectCount), label: "registry projects" },
                { value: "3 tiers", label: "guided · independent · capstone" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="tabular font-display text-2xl font-medium text-ink">{s.value}</p>
                  <p className="t-caption mt-1">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("#/projects")}
                className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
              >
                <FlaskConical className="h-4 w-4" />
                Browse the projects
              </button>
              <button
                type="button"
                onClick={() => navigate("#/sql/cases")}
                className="flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium text-ink shadow-e1 transition-colors duration-150 hover:bg-surface-subtle"
              >
                Open the case studies
              </button>
            </div>
          </div>
          <div className="min-w-0 rounded-2xl bg-surface p-6 shadow-e1 sm:p-8">
            <ProjectArt className="mx-auto w-full max-w-sm" />
            <div className="mt-5 border-t border-border-subtle pt-4">
              <p className="text-center font-mono text-[11px] tracking-wide text-ink-3">
                scored like a hiring panel — rubric, deliverables, reviewer feedback
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================ 12 · CAREER DEVELOPMENT */}
      <section className="dv-container dv-section">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="min-w-0">
            <p className="eyebrow">School I · the finish</p>
            <h2 className="t-section mt-2 text-ink">Career development</h2>
            <p className="t-lede mt-4">
              The academy ends with a portfolio, not a certificate of attendance. The Career
              Development school turns finished coursework into GitHub presence, a resume that
              survives the sixty-second scan, interview readiness and a graduation capstone.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Portfolio", "Presence", "Resume", "Interviews", "Capstone"].map((step, i) => (
                <span
                  key={step}
                  className="tabular rounded-full border border-border-subtle bg-surface-subtle px-3 py-1 text-xs font-medium text-ink-2"
                >
                  {i + 1} · {step}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate("#/career")}
              className="mt-7 flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground shadow-e1 transition-colors duration-150 hover:bg-primary-hover"
            >
              <Compass className="h-4 w-4" />
              Open the Career Centre
            </button>
          </div>
          <div className="min-w-0 dv-band flex flex-col rounded-2xl p-6 sm:p-8">
            <CompassArt className="mx-auto w-full max-w-xs" />
            <div className="mt-5 border-t border-border-subtle pt-4">
              <p className="text-center font-mono text-[11px] tracking-wide text-ink-3">
                School I · {careerSchool.subjects} subjects · {careerSchool.lessons} lessons · {careerSchool.hours}
              </p>
              <p className="mt-1.5 text-center text-xs leading-relaxed text-ink-3">
                The graduation arc — from first repository to signed offer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================== 13 · FINAL CTA */}
      <section className="dv-container pb-16">
        <div className="dv-panel-indigo relative overflow-hidden rounded-2xl px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(32rem 20rem at 50% 40%, black, transparent 75%)",
              WebkitMaskImage: "radial-gradient(32rem 20rem at 50% 40%, black, transparent 75%)",
            }}
            aria-hidden="true"
          />
          <p className="relative eyebrow text-white/60">The first step</p>
          <h2 className="t-display relative mx-auto mt-3 max-w-xl">
            {actions.resume ? "Your next lesson is waiting." : "Begin with the first lesson."}
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/70">
            {actions.resume
              ? "Pick up exactly where you left off — the path remembers your place and your prerequisites."
              : "Ten schools, five interactive programmes and a staged path from your first line of code to shipped data-science work."}
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(primaryCta.hash)}
              className="flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-indigo-950 shadow-e2 transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/90"
            >
              {actions.resume ? <Play className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
              {primaryCta.label}
            </button>
            <button
              type="button"
              onClick={() => navigate("#/explore")}
              className="flex h-11 items-center gap-2 rounded-lg border border-white/25 px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/10"
            >
              <Compass className="h-4 w-4" />
              Explore courses
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
