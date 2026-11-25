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
import { useCallback, useEffect, useMemo, useState } from "react";
import { PYTHON_COURSE } from "@/content/python";
import { PYTHON_FINAL_EXAM } from "@/content/python/exam";
import { SQL_COURSE } from "@/content/sql";
import { SQL_CASE_STUDIES } from "@/content/sql/case-studies";
import { SQL_FINAL_EXAM } from "@/content/sql/exam";
import { MATH_COURSE } from "@/content/math";
import { STATS_COURSE } from "@/content/stats";
import { NUMPY_COURSE } from "@/content/numpy";
import { GIT_COURSE } from "@/content/git";
import { DATA_COURSE } from "@/content/data-analysis";
import { JUPYTER_COURSE } from "@/content/jupyter";
import { PROGFUND_COURSE } from "@/content/progfund";
import { CLASSICAL_AI_COURSE } from "@/content/classical-ai";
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
import { PlatformGuide, TermsOfUse, PrivacyNotice } from "@/components/academy/institution";
import { LabsHub } from "@/components/labs/LabsHub";
import { LabWorkspace } from "@/components/labs/LabWorkspace";
import { StudentDashboard } from "@/components/dashboard/StudentDashboard";
import { AssessmentCenter } from "@/components/assessments/AssessmentCenter";
import { AssessmentRunner } from "@/components/assessments/AssessmentRunner";
import { CodingChallenge } from "@/components/assessments/CodingChallenge";
import { LessonStudy } from "@/components/study/LessonStudy";
import { HomeView } from "@/components/course/home";
import { PartView } from "@/components/course/part";
import { LessonView } from "@/components/course/lesson";
import { PlaygroundView } from "@/components/course/playground-page";
import { SqlHomeView } from "@/components/sqlcourse/home";
import { SqlPartView } from "@/components/sqlcourse/part";
import { SqlLessonView } from "@/components/sqlcourse/lesson";
import { SqlCaseStudiesHub, SqlCaseView } from "@/components/sqlcourse/case";
import { SqlLab } from "@/components/sql-lab/SqlLab";
import { MathHomeView } from "@/components/math/home";
import { MathPartView } from "@/components/math/part";
import { MathLessonView } from "@/components/math/lesson";
import { DiagnosticView } from "@/components/math/diagnostic";
import { StatHomeView } from "@/components/stats/home";
import { StatPartView } from "@/components/stats/part";
import { StatLessonView } from "@/components/stats/lesson";
import { StatDiagnosticView } from "@/components/stats/diagnostic";
import { NumpyHomeView } from "@/components/numpy/home";
import { NumpyPartView } from "@/components/numpy/part";
import { NumpyLessonView } from "@/components/numpy/lesson";
import { NumpyPlaygroundView } from "@/components/numpy/playground-page";
import { LibraryStudio } from "@/components/libviz/studio";
import { MLLaboratory } from "@/components/mlviz/studio";
import { PythonExamView } from "@/components/course/exam";
import { SqlExamView } from "@/components/sqlcourse/exam";
import { GitHomeView } from "@/components/git/home";
import { GitPartView } from "@/components/git/part";
import { GitLessonView } from "@/components/git/lesson";
import { DataHomeView } from "@/components/dataanalysis/home";
import { DataPartView } from "@/components/dataanalysis/part";
import { DataLessonView } from "@/components/dataanalysis/lesson";
import { GitExamView } from "@/components/git/exam";
import { FinalHomeView } from "@/components/finalcourse/home";
import { FinalPartView } from "@/components/finalcourse/part";
import { FinalLessonView } from "@/components/finalcourse/lesson";
import { FinalExamView } from "@/components/finalcourse/exam";
import { JUPYTER_DESIGN } from "@/components/jupyter/design";
import { PROGFUND_DESIGN } from "@/components/progfund/design";
import { ClassicalCourseHome } from "@/components/classicalai/home";
import { ClassicalPartView } from "@/components/classicalai/part";
import { ClassicalLessonView } from "@/components/classicalai/lesson";
import { ClassicalAILab } from "@/components/classicalai/lab/host";
import { DATA_VIZ_COURSE } from "@/content/dataviz";
import { DataVizHome } from "@/components/dataviz/home";
import { DataVizPartView } from "@/components/dataviz/part";
import { DataVizLessonView } from "@/components/dataviz/lesson";
import { VizPlayground } from "@/components/dataviz/Playground";
import { VisualLibrary, VisualFocus } from "@/components/viz/library";
import { GraphLab } from "@/components/graphkit/gallery";
import { AnalyticsStudio } from "@/components/bik/studio";
import { MathStudio } from "@/components/mathkit/studio";
import { DapHome } from "@/components/dap/home";
import { DapWorkspace } from "@/components/dap/workspace";

