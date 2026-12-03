"use client";

/**
 * DataVerse Academy — the complete learning platform shell.
 *
 * A single-page experience (the only user-visible route), hash-routed:
 *   #/                     academy home — the institutional front door
 *   #/dashboard            the personalized student dashboard (auth-gated)
 *   #/assessments          the Assessment Center
 *   #/assessment/<id>      a quiz runner (MCQ/numerical/short, timed, finals)
 *   #/challenge/<id>       a server-graded coding challenge
 *   #/study/<lessonId>     the lesson reader with real progress posting
 *   #/explore              the full catalogue (programmes, schools, subjects)
 *   #/projects             the practical-project hub
 *   #/career               the Career Centre
 *   #/tutor                Ada, the AI personal tutor (auth-gated)
 *   #/school/<slug>        one school's subject catalog
 *   #/subject/<slug>       a subject's full curriculum + prerequisite state
 *   #/roadmap              staged roadmaps with pace control
 *   #/labs                 the Learning Laboratories hub
 *   #/insights             the Analytics Studio (BI dashboards + gallery)
 *   #/lab/<discipline>     one of the seven lab workspaces
 *   #/placement            placement hub (test out of what you know)
 *   #/placement/<slug>     a subject's placement test
 *   #/course               The Complete Python Programming Course
 *   #/part/<A..J>          one course part (lessons/exercises/assessment/project)
 *   #/lesson/<a-01>        the Python course lesson reader
 *   #/playground           the in-browser Python playground
 *   #/classical            Classical Artificial Intelligence (School J's course)
 *   #/classical/part/<A-F> one part of the Classical AI course
 *   #/classical/lesson/<a-01>  the Classical AI digital-textbook reader
 *   #/sql…                 the SQL course, lab, case studies
 *   #/math…                the Mathematics course + diagnostic
 *   #/stats…               the Statistics course + diagnostic (School C)
 *   #/numpy…               the NumPy course + playground
 *   #/libviz               the Library Studio — NumPy / pandas / plotting / sklearn
 *   #/libviz/<lib>/<id>    one interactive library demonstration
 *   #/git…                 the Git & GitHub course + final exam
 *
 * All curriculum structure is typed registry data — adding subjects or
 * lessons means adding data, never application code. Guest course progress
 * persists to localStorage per browser; account progress (dashboard,
 * assessments, tutor) lives on the server. Global chrome (header/footer/brand)
 * lives in src/components/academy/shell.tsx.
 */
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import type { Route } from "@/components/routes/route-types";
import { AcademyHome } from "@/components/academy/home";
import { ExploreView } from "@/components/academy/explore";
import { ProjectsView } from "@/components/academy/projects";
import { CareerView } from "@/components/academy/career";
import { TutorView } from "@/components/academy/tutor";
import { SchoolView } from "@/components/academy/school";
import { ClassicalAIView } from "@/components/academy/classical-ai";
import { SubjectView } from "@/components/academy/subject";
import { RoadmapView } from "@/components/academy/roadmap";
import { PlacementHub, PlacementTest } from "@/components/academy/placement";
import { SiteHeader, SiteFooter, type ShellRoute } from "@/components/academy/shell";
import { OAuthBanner } from "@/components/academy/oauth-banner";
import { PlatformGuide, TermsOfUse, PrivacyNotice } from "@/components/academy/institution";

/* Course families are code-split: each lazy router pulls its own course
   content and view components into a separate chunk that compiles (in dev)
   and loads (in the browser) only when the learner opens that course. The
   single-page alternative — every course in one module graph — outgrew the
   sandbox's memory budget long ago. */
/* Single-view tool surfaces (dashboard, assessments, labs) are lazy too:
   their graphs pull CodeMirror, KaTeX and the charting stack, which the
   landing compile does not need. */
const StudentDashboard = lazy(() => import("@/components/dashboard/StudentDashboard").then((m) => ({ default: m.StudentDashboard })));
const AssessmentCenter = lazy(() => import("@/components/assessments/AssessmentCenter").then((m) => ({ default: m.AssessmentCenter })));
const AssessmentRunner = lazy(() => import("@/components/assessments/AssessmentRunner").then((m) => ({ default: m.AssessmentRunner })));
const CodingChallenge = lazy(() => import("@/components/assessments/CodingChallenge").then((m) => ({ default: m.CodingChallenge })));
const LessonStudy = lazy(() => import("@/components/study/LessonStudy").then((m) => ({ default: m.LessonStudy })));
const LabsHub = lazy(() => import("@/components/labs/LabsHub").then((m) => ({ default: m.LabsHub })));
const LabWorkspace = lazy(() => import("@/components/labs/LabWorkspace").then((m) => ({ default: m.LabWorkspace })));

