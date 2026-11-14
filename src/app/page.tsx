"use client";

/**
 * DataVerse Academy — The Complete Python Programming Course.
 *
 * A single-page course experience (the only user-visible route):
 *   #/            course home (curriculum map, progress, stats)
 *   #/part/A      one of the ten parts (lessons/exercises/assessment/project)
 *   #/lesson/a-01 the lesson reader (blocks, terminology, quiz, navigation)
 *   #/playground  the standalone in-browser Python playground
 *
 * Content lives in src/content/python/* as typed data; every program output
 * displayed on this page was machine-verified by scripts/verify-course-outputs.ts.
 * Progress persists to localStorage per browser (src/lib/course/progress.ts).
 */
import { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { GraduationCap, Moon, Sun, Terminal } from "lucide-react";
import { PYTHON_COURSE } from "@/content/python";
import { HomeView } from "@/components/course/home";
import { PartView } from "@/components/course/part";
import { LessonView } from "@/components/course/lesson";
import { PlaygroundView } from "@/components/course/playground-page";
import { Button } from "@/components/ui/button";

type Route =
  | { view: "home" }
  | { view: "part"; letter: string }
  | { view: "lesson"; slug: string }
  | { view: "playground" };

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "");
  const [head, arg] = clean.split("/");
  if (head === "part" && arg) return { view: "part", letter: decodeURIComponent(arg).toUpperCase() };
  if (head === "lesson" && arg) return { view: "lesson", slug: decodeURIComponent(arg).toLowerCase() };
  if (head === "playground") return { view: "playground" };
  return { view: "home" };
}

function useHashRoute() {
  // SSR renders the home view; after mount we read the real hash. This keeps
  // server/client markup identical (no hydration mismatch) while still
  // supporting direct links like #/lesson/a-05.
  const [route, setRoute] = useState<Route>({ view: "home" });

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

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => navigate("#/")}
            className="flex items-center gap-2.5 text-left"
            aria-label="Go to course home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="hidden flex-col leading-tight sm:flex">
              <span className="text-sm font-bold text-foreground">DataVerse Academy</span>
              <span className="text-[11px] text-muted-foreground">The Complete Python Course</span>
            </span>
          </button>

          <nav className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("#/")}
              className={route.view === "home" ? "bg-muted text-foreground" : "text-muted-foreground"}
            >
              Course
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
        {route.view === "home" && <HomeView course={PYTHON_COURSE} navigate={navigate} />}

        {route.view === "part" &&
          (part ? (
            <PartView course={PYTHON_COURSE} part={part} navigate={navigate} />
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
              <p className="text-lg font-semibold text-foreground">Part {route.letter} not found</p>
              <button onClick={() => navigate("#/")} className="mt-3 text-sm font-medium text-emerald-600 hover:underline">
                Back to the course home
              </button>
            </div>
          ))}

        {route.view === "lesson" && <LessonView course={PYTHON_COURSE} slug={route.slug} navigate={navigate} />}

        {route.view === "playground" && <PlaygroundView />}
      </main>

      <footer className="border-t bg-muted/30">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            DataVerse Academy — The Complete Python Programming Course. Every program output on this site is
            machine-verified: it was produced by actually running the code.
          </p>
          <p className="shrink-0">Progress is saved in your browser · Python runs locally via WebAssembly</p>
        </div>
      </footer>
    </div>
  );
}