type Route =
  | { view: "academy" }
  | { view: "dashboard" }
  | { view: "assessments" }
  | { view: "assessment"; id: string }
  | { view: "challenge"; id: string }
  | { view: "study"; lessonId: string }
  | { view: "lab"; discipline: string; exercise?: number }
  | { view: "explore" }
  | { view: "projects" }
  | { view: "career" }
  | { view: "tutor" }
  | { view: "course" }
  | { view: "course-exam" }
  | { view: "school"; slug: string }
  | { view: "subject"; slug: string }
  | { view: "roadmap"; roadmap?: string }
  | { view: "labs" }
  | { view: "placement-hub"; goal?: string }
  | { view: "placement-test"; slug: string }
  | { view: "part"; letter: string }
  | { view: "lesson"; slug: string }
  | { view: "playground" }
  | { view: "classical-home" }
  | { view: "classical-part"; letter: string }
  | { view: "classical-lesson"; slug: string }
  | { view: "classical-lab"; lab?: string }
  | { view: "sql-home" }
  | { view: "sql-part"; letter: string }
  | { view: "sql-lesson"; slug: string }
  | { view: "sql-exam" }
  | { view: "sql-lab"; db?: string }
  | { view: "sql-cases" }
  | { view: "sql-case"; id: string }
  | { view: "math-home" }
  | { view: "math-part"; letter: string }
  | { view: "math-lesson"; slug: string }
  | { view: "math-diagnostic" }
  | { view: "stats-home" }
  | { view: "stats-part"; letter: string }
  | { view: "stats-lesson"; slug: string }
  | { view: "stats-diagnostic" }
  | { view: "numpy-home" }
  | { view: "numpy-part"; letter: string }
  | { view: "numpy-lesson"; slug: string }
  | { view: "numpy-playground" }
  | { view: "libviz"; lib?: string; demo?: string }
  | { view: "mllab"; bench?: string; demo?: string }
  | { view: "git-home" }
  | { view: "git-part"; letter: string }
  | { view: "git-lesson"; slug: string }
  | { view: "git-exam" }
  | { view: "data-home" }
  | { view: "data-part"; letter: string }
  | { view: "data-lesson"; slug: string }
  | { view: "jupyter-home" }
  | { view: "jupyter-part"; letter: string }
  | { view: "jupyter-lesson"; slug: string }
  | { view: "jupyter-exam" }
  | { view: "progfund-home" }
  | { view: "progfund-part"; letter: string }
  | { view: "progfund-lesson"; slug: string }
  | { view: "progfund-exam" }
  | { view: "viz-home" }
  | { view: "viz-part"; letter: string }
  | { view: "viz-lesson"; slug: string }
  | { view: "viz-playground" }
  | { view: "graphlab" }
  | { view: "insights" }
  | { view: "mathlab" }
  | { view: "visuals" }
  | { view: "visual"; id: string }
  | { view: "dap-home" }
  | { view: "dap-project"; id: string }
  | { view: "docs" }
  | { view: "terms" }
  | { view: "privacy" };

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
  const part = route.view === "part" ? PYTHON_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const sqlPart = route.view === "sql-part" ? SQL_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const sqlCase = route.view === "sql-case" ? SQL_CASE_STUDIES.find((c) => c.id === route.id) : undefined;
  const mathPart = route.view === "math-part" ? MATH_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const statsPart = route.view === "stats-part" ? STATS_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const numpyPart = route.view === "numpy-part" ? NUMPY_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const gitPart = route.view === "git-part" ? GIT_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
