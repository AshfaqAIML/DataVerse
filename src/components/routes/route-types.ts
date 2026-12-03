/**
 * Shared route types for the hash router.
 *
 * The Route union lives here (not in src/app/page.tsx) so the lazily-loaded
 * course routers can type their `route` prop without importing the page.
 * The parser itself stays in page.tsx — this file is types only.
 */

export type Route =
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
  | { view: "mpl-home" }
  | { view: "mpl-part"; letter: string }
  | { view: "mpl-lesson"; slug: string }
  | { view: "mpl-exam" }
  | { view: "mpl-lab" }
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

/** The hash-navigation callback every view receives. */
export type NavigateFn = (hash: string) => void;