const PythonRouter = lazy(() => import("@/components/routes/python"));
const SqlRouter = lazy(() => import("@/components/routes/sql"));
const MathRouter = lazy(() => import("@/components/routes/math"));
const StatsRouter = lazy(() => import("@/components/routes/stats"));
const NumpyRouter = lazy(() => import("@/components/routes/numpy"));
const MplRouter = lazy(() => import("@/components/routes/matplotlib"));
const GitRouter = lazy(() => import("@/components/routes/git"));
const DataRouter = lazy(() => import("@/components/routes/data"));
const ClassicalRouter = lazy(() => import("@/components/routes/classical"));
const VizRouter = lazy(() => import("@/components/routes/viz"));
const FinalRouter = lazy(() => import("@/components/routes/final"));
const LibvizRouter = lazy(() => import("@/components/routes/libviz"));
const MlLabRouter = lazy(() => import("@/components/routes/mlviz"));
const DapRouter = lazy(() => import("@/components/routes/dap"));

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "");
  const [pathPart, queryPart] = clean.split("?");
  const params = new URLSearchParams(queryPart ?? "");
  const [head, arg] = pathPart.split("/");
  if (head === "numpy") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "numpy-home" };
      case "playground":
        return { view: "numpy-playground" };
      case "part":
        return subArg ? { view: "numpy-part", letter: subArg.toUpperCase() } : { view: "numpy-home" };
      case "lesson":
        return subArg ? { view: "numpy-lesson", slug: subArg.toLowerCase() } : { view: "numpy-home" };
      default:
        return { view: "numpy-home" };
    }
  }
  if (head === "matplotlib") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "mpl-home" };
      case "lab":
      case "playground":
        return { view: "mpl-lab" };
      case "part":
        return subArg ? { view: "mpl-part", letter: subArg.toUpperCase() } : { view: "mpl-home" };
      case "lesson":
        return subArg ? { view: "mpl-lesson", slug: subArg.toLowerCase() } : { view: "mpl-home" };
      case "exam":
        return { view: "mpl-exam" };
      default:
        return { view: "mpl-home" };
    }
  }
  if (head === "libviz") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    if (!sub) return { view: "libviz" };
    // #/libviz/<lib> or #/libviz/<lib>/<demo>
    const known = ["numpy", "pandas", "plotting", "sklearn"];
    const lib = known.includes(sub) ? sub : undefined;
    return { view: "libviz", lib, demo: lib ? subArg : undefined };
  }
  if (head === "mllab") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    if (!sub) return { view: "mllab" };
    // #/mllab/<bench> or #/mllab/<bench>/<demo>
    const known = ["supervised", "unsupervised", "evaluation", "deep"];
    const bench = known.includes(sub) ? sub : undefined;
    return { view: "mllab", bench, demo: bench ? subArg : undefined };
  }
  if (head === "git") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "git-home" };
      case "part":
        return subArg ? { view: "git-part", letter: subArg.toUpperCase() } : { view: "git-home" };
      case "lesson":
        return subArg ? { view: "git-lesson", slug: subArg.toLowerCase() } : { view: "git-home" };
      case "exam":
        return { view: "git-exam" };
      default:
        return { view: "git-home" };
    }
  }
  if (head === "data") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "data-home" };
      case "part":
        return subArg ? { view: "data-part", letter: subArg.toUpperCase() } : { view: "data-home" };
      case "lesson":
        return subArg ? { view: "data-lesson", slug: subArg.toLowerCase() } : { view: "data-home" };
      case "exam":
        return { view: "data-home" };
      default:
        return { view: "data-home" };
    }
  }
  if (head === "jupyter") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "jupyter-home" };
      case "part":
        return subArg ? { view: "jupyter-part", letter: subArg.toUpperCase() } : { view: "jupyter-home" };
      case "lesson":
        return subArg ? { view: "jupyter-lesson", slug: subArg.toLowerCase() } : { view: "jupyter-home" };
      case "exam":
        return { view: "jupyter-exam" };
      default:
        return { view: "jupyter-home" };
    }
  }
  if (head === "progfund") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "progfund-home" };
      case "part":
        return subArg ? { view: "progfund-part", letter: subArg.toUpperCase() } : { view: "progfund-home" };
      case "lesson":
        return subArg ? { view: "progfund-lesson", slug: subArg.toLowerCase() } : { view: "progfund-home" };
      case "exam":
        return { view: "progfund-exam" };
      default:
        return { view: "progfund-home" };
    }
  }
  if (head === "math") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "math-home" };
      case "diagnostic":
        return { view: "math-diagnostic" };
      case "part":
        return subArg ? { view: "math-part", letter: subArg.toUpperCase() } : { view: "math-home" };
      case "lesson":
        return subArg ? { view: "math-lesson", slug: subArg.toLowerCase() } : { view: "math-home" };
      default:
        return { view: "math-home" };
    }
  }
  if (head === "stats") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "stats-home" };
      case "diagnostic":
        return { view: "stats-diagnostic" };
      case "part":
        return subArg ? { view: "stats-part", letter: subArg.toUpperCase() } : { view: "stats-home" };
      case "lesson":
        return subArg ? { view: "stats-lesson", slug: subArg.toLowerCase() } : { view: "stats-home" };
      default:
        return { view: "stats-home" };
    }
  }
  if (head === "sql") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "sql-home" };
      case "part":
        return subArg ? { view: "sql-part", letter: subArg.toUpperCase() } : { view: "sql-home" };
      case "lesson":
        return subArg ? { view: "sql-lesson", slug: subArg.toLowerCase() } : { view: "sql-home" };
      case "lab":
        return { view: "sql-lab", db: params.get("db") ?? undefined };
      case "cases":
        return { view: "sql-cases" };
      case "exam":
        return { view: "sql-exam" };
      case "case":
        return subArg ? { view: "sql-case", id: subArg.toLowerCase() } : { view: "sql-cases" };
      default:
        return { view: "sql-home" };
    }
  }
  if (head === "classical") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "classical-home" };
      case "lab":
        return { view: "classical-lab", lab: subArg };
      case "part":
        return subArg ? { view: "classical-part", letter: subArg.toUpperCase() } : { view: "classical-home" };
      case "lesson":
        return subArg ? { view: "classical-lesson", slug: subArg.toLowerCase() } : { view: "classical-home" };
      default:
        return { view: "classical-home" };
    }
  }
  if (head === "viz") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    switch (sub) {
      case undefined:
      case "":
        return { view: "viz-home" };
      case "playground":
        return { view: "viz-playground" };
      case "part":
        return subArg ? { view: "viz-part", letter: subArg.toUpperCase() } : { view: "viz-home" };
      case "lesson":
        return subArg ? { view: "viz-lesson", slug: subArg.toLowerCase() } : { view: "viz-home" };
      default:
        return { view: "viz-home" };
    }
  }
  if (head === "dap") {
    const [sub, subArg] = pathPart.split("/").slice(1) as string[];
    if (sub === "project" && subArg) return { view: "dap-project", id: subArg.toLowerCase() };
    return { view: "dap-home" };
  }
  switch (head) {
    case "":
      return { view: "academy" };
    case "dashboard":
      return { view: "dashboard" };
    case "assessments":
      return { view: "assessments" };
    case "assessment":
      return arg ? { view: "assessment", id: decodeURIComponent(arg) } : { view: "assessments" };
    case "challenge":
      return arg ? { view: "challenge", id: decodeURIComponent(arg) } : { view: "assessments" };
    case "study":
      return arg ? { view: "study", lessonId: decodeURIComponent(arg) } : { view: "dashboard" };
    case "lab": {
      const [sub] = pathPart.split("/").slice(1) as string[];
      if (!sub) return { view: "labs" };
      const ex = params.get("ex");
      return {
        view: "lab",
        discipline: sub,
        exercise: ex !== null && /^\d+$/.test(ex) ? Number(ex) : undefined,
      };
    }
    case "explore":
      return { view: "explore" };
    case "projects":
      return { view: "projects" };
    case "career":
      return { view: "career" };
    case "tutor":
      return { view: "tutor" };
    case "course":
      return arg === "exam" ? { view: "course-exam" } : { view: "course" };
    case "school":
      return arg ? { view: "school", slug: decodeURIComponent(arg) } : { view: "academy" };
    case "subject":
      return arg ? { view: "subject", slug: decodeURIComponent(arg) } : { view: "academy" };
    case "roadmap":
      return { view: "roadmap", roadmap: params.get("roadmap") ?? undefined };
    case "labs":
      return { view: "labs" };
    case "graphlab":
    case "graph-lab":
    case "graphkit":
      return { view: "graphlab" };
    case "insights":
    case "analytics":
    case "analytics-studio":
    case "bi":
      return { view: "insights" };
    case "mathlab":
    case "math-lab":
    case "mathstudio":
    case "math-studio":
      return { view: "mathlab" };
    case "visuals":
    case "visual":
    case "demos":
      return arg ? { view: "visual", id: arg } : { view: "visuals" };
    case "placement":
      return arg
        ? { view: "placement-test", slug: decodeURIComponent(arg) }
        : { view: "placement-hub", goal: params.get("goal") ?? undefined };
    case "part":
      return arg ? { view: "part", letter: decodeURIComponent(arg).toUpperCase() } : { view: "course" };
    case "lesson":
      return arg ? { view: "lesson", slug: decodeURIComponent(arg).toLowerCase() } : { view: "course" };
    case "playground":
      return { view: "playground" };
    case "docs":
    case "guide":
      return { view: "docs" };
    case "terms":
      return { view: "terms" };
    case "privacy":
      return { view: "privacy" };
    default:
      return { view: "academy" };
  }
}