const dataPart = route.view === "data-part" ? DATA_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const jupyterPart = route.view === "jupyter-part" ? JUPYTER_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const progfundPart = route.view === "progfund-part" ? PROGFUND_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const classicalPart =
    route.view === "classical-part" ? CLASSICAL_AI_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const vizPart =
    route.view === "viz-part" ? DATA_VIZ_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  // Map the parsed route to the shell's coarse navigation state.
  const shellRoute: ShellRoute =
    route.view.startsWith("sql")
      ? route.view === "sql-lab" ? "sql-lab" : "sql"
      : route.view.startsWith("math") ? "math"
      : route.view.startsWith("stats") ? "stats"
      : route.view.startsWith("numpy") ? "numpy"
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

  const notFound = (title: string, back: string, hash: string, tone: string) => (
    <div className="rounded-xl border bg-card p-8 text-center">
      <p className="text-lg font-semibold text-foreground">{title}</p>
      <button onClick={() => navigate(hash)} className={`mt-3 text-sm font-medium hover:underline ${tone}`}>
        {back}
      </button>
    </div>
  );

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
      ) : route.view === "classical-lesson" ? (
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            <ClassicalLessonView course={CLASSICAL_AI_COURSE} slug={route.slug} navigate={navigate} />
          </div>
        </main>
      ) : route.view === "classical-lab" ? (
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            <ClassicalAILab labId={route.lab} navigate={navigate} />
          </div>
        </main>
      ) : route.view === "viz-lesson" ? (
        /* The five textbook readers compose their own full-bleed,
           three-pane layouts. */
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            <DataVizLessonView course={DATA_VIZ_COURSE} slug={route.slug} navigate={navigate} />
          </div>
        </main>
      ) : route.view.startsWith("viz") ? (
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
          {route.view === "viz-home" && <DataVizHome course={DATA_VIZ_COURSE} navigate={navigate} />}
          {route.view === "viz-playground" && <VizPlayground />}
          {route.view === "viz-part" &&
            (vizPart ? (
              <DataVizPartView course={DATA_VIZ_COURSE} part={vizPart} navigate={navigate} />
            ) : (
              <div className="mx-auto max-w-2xl px-4 py-20 text-center">
                <p className="text-sm text-ink-3">Part {route.letter} of the Data Visualization course is not published yet.</p>
                <button onClick={() => navigate("#/viz")} className="mt-3 text-sm font-semibold text-viz-10">
                  ← Back to the course
                </button>
              </div>
            ))}
          </div>
        </main>
      ) : route.view === "lesson" || route.view === "sql-lesson" || route.view === "math-lesson" || route.view === "stats-lesson" || route.view === "numpy-lesson" || route.view === "git-lesson" || route.view === "data-lesson" || route.view === "jupyter-lesson" || route.view === "progfund-lesson" ? (
        <main className="flex-1">
          <div key={viewKey} className="dv-page">
            {route.view === "lesson" && <LessonView course={PYTHON_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "sql-lesson" && <SqlLessonView course={SQL_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "math-lesson" && <MathLessonView course={MATH_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "stats-lesson" && <StatLessonView course={STATS_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "numpy-lesson" && <NumpyLessonView course={NUMPY_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "git-lesson" && <GitLessonView course={GIT_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "data-lesson" && <DataLessonView course={DATA_COURSE} slug={route.slug} navigate={navigate} />}
            {route.view === "jupyter-lesson" && (
              <FinalLessonView course={JUPYTER_COURSE} slug={route.slug} design={JUPYTER_DESIGN} navigate={navigate} />
            )}
            {route.view === "progfund-lesson" && (
              <FinalLessonView course={PROGFUND_COURSE} slug={route.slug} design={PROGFUND_DESIGN} navigate={navigate} />
            )}
          </div>
        </main>
      ) : (
        <main
          className={
            route.view === "dashboard" || route.view === "lab" || route.view === "assessments" || route.view === "assessment" || route.view === "challenge" || route.view === "study" || route.view === "visuals" || route.view === "visual" || route.view === "graphlab" || route.view === "insights" || route.view === "mathlab" || route.view === "libviz" || route.view === "mllab"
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

          {route.view === "dap-home" && <DapHome navigate={navigate} />}

          {route.view === "dap-project" && <DapWorkspace projectId={route.id} navigate={navigate} />}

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

          {route.view === "graphlab" && <GraphLab navigate={navigate} />}

          {route.view === "insights" && <AnalyticsStudio navigate={navigate} />}

          {route.view === "mathlab" && <MathStudio navigate={navigate} />}

          {route.view === "visuals" && <VisualLibrary navigate={navigate} />}

          {route.view === "visual" && <VisualFocus id={route.id} navigate={navigate} />}

          {route.view === "placement-hub" && <PlacementHub navigate={navigate} initialGoal={route.goal} />}

          {route.view === "placement-test" && <PlacementTest slug={route.slug} navigate={navigate} />}

          {route.view === "course" && <HomeView course={PYTHON_COURSE} exam={PYTHON_FINAL_EXAM} navigate={navigate} />}
          {route.view === "course-exam" && (
            <PythonExamView course={PYTHON_COURSE} exam={PYTHON_FINAL_EXAM} navigate={navigate} />
          )}

          {route.view === "part" &&
            (part ? (
              <PartView course={PYTHON_COURSE} part={part} navigate={navigate} />
            ) : (
              notFound(`Part ${route.letter} not found`, "Back to the course home", "#/course", "text-primary")
            ))}

          {route.view === "playground" && <PlaygroundView />}

          {route.view === "classical-home" && (
            <ClassicalCourseHome course={CLASSICAL_AI_COURSE} navigate={navigate} />
          )}

          {route.view === "classical-part" &&
            (classicalPart ? (
              <ClassicalPartView course={CLASSICAL_AI_COURSE} part={classicalPart} navigate={navigate} />
            ) : (
              notFound(
                `Part ${route.letter} not found`,
                "Back to the course home",
                "#/classical",
                "text-viz3"
              )
            ))}

          {route.view === "math-home" && <MathHomeView course={MATH_COURSE} navigate={navigate} />}

          {route.view === "math-diagnostic" && <DiagnosticView course={MATH_COURSE} navigate={navigate} />}

          {route.view === "stats-home" && <StatHomeView course={STATS_COURSE} navigate={navigate} />}

          {route.view === "stats-diagnostic" && <StatDiagnosticView course={STATS_COURSE} navigate={navigate} />}

          {route.view === "stats-part" &&
            (statsPart ? (
              <StatPartView course={STATS_COURSE} part={statsPart} navigate={navigate} />
            ) : (
              notFound(`Part ${route.letter} not found`, "Back to the statistics course home", "#/stats", "text-hue-stats")
            ))}

          {route.view === "math-part" &&
            (mathPart ? (
              <MathPartView course={MATH_COURSE} part={mathPart} navigate={navigate} />
            ) : (
              notFound(`Part ${route.letter} not found`, "Back to the math course home", "#/math", "text-hue-math")
            ))}

          {route.view === "numpy-home" && <NumpyHomeView course={NUMPY_COURSE} navigate={navigate} />}

          {route.view === "numpy-playground" && <NumpyPlaygroundView />}

          {route.view === "numpy-part" &&
            (numpyPart ? (
              <NumpyPartView course={NUMPY_COURSE} part={numpyPart} navigate={navigate} />
            ) : (
              notFound(`Part ${route.letter} not found`, "Back to the NumPy course home", "#/numpy", "text-hue-numpy")
            ))}

          {route.view === "libviz" && (
            <LibraryStudio lib={route.lib} demo={route.demo} navigate={navigate} />
          )}

          {route.view === "mllab" && (
            <MLLaboratory bench={route.bench} demo={route.demo} navigate={navigate} />
          )}

          {route.view === "git-home" && <GitHomeView course={GIT_COURSE} navigate={navigate} />}

          {route.view === "git-part" &&
            (gitPart ? (
              <GitPartView course={GIT_COURSE} part={gitPart} navigate={navigate} />
            ) : (
              notFound(`Module ${route.letter} not found`, "Back to the Git & GitHub course home", "#/git", "text-hue-git")
            ))}

          {route.view === "git-exam" && <GitExamView course={GIT_COURSE} navigate={navigate} />}
          {route.view === "data-home" && <DataHomeView course={DATA_COURSE} navigate={navigate} />}

          {route.view === "data-part" &&
            (dataPart ? (
              <DataPartView course={DATA_COURSE} part={dataPart} navigate={navigate} />
            ) : (
              notFound(`Module ${route.letter} not found`, "Back to the Data Analysis course home", "#/data", "text-hue-data")
            ))}

          {route.view === "jupyter-home" && <FinalHomeView course={JUPYTER_COURSE} design={JUPYTER_DESIGN} navigate={navigate} />}
          {route.view === "jupyter-part" &&
            (jupyterPart ? (
              <FinalPartView course={JUPYTER_COURSE} part={jupyterPart} design={JUPYTER_DESIGN} navigate={navigate} />
            ) : (
              notFound(`Module ${route.letter} not found`, "Back to the Jupyter Notebook course home", "#/jupyter", "text-hue-jupyter")
            ))}
          {route.view === "jupyter-exam" && <FinalExamView course={JUPYTER_COURSE} design={JUPYTER_DESIGN} navigate={navigate} />}
          {route.view === "progfund-home" && <FinalHomeView course={PROGFUND_COURSE} design={PROGFUND_DESIGN} navigate={navigate} />}
          {route.view === "progfund-part" &&
            (progfundPart ? (
              <FinalPartView course={PROGFUND_COURSE} part={progfundPart} design={PROGFUND_DESIGN} navigate={navigate} />
            ) : (
              notFound(`Module ${route.letter} not found`, "Back to the Programming Fundamentals course home", "#/progfund", "text-hue-progfund")
            ))}
          {route.view === "progfund-exam" && <FinalExamView course={PROGFUND_COURSE} design={PROGFUND_DESIGN} navigate={navigate} />}

          {route.view === "sql-home" && (
            <SqlHomeView course={SQL_COURSE} cases={SQL_CASE_STUDIES} exam={SQL_FINAL_EXAM} navigate={navigate} />
          )}
          {route.view === "sql-exam" && <SqlExamView course={SQL_COURSE} exam={SQL_FINAL_EXAM} navigate={navigate} />}

          {route.view === "sql-part" &&
            (sqlPart ? (
              <SqlPartView course={SQL_COURSE} part={sqlPart} navigate={navigate} />
            ) : (
              notFound(`Part ${route.letter} not found`, "Back to the SQL course home", "#/sql", "text-hue-sql")
            ))}

          {route.view === "sql-lab" && <SqlLab initialDataset={route.db as "ecommerce" | undefined} />}

          {route.view === "sql-cases" && <SqlCaseStudiesHub cases={SQL_CASE_STUDIES} navigate={navigate} />}

          {route.view === "sql-case" &&
            (sqlCase ? (
              <SqlCaseView study={sqlCase} navigate={navigate} />
            ) : (
              notFound(`Case study not found: ${route.id}`, "All case studies", "#/sql/cases", "text-hue-sql")
            ))}
          </div>
        </main>
      )}

      <SiteFooter navigate={navigate} />
    </div>
  );
}
