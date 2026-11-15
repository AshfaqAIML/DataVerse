"use client";

/**
 * DataVerse Academy — the complete learning platform shell.
 *
 * A single-page experience (the only user-visible route), hash-routed:
 *   #/                     academy home — schools, roadmap, next actions
 *   #/school/<slug>        one school's subject catalog
 *   #/subject/<slug>       a subject's full curriculum + prerequisite state
 *   #/roadmap              staged roadmaps with pace control
 *   #/placement            placement hub (test out of what you know)
 *   #/placement/<slug>     a subject's placement test
 *   #/course               The Complete Python Programming Course
 *   #/part/<A..J>          one course part (lessons/exercises/assessment/project)
 *   #/lesson/<a-01>        the lesson reader
 *   #/playground           the in-browser Python playground
 *
 * All curriculum structure (77 subjects, 9 schools) is typed registry data —
 * adding subjects or lessons means adding data, never application code.
 * Every Python course output shown on this page was machine-verified by
 * scripts/verify-course-outputs.ts. Progress and placement persist to
 * localStorage per browser.
 */
import { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Database, GraduationCap, Grid3x3, Map, Moon, Sigma, Sun, Terminal } from "lucide-react";
import { PYTHON_COURSE } from "@/content/python";
import { SQL_COURSE } from "@/content/sql";
import { SQL_CASE_STUDIES } from "@/content/sql/case-studies";
import { MATH_COURSE } from "@/content/math";
import { NUMPY_COURSE } from "@/content/numpy";
import { AcademyHome } from "@/components/academy/home";
import { SchoolView } from "@/components/academy/school";
import { SubjectView } from "@/components/academy/subject";
import { RoadmapView } from "@/components/academy/roadmap";
import { PlacementHub, PlacementTest } from "@/components/academy/placement";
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
import { NumpyHomeView } from "@/components/numpy/home";
import { NumpyPartView } from "@/components/numpy/part";
import { NumpyLessonView } from "@/components/numpy/lesson";
import { NumpyPlaygroundView } from "@/components/numpy/playground-page";
import { Button } from "@/components/ui/button";

type Route =
  | { view: "academy" }
  | { view: "course" }
  | { view: "school"; slug: string }
  | { view: "subject"; slug: string }
  | { view: "roadmap"; roadmap?: string }
  | { view: "placement-hub"; goal?: string }
  | { view: "placement-test"; slug: string }
  | { view: "part"; letter: string }
  | { view: "lesson"; slug: string }
  | { view: "playground" }
  | { view: "sql-home" }
  | { view: "sql-part"; letter: string }
  | { view: "sql-lesson"; slug: string }
  | { view: "sql-lab"; db?: string }
  | { view: "sql-cases" }
  | { view: "sql-case"; id: string }
  | { view: "math-home" }
  | { view: "math-part"; letter: string }
  | { view: "math-lesson"; slug: string }
  | { view: "math-diagnostic" }
  | { view: "numpy-home" }
  | { view: "numpy-part"; letter: string }
  | { view: "numpy-lesson"; slug: string }
  | { view: "numpy-playground" };

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "");
  const [pathPart, queryPart] = clean.split("?");
  const params = new URLSearchParams(queryPart ?? "");
  const [head, arg] = pathPart.split("/");
  if (head === "numpy") {
    const [sub, subArg] = (pathPart.split("/").slice(1) as string[]);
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
  if (head === "sql") {
    const [sub, subArg] = (pathPart.split("/").slice(1) as string[]);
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
      case "case":
        return subArg ? { view: "sql-case", id: subArg.toLowerCase() } : { view: "sql-cases" };
      default:
        return { view: "sql-home" };
    }
  }
  switch (head) {
    case "":
      return { view: "academy" };
    case "course":
      return { view: "course" };
    case "school":
      return arg ? { view: "school", slug: decodeURIComponent(arg) } : { view: "academy" };
    case "subject":
      return arg ? { view: "subject", slug: decodeURIComponent(arg) } : { view: "academy" };
    case "roadmap":
      return { view: "roadmap", roadmap: params.get("roadmap") ?? undefined };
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
    default:
      return { view: "academy" };
  }
}

function useHashRoute() {
  // SSR renders the home view; after mount we read the real hash. This keeps
  // server/client markup identical (no hydration mismatch) while still
  // supporting direct links like #/subject/pandas.
  const [route, setRoute] = useState<Route>({ view: "academy" });

  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const navigate = useCallback((hash: string) => {
    window.location.hash = hash;
  }, []);

  return { route, navigate };
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="h-9 w-9"
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  );
}