// The fragment the document was first loaded with, captured at module-eval
// time — earlier than any hydration or history correction. SSR-safe: null on
// the server. Used by useHashRoute to survive Next.js' one-time
// history.replaceState, which can strip the fragment before effects run.
const initialHash: string | null = typeof window === "undefined" ? null : window.location.hash;

function useHashRoute() {
  // SSR renders the home view; after mount we read the real hash. This keeps
  // server/client markup identical (no hydration mismatch) while still
  // supporting direct links like #/subject/pandas.
  const [route, setRoute] = useState<Route>({ view: "academy" });

  useEffect(() => {
    // Next.js' one-time history correction can strip the fragment *before*
    // this effect runs; the hash captured at module-eval time (earlier than
    // any hydration correction) is the ground truth, so restore it first.
    if (!window.location.hash && initialHash) {
      window.location.hash = initialHash; // fires hashchange → routed below
    }
    const sync = () => setRoute(parseHash(window.location.hash));
    sync();

    // The Next.js App Router runs a one-time history.replaceState after
    // hydration to reconcile the URL with its router state. That correction
    // strips a fragment that changed between first paint and hydration
    // (a hash pasted mid-load, extension or assistive-tech navigation).
    // In-app navigation only ever moves between "#/…" fragments, so a
    // hashchange that empties the fragment is always this bootstrap
    // correction — remember the intended fragment and re-assert it.
    let intended = window.location.hash || initialHash || "";
    const onHashChange = () => {
      if (!window.location.hash && intended) {
        window.location.hash = intended; // fires hashchange again → syncs
        return;
      }
      intended = window.location.hash;
      sync();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = useCallback((hash: string) => {
    window.location.hash = hash;
  }, []);

  return { route, navigate };
}

/* The textbook readers (lesson pages, the viz course, the classical labs)
   compose their own full-bleed, three-pane layouts. */
const READER_VIEWS = new Set<Route["view"]>([
  "classical-lesson", "classical-lab",
  "viz-home", "viz-part", "viz-playground", "viz-lesson",
  "lesson", "sql-lesson", "math-lesson", "stats-lesson", "numpy-lesson",
  "git-lesson", "data-lesson", "jupyter-lesson", "progfund-lesson", "mpl-lesson",
]);

/* Wide-tool views get the wider content column. */
const WIDE_VIEWS = new Set<Route["view"]>([
  "dashboard", "lab", "assessments", "assessment", "challenge", "study",
  "visuals", "visual", "graphlab", "insights", "mathlab", "libviz", "mllab",
]);

/** While a course chunk compiles/loads, keep the layout stable. */
function RouteChunkFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
      <p className="animate-pulse text-sm text-muted-foreground">Loading the course…</p>
    </div>
  );
}

/** Dispatch the route to its (code-split) course family, or null for static views. */
function LazyRoute({ route, navigate }: { route: Route; navigate: (hash: string) => void }) {
  switch (route.view) {
    case "course":
    case "course-exam":
    case "part":
    case "playground":
    case "lesson":
      return <PythonRouter route={route} navigate={navigate} />;
    case "sql-home":
    case "sql-part":
    case "sql-lesson":
    case "sql-exam":
    case "sql-lab":
    case "sql-cases":
    case "sql-case":
      return <SqlRouter route={route} navigate={navigate} />;
    case "math-home":
    case "math-part":
    case "math-lesson":
    case "math-diagnostic":
      return <MathRouter route={route} navigate={navigate} />;
    case "stats-home":
    case "stats-part":
    case "stats-lesson":
    case "stats-diagnostic":
      return <StatsRouter route={route} navigate={navigate} />;
    case "numpy-home":
    case "numpy-part":
    case "numpy-lesson":
    case "numpy-playground":
      return <NumpyRouter route={route} navigate={navigate} />;
    case "mpl-home":
    case "mpl-part":
    case "mpl-lesson":
    case "mpl-exam":
    case "mpl-lab":
      return <MplRouter route={route} navigate={navigate} />;
    case "git-home":
    case "git-part":
    case "git-lesson":
    case "git-exam":
      return <GitRouter route={route} navigate={navigate} />;
    case "data-home":
    case "data-part":
    case "data-lesson":
      return <DataRouter route={route} navigate={navigate} />;
    case "classical-home":
    case "classical-part":
    case "classical-lesson":
    case "classical-lab":
      return <ClassicalRouter route={route} navigate={navigate} />;
    case "viz-home":
    case "viz-part":
    case "viz-lesson":
    case "viz-playground":
    case "graphlab":
    case "insights":
    case "mathlab":
    case "visuals":
    case "visual":
      return <VizRouter route={route} navigate={navigate} />;
    case "jupyter-home":
    case "jupyter-part":
    case "jupyter-lesson":
    case "jupyter-exam":
    case "progfund-home":
    case "progfund-part":
    case "progfund-lesson":
    case "progfund-exam":
      return <FinalRouter route={route} navigate={navigate} />;
    case "libviz":
      return <LibvizRouter route={route} navigate={navigate} />;
    case "mllab":
      return <MlLabRouter route={route} navigate={navigate} />;
    case "dap-home":
    case "dap-project":
      return <DapRouter route={route} navigate={navigate} />;
    default:
      return null;
  }
}

export default function Page() {
  const { route, navigate } = useHashRoute();

  // A content-derived route key: identical when the view and its argument are
  // unchanged, different the moment either changes. It remounts the view
  // wrapper below so the page-enter transition plays exactly once per real
  // navigation (and deep links like #/lab/python?ex=3 mount the right state).
  const viewKey = useMemo(() => JSON.stringify(route), [route]);

  // A fresh route is a fresh page — reset scroll. The instant override
  // matters: the canvas scrolls smoothly by default, and the page-enter
  // animation must never compete with a smooth scroll ride.
  useEffect(() => {
    const root = document.documentElement;
    const saved = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = saved;
  }, [viewKey]);
  // Map the parsed route to the shell's coarse navigation state.
  const shellRoute: ShellRoute =
    route.view.startsWith("sql")
      ? route.view === "sql-lab" ? "sql-lab" : "sql"
      : route.view.startsWith("math") ? "math"
      : route.view.startsWith("stats") ? "stats"
      : route.view.startsWith("numpy") ? "numpy"
      : route.view.startsWith("mpl") ? (route.view === "mpl-lab" ? "playground" : route.view === "mpl-part" ? "part" : route.view === "mpl-lesson" ? "lesson" : "course")
      : route.view === "libviz" || route.view === "mllab" ? "labs"
      : route.view.startsWith("git") ? "git"
      : route.view.startsWith("jupyter") ? "jupyter"
      : route.view.startsWith("progfund") ? "progfund"
      : route.view.startsWith("classical")
        ? route.view === "classical-home" ? "course" : route.view === "classical-part" ? "part" : route.view === "classical-lab" ? "playground" : "lesson"
      : route.view.startsWith("viz")
        ? route.view === "viz-home" ? "course" : route.view === "viz-part" ? "part" : route.view === "viz-playground" ? "playground" : "lesson"
      : route.view.startsWith("dap")
        ? "projects"
      : route.view === "academy" || route.view === "school" || route.view === "subject"
        || route.view === "placement-hub" || route.view === "placement-test" ? "academy"
      : route.view === "dashboard" ? "dashboard"
      : route.view === "assessments" || route.view === "assessment" || route.view === "challenge" ? "assessments"
      : route.view === "study" ? "lesson"
      : route.view === "lab" ? "playground"
      : route.view === "visuals" || route.view === "visual" ? "visuals"
      : route.view === "explore" ? "explore"
      : route.view === "projects" ? "projects"
      : route.view === "career" ? "career"
      : route.view === "tutor" ? "tutor"
      : route.view === "roadmap" ? "roadmap"
      : route.view === "labs" ? "labs"
      : route.view === "graphlab" ? "graphlab"
      : route.view === "insights" ? "insights"
      : route.view === "mathlab" ? "graphlab"
      : route.view === "playground" ? "playground"
      : route.view === "docs" || route.view === "terms" || route.view === "privacy" ? "platform"
      : route.view === "course" || route.view === "part" || route.view === "lesson" ? "course"
      : "academy";

  return (
    /* overflow-x-clip — a one-line document guard: no descendant (decorative
       bleeds, wide tables, overscrolled code) may ever create horizontal
       page scroll. Per CSS Overflow 3, `clip` on one axis leaves the other
       axis `visible`, so vertical scrolling is untouched and no scroll
       container is created (position: sticky keeps working). */
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      {/* Skip to content — the first tab stop (WCAG 2.4.1). A button, not
          an anchor: the app is hash-routed, so an #main link would be
          parsed as a route. */}
      <button
        type="button"
        className="dv-skip-link"
        onClick={() => {
          const main = document.querySelector("main");
          if (main instanceof HTMLElement) {
            main.setAttribute("tabindex", "-1");
            main.focus({ preventScroll: false });
          }
        }}
      >
        Skip to content
      </button>
      <SiteHeader route={shellRoute} navigate={navigate} />

      {/* The academy home and the textbook readers compose their own
          full-bleed layouts; every other view lives inside the standard
          content column. */}
      {route.view === "academy" ? (
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            <AcademyHome navigate={navigate} />
          </div>
        </main>
      ) : route.view === "school" && route.slug === "classical-ai" ? (
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            <ClassicalAIView navigate={navigate} />
          </div>
        </main>
      ) : READER_VIEWS.has(route.view) ? (
        /* The textbook readers compose their own full-bleed, three-pane layouts. */
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            <Suspense fallback={<RouteChunkFallback />}>
              <LazyRoute route={route} navigate={navigate} />
            </Suspense>
          </div>
        </main>
      ) : (
        <main
          className={
            WIDE_VIEWS.has(route.view)
              ? "mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10"
              : "mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10"
          }
        >
          <div key={viewKey} className="dv-page">
          {route.view === "dashboard" && <StudentDashboard navigate={navigate} />}

          {route.view === "assessments" && <AssessmentCenter navigate={navigate} />}

          {route.view === "assessment" && <AssessmentRunner quizId={route.id} navigate={navigate} />}

          {route.view === "challenge" && <CodingChallenge exerciseId={route.id} navigate={navigate} />}

          {route.view === "study" && <LessonStudy lessonId={route.lessonId} navigate={navigate} />}

          {route.view === "lab" && <LabWorkspace disciplineId={route.discipline} initialExercise={route.exercise} navigate={navigate} />}

          {route.view === "docs" && <PlatformGuide navigate={navigate} />}

          {route.view === "terms" && <TermsOfUse navigate={navigate} />}

          {route.view === "privacy" && <PrivacyNotice navigate={navigate} />}

          {route.view === "explore" && <ExploreView navigate={navigate} />}

          {route.view === "projects" && <ProjectsView navigate={navigate} />}

          {route.view === "career" && <CareerView navigate={navigate} />}

          {route.view === "tutor" && <TutorView />}

          {route.view === "school" && <SchoolView slug={route.slug} navigate={navigate} />}

          {route.view === "subject" && <SubjectView slug={route.slug} navigate={navigate} />}

          {route.view === "roadmap" && <RoadmapView navigate={navigate} initialRoadmap={route.roadmap} />}

          {route.view === "labs" && <LabsHub navigate={navigate} />}

          {route.view === "placement-hub" && <PlacementHub navigate={navigate} initialGoal={route.goal} />}

          {route.view === "placement-test" && <PlacementTest slug={route.slug} navigate={navigate} />}

          <Suspense fallback={<RouteChunkFallback />}>
            <LazyRoute route={route} navigate={navigate} />
          </Suspense>
          </div>
        </main>
      )}

      <OAuthBanner />
      <SiteFooter navigate={navigate} />
    </div>
  );
}