export default function Page() {
  const { route, navigate } = useHashRoute();
  const part = route.view === "part" ? PYTHON_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const sqlPart = route.view === "sql-part" ? SQL_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const sqlCase = route.view === "sql-case" ? SQL_CASE_STUDIES.find((c) => c.id === route.id) : undefined;
  const mathPart = route.view === "math-part" ? MATH_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const numpyPart = route.view === "numpy-part" ? NUMPY_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  const inAcademy =
    route.view === "academy" || route.view === "school" || route.view === "subject" ||
    route.view === "roadmap" || route.view === "placement-hub" || route.view === "placement-test";
  const inCourse = route.view === "course" || route.view === "part" || route.view === "lesson";
  const inSql =
    route.view === "sql-home" || route.view === "sql-part" || route.view === "sql-lesson" ||
    route.view === "sql-lab" || route.view === "sql-cases" || route.view === "sql-case";
  const inMath =
    route.view === "math-home" || route.view === "math-part" || route.view === "math-lesson" ||
    route.view === "math-diagnostic";
  const inNumpy =
    route.view === "numpy-home" || route.view === "numpy-part" || route.view === "numpy-lesson" ||
    route.view === "numpy-playground";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate("#/")}
            className="flex items-center gap-2.5 text-left"
            aria-label="Go to the academy home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-bold text-foreground">DataVerse Academy</span>
              <span className="text-[11px] text-muted-foreground">9 schools · 77 subjects · Python, SQL, Math & NumPy courses</span>
            </span>
          </button>

          <nav className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/")}
              className={inAcademy ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              Academy
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/roadmap")}
              className={route.view === "roadmap" ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              <Map className="mr-1.5 h-4 w-4" />
              Roadmap
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/course")}
              className={inCourse ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              Python Course
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/sql")}
              className={inSql ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              <Database className="mr-1.5 h-4 w-4" />
              SQL Course
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/math")}
              className={inMath ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              <Sigma className="mr-1.5 h-4 w-4" />
              Math Course
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/numpy")}
              className={inNumpy ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              <Grid3x3 className="mr-1.5 h-4 w-4" />
              NumPy Course
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/playground")}
              className={route.view === "playground" ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              <Terminal className="mr-1.5 h-4 w-4" />
              Playground
            </Button>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {route.view === "academy" && <AcademyHome navigate={navigate} />}

        {route.view === "school" && <SchoolView slug={route.slug} navigate={navigate} />}

        {route.view === "subject" && <SubjectView slug={route.slug} navigate={navigate} />}

        {route.view === "roadmap" && <RoadmapView navigate={navigate} initialRoadmap={route.roadmap} />}

        {route.view === "placement-hub" && <PlacementHub navigate={navigate} initialGoal={route.goal} />}

        {route.view === "placement-test" && <PlacementTest slug={route.slug} navigate={navigate} />}

        {route.view === "course" && <HomeView course={PYTHON_COURSE} navigate={navigate} />}

        {route.view === "part" &&
          (part ? (
            <PartView course={PYTHON_COURSE} part={part} navigate={navigate} />
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-lg font-semibold text-foreground">Part {route.letter} not found</p>
              <button onClick={() => navigate("#/course")} className="mt-3 text-sm font-medium text-emerald-600 hover:underline">
                Back to the course home
              </button>
            </div>
          ))}

        {route.view === "lesson" && <LessonView course={PYTHON_COURSE} slug={route.slug} navigate={navigate} />}

        {route.view === "playground" && <PlaygroundView />}

        {route.view === "math-home" && <MathHomeView course={MATH_COURSE} navigate={navigate} />}

        {route.view === "math-diagnostic" && <DiagnosticView course={MATH_COURSE} navigate={navigate} />}

        {route.view === "math-part" &&
          (mathPart ? (
            <MathPartView course={MATH_COURSE} part={mathPart} navigate={navigate} />
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-lg font-semibold text-foreground">Part {route.letter} not found</p>
              <button onClick={() => navigate("#/math")} className="mt-3 text-sm font-medium text-violet-600 hover:underline">
                Back to the math course home
              </button>
            </div>
          ))}

        {route.view === "math-lesson" && <MathLessonView course={MATH_COURSE} slug={route.slug} navigate={navigate} />}

        {route.view === "numpy-home" && <NumpyHomeView course={NUMPY_COURSE} navigate={navigate} />}

        {route.view === "numpy-playground" && <NumpyPlaygroundView />}

        {route.view === "numpy-part" &&
          (numpyPart ? (
            <NumpyPartView course={NUMPY_COURSE} part={numpyPart} navigate={navigate} />
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-lg font-semibold text-foreground">Part {route.letter} not found</p>
              <button onClick={() => navigate("#/numpy")} className="mt-3 text-sm font-medium text-cyan-600 hover:underline">
                Back to the NumPy course home
              </button>
            </div>
          ))}

        {route.view === "numpy-lesson" && <NumpyLessonView course={NUMPY_COURSE} slug={route.slug} navigate={navigate} />}

        {route.view === "sql-home" && <SqlHomeView course={SQL_COURSE} cases={SQL_CASE_STUDIES} navigate={navigate} />}

        {route.view === "sql-part" &&
          (sqlPart ? (
            <SqlPartView course={SQL_COURSE} part={sqlPart} navigate={navigate} />
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-lg font-semibold text-foreground">Part {route.letter} not found</p>
              <button onClick={() => navigate("#/sql")} className="mt-3 text-sm font-medium text-sky-600 hover:underline">
                Back to the SQL course home
              </button>
            </div>
          ))}

        {route.view === "sql-lesson" && <SqlLessonView course={SQL_COURSE} slug={route.slug} navigate={navigate} />}

        {route.view === "sql-lab" && <SqlLab initialDataset={route.db as "ecommerce" | undefined} />}

        {route.view === "sql-cases" && <SqlCaseStudiesHub cases={SQL_CASE_STUDIES} navigate={navigate} />}

        {route.view === "sql-case" &&
          (sqlCase ? (
            <SqlCaseView study={sqlCase} navigate={navigate} />
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-lg font-semibold text-foreground">Case study not found: {route.id}</p>
              <button onClick={() => navigate("#/sql/cases")} className="mt-3 text-sm font-medium text-sky-600 hover:underline">
                All case studies
              </button>
            </div>
          ))}
      </main>

      <footer className="border-t bg-muted/30">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            DataVerse Academy — a dependency-honest curriculum registry of 9 schools and 77 subjects, plus fully
            interactive Python and SQL courses. Every program output and every query result is machine-verified:
            they were produced by actually running the code on real engines.
          </p>
          <p className="shrink-0">Progress saved in your browser · Python & PostgreSQL run locally via WebAssembly</p>
        </div>
      </footer>
    </div>
  );
}
