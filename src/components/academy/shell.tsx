"use client";

/**
 * Site shell — the global chrome every route lives inside. Design system v2
 * ("Ink & Indigo", docs/design/STYLE-SWEEP-BLUEPRINT.md):
 *
 *   - brand: the "verse" glyph (indigo arc resolving into rising data
 *     points) + Fraunces/Inter lockup
 *   - navigation IA: Home · Explore · Learning Schools ▾ · Learning Paths ·
 *     Projects · Resources ▾ · Career Centre — every entry a real route
 *   - utilities: search palette (⌘K), theme switch, account controls
 *     (real sign-in via /api/auth)
 *   - active route: ink + indigo underline (offset)
 *   - mobile: hamburger sheet with grouped, large-target navigation
 *   - footer: editorial four-column sign-off over a hairline
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  Compass,
  Database,
  LayoutDashboard,
  FlaskConical,
  FolderGit2,
  GraduationCap,
  Grid3x3,
  LineChart,
  Map,
  Menu,
  MessagesSquare,
  Moon,
  Sigma,
  Sparkles,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { curriculum } from "@/lib/curriculum/data";
import { DISPLAY_COURSES } from "@/lib/academy/student";
import { SchoolIcon } from "./shared";
import { SearchPalette, SearchTrigger } from "./search";
import { AccountControls } from "./account";

/** The DataVerse mark: an open arc resolving into rising data points. */
export function BrandGlyph({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      {/* the open "verse" — an arc that never closes on the left */}
      <path
        d="M25.5 9.2A11.5 11.5 0 1 1 6.2 12.4"
        stroke="var(--dv-indigo-600)"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="dark:[stroke:var(--dv-indigo-400)]"
      />
      {/* data points rising along the implied curve — indigo, one violet highlight */}
      <circle cx="7.4" cy="16.6" r="1.5" fill="var(--dv-indigo-600)" className="dark:[fill:var(--dv-indigo-400)]" />
      <circle cx="10.8" cy="11.4" r="1.9" fill="var(--dv-indigo-500)" className="dark:[fill:var(--dv-indigo-400)]" />
      <circle cx="15.4" cy="8.4" r="2.3" fill="var(--dv-indigo-500)" className="dark:[fill:var(--dv-indigo-300)]" />
      <circle cx="20.4" cy="7.6" r="1.7" fill="var(--dv-violet-500)" className="dark:[fill:var(--dv-indigo-300)]" />
      <circle cx="24.6" cy="9.6" r="1.3" fill="var(--dv-blue-400)" className="dark:[fill:var(--dv-indigo-300)]" />
    </svg>
  );
}

/** Wordmark lockup — glyph + DataVerse (Fraunces) + Academy (small caps). */
function BrandLockup({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex shrink-0 items-center gap-2.5 text-left"
      aria-label="Go to the academy home"
    >
      <BrandGlyph />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-semibold tracking-tight text-ink">
          DataVerse
          <span className="ml-1.5 hidden align-middle text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-ink-3 sm:inline">
            Academy
          </span>
        </span>
        <span className="tabular mt-1 hidden text-[11px] text-ink-3 2xl:block">
          {curriculum.registry.schools.length} schools · {curriculum.registry.subjects.length} subjects · learn by doing
        </span>
      </span>
    </button>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-3 transition-colors duration-150 hover:bg-accent hover:text-ink"
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-transform duration-200 dark:absolute dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-transform duration-200 dark:rotate-0 dark:scale-100" />
    </button>
  );
}

/* ------------------------------------------------------------------ menus */

/** One resource entry — shared by the desktop dropdown and the mobile sheet. */
const RESOURCES = [
  {
    hash: "#/dap",
    title: "Data Analyst Project Academy",
    desc: "36 portfolio projects across 12 industries — guided or independent, with instructor evaluation",
    icon: FolderGit2,
    hue: "var(--dv-primary)",
  },
  {
    hash: "#/labs",
    title: "Learning Laboratories",
    desc: "Seven lab disciplines — Python, SQL, NumPy, pandas, statistics, visualization, ML — on real in-browser engines",
    icon: FlaskConical,
    hue: "var(--dv-viz-1)",
  },
  {
    hash: "#/assessments",
    title: "Assessment Center",
    desc: "Checkpoints, timed quizzes, final exams and coding challenges — graded server-side",
    icon: GraduationCap,
    hue: "var(--dv-violet-500)",
  },
  {
    hash: "#/playground",
    title: "Python Playground",
    desc: "Write Python in your browser — a real engine via WebAssembly",
    icon: Terminal,
    hue: "var(--dv-viz-1)",
  },
  {
    hash: "#/sql/lab",
    title: "SQL Lab",
    desc: "Query six realistic PostgreSQL databases, free-form",
    icon: Database,
    hue: "var(--dv-viz-7)",
  },
  {
    hash: "#/numpy/playground",
    title: "NumPy Playground",
    desc: "Array computing sandbox, zero setup",
    icon: Grid3x3,
    hue: "var(--dv-viz-5)",
  },
  {
    hash: "#/math/diagnostic",
    title: "Mathematics Diagnostic",
    desc: "A short diagnostic that finds your exact starting level",
    icon: Sigma,
    hue: "var(--dv-viz-2)",
  },
  {
    hash: "#/placement",
    title: "Placement Hub",
    desc: "Test out of subjects you already know",
    icon: LineChart,
    hue: "var(--dv-indigo-500)",
  },
  {
    hash: "#/tutor",
    title: "Ada, the AI Tutor",
    desc: "Socratic guidance, grounded in your lessons",
    icon: MessagesSquare,
    hue: "var(--dv-violet-500)",
  },
  {
    hash: "#/sql/cases",
    title: "SQL Case Studies",
    desc: "Six realistic business investigations on real databases",
    icon: FolderGit2,
    hue: "var(--dv-viz-7)",
  },
] as const;

/** A hover/click dropdown that closes on outside-click and Escape. The
 *  panel animates in (dv-menu-in) and plays a short exit (dv-menu-out)
 *  before unmounting, held alive by the "closing" phase of a tiny state
 *  machine: closed → open → closing → closed. */
function NavMenu({
  label,
  active,
  children,
  wide,
}: {
  label: string;
  active?: boolean;
  children: (close: () => void) => React.ReactNode;
  wide?: boolean;
}) {
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const open = phase === "open";

  // Let the exit animation finish, then unmount the panel.
  useEffect(() => {
    if (phase !== "closing") return;
    const t = setTimeout(() => setPhase("closed"), 140);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const beginClose = () => setPhase((p) => (p === "open" ? "closing" : p));

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) beginClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && beginClose();
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const enter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setPhase("open");
  };
  const leave = () => {
    closeTimer.current = setTimeout(beginClose, 120);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        onClick={() => (open ? beginClose() : enter())}
        aria-expanded={open}
        aria-haspopup="true"
        className={cn(
          "relative flex h-9 items-center gap-1 whitespace-nowrap rounded-md px-2 text-[13px] font-medium transition-colors duration-150 xl:px-2.5",
          active || open ? "text-ink" : "text-ink-3 hover:text-ink"
        )}
      >
        {label}
        <ChevronDown className={cn("h-3 w-3 transition-transform duration-150", open && "rotate-180")} />
        {active && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
      </button>
      {phase !== "closed" && (
        <div
          data-closing={phase === "closing" ? "true" : undefined}
          className={cn(
            "dv-menu absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-e3",
            wide ? "w-[34rem] max-w-[calc(100vw-2rem)]" : "w-[24rem] max-w-[calc(100vw-2rem)]"
          )}
        >
          {children(() => beginClose())}
        </div>
      )}
    </div>
  );
}

function MenuIconTile({ hue, children }: { hue: string; children: React.ReactNode }) {
  return (
    <span
      className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
      style={{ backgroundColor: `color-mix(in srgb, ${hue} 12%, transparent)` }}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------- the header */

export type ShellRoute =
  | "academy" | "school" | "subject" | "roadmap" | "placement"
  | "explore" | "projects" | "career" | "tutor" | "assessments"
  | "course" | "part" | "lesson" | "playground"
  | "sql" | "sql-lab" | "math" | "numpy" | "pandas" | "stats";

interface HeaderProps {
  route: ShellRoute;
  navigate: (hash: string) => void;
}

export function SiteHeader({ route, navigate }: HeaderProps) {
  const [mobilePhase, setMobilePhase] = useState<"closed" | "open" | "closing">("closed");
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<"schools" | "resources" | "courses" | null>(null);
  const mobileOpen = mobilePhase === "open";

  // Let the exit animation finish, then unmount the sheet.
  useEffect(() => {
    if (mobilePhase !== "closing") return;
    const t = setTimeout(() => setMobilePhase("closed"), 200);
    return () => clearTimeout(t);
  }, [mobilePhase]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /** Close the mobile sheet, playing its short exit animation first. */
  const closeMobile = () => setMobilePhase((p) => (p === "open" ? "closing" : p));

  const openMobile = () => setMobilePhase("open");

  /** Navigate and close every menu in the same gesture. */
  const go = (hash: string) => {
    closeMobile();
    setMobileGroup(null);
    navigate(hash);
  };

  const navBtn =
    "relative flex h-9 items-center whitespace-nowrap rounded-md px-1.5 text-[13px] font-medium transition-colors duration-150 xl:px-2";
  const idle = "text-ink-3 hover:text-ink";

  const isActive = {
    home: route === "academy",
    explore: route === "explore",
    schools: route === "school" || route === "subject",
    paths: route === "roadmap",
    projects: route === "projects",
    resources: route === "playground" || route === "sql-lab" || route === "placement",
    assessments: route === "assessments",
    career: route === "career",
  };

  const courseList = DISPLAY_COURSES;

  return (
    <header className="dv-header sticky top-0 z-50 border-b border-border-subtle bg-canvas/85 backdrop-blur-md supports-[backdrop-filter]:bg-canvas/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <BrandLockup onClick={() => go("#/")} />

        {/* ------------------------------------------------ desktop navigation */}
        <nav className="ml-auto hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          <button type="button" onClick={() => go("#/")} className={cn(navBtn, isActive.home ? "text-ink" : idle)}>
            Home
            {isActive.home && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>
          <button type="button" onClick={() => go("#/dashboard")} className={cn(navBtn, isActive.home ? "text-ink" : idle)}>
            Dashboard
            {isActive.home && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>
          <button type="button" onClick={() => go("#/assessments")} className={cn(navBtn, isActive.assessments ? "text-ink" : idle)}>
            Assessments
            {isActive.assessments && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>
          <button type="button" onClick={() => go("#/explore")} className={cn(navBtn, isActive.explore ? "text-ink" : idle)}>
            Explore
            {isActive.explore && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>

          <NavMenu label="Learning Schools" active={isActive.schools} wide>
            {(close) => (
              <div className="grid grid-cols-1 sm:grid-cols-2">
                {curriculum.registry.schools.map((school) => {
                  const stats = curriculum.stats().bySchool[school.code];
                  return (
                    <button
                      key={school.code}
                      type="button"
                      onClick={() => {
                        close();
                        go(`#/school/${school.slug}`);
                      }}
                      className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent"
                    >
                      <MenuIconTile hue={school.color}>
                        <SchoolIcon name={school.icon} className="h-4 w-4" />
                      </MenuIconTile>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">
                          <span className="mr-1.5 font-mono text-[11px] font-normal text-ink-3">{school.code}</span>
                          {school.name}
                        </span>
                        <span className="tabular mt-0.5 block truncate text-xs text-ink-3">
                          {stats.subjects} subjects · {stats.lessons} lessons
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </NavMenu>

          <button type="button" onClick={() => go("#/roadmap")} className={cn(navBtn, isActive.paths ? "text-ink" : idle)}>
            Learning Paths
            {isActive.paths && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>
          <button type="button" onClick={() => go("#/projects")} className={cn(navBtn, isActive.projects ? "text-ink" : idle)}>
            Projects
            {isActive.projects && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>

          <NavMenu label="Resources" active={isActive.resources}>
            {(close) => (
              <div>
                {RESOURCES.map((r) => (
                  <button
                    key={r.hash}
                    type="button"
                    onClick={() => {
                      close();
                      go(r.hash);
                    }}
                    className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent"
                  >
                    <MenuIconTile hue={r.hue}>
                      <r.icon className="h-4 w-4" />
                    </MenuIconTile>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink">{r.title}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-ink-3">{r.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </NavMenu>

          <button type="button" onClick={() => go("#/career")} className={cn(navBtn, isActive.career ? "text-ink" : idle)}>
            Career Centre
            {isActive.career && <span className="dv-nav-underline absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-primary xl:inset-x-2" />}
          </button>
        </nav>

        {/* ------------------------------------------------------ utilities */}
        <div className="ml-auto flex items-center gap-1 lg:ml-2">
          <div className="hidden sm:block">
            <SearchTrigger onClick={() => setSearchOpen(true)} />
          </div>
          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-3 transition-colors duration-150 hover:bg-accent hover:text-ink sm:hidden"
          >
            <Sparkles className="h-4 w-4" />
          </button>
          <ThemeToggle />
          <AccountControls />

          {/* mobile trigger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => (mobileOpen ? closeMobile() : openMobile())}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-3 transition-colors duration-150 hover:bg-accent hover:text-ink xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* --------------------------------------------------- mobile sheet */}
      {/* Portaled to body: the header's backdrop-filter creates a containing
          block that would otherwise crush this fixed panel to header height. */}
      {mobilePhase !== "closed" && typeof document !== "undefined" && createPortal(
        <div
          data-closing={mobilePhase === "closing" ? "true" : undefined}
          className="dv-sheet fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-border-subtle bg-canvas px-4 pb-12 pt-5 xl:hidden"
        >
          <div className="mx-auto max-w-lg space-y-7">
            {/* primary destinations */}
            <div>
              <p className="eyebrow">Explore</p>
              <div className="mt-2 grid gap-1">
                {[
                  { label: "Home", desc: "The academy front door", hash: "#/", icon: GraduationCap },
                  { label: "My Dashboard", desc: "Progress, goals, streaks and skills", hash: "#/dashboard", icon: LayoutDashboard },
                  { label: "Assessments", desc: "Checkpoints, timed quizzes, final exams", hash: "#/assessments", icon: GraduationCap },
                  { label: "Explore", desc: "Courses, schools and subjects", hash: "#/explore", icon: Compass },
                  { label: "Learning Paths", desc: "The staged roadmaps", hash: "#/roadmap", icon: Map },
                  { label: "Projects", desc: "Every project across the academy", hash: "#/projects", icon: FolderGit2 },
                  { label: "Career Centre", desc: "Portfolio, interviews, graduation", hash: "#/career", icon: Compass },
                ].map((item) => (
                  <button
                    key={item.hash}
                    type="button"
                    onClick={() => go(item.hash)}
                    className="flex min-h-[56px] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent"
                  >
                    <item.icon className="h-5 w-5 shrink-0 text-ink-3" />
                    <span>
                      <span className="block text-[15px] font-medium text-ink">{item.label}</span>
                      <span className="block text-xs text-ink-3">{item.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* courses */}
            <div>
              <button
                type="button"
                onClick={() => setMobileGroup(mobileGroup === "courses" ? null : "courses")}
                className="flex w-full items-center justify-between py-1"
              >
                <p className="eyebrow">Programmes</p>
                <ChevronDown className={cn("h-4 w-4 text-ink-3 transition-transform", mobileGroup === "courses" && "rotate-180")} />
              </button>
              {mobileGroup === "courses" && (
                <div className="dv-expand mt-2 grid gap-1">
                  {courseList.map((c) => (
                    <button
                      key={c.href}
                      type="button"
                      onClick={() => go(c.href)}
                      className="flex min-h-[52px] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent"
                    >
                      <span className="tabular text-[13px] text-ink-3">{c.lessons}</span>
                      <span>
                        <span className="block text-[15px] font-medium leading-snug text-ink">{c.label}</span>
                        <span className="block text-xs text-ink-3">interactive · verified outputs</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* schools */}
            <div>
              <button
                type="button"
                onClick={() => setMobileGroup(mobileGroup === "schools" ? null : "schools")}
                className="flex w-full items-center justify-between py-1"
              >
                <p className="eyebrow">Learning Schools</p>
                <ChevronDown className={cn("h-4 w-4 text-ink-3 transition-transform", mobileGroup === "schools" && "rotate-180")} />
              </button>
              {mobileGroup === "schools" && (
                <div className="dv-expand mt-2 grid gap-1">
                  {curriculum.registry.schools.map((school) => (
                    <button
                      key={school.code}
                      type="button"
                      onClick={() => go(`#/school/${school.slug}`)}
                      className="flex min-h-[52px] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${school.color} 12%, transparent)`,
                          color: school.color,
                        }}
                      >
                        <SchoolIcon name={school.icon} className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-[15px] font-medium text-ink">{school.name}</span>
                        <span className="block text-xs text-ink-3">{school.tagline}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* resources */}
            <div>
              <button
                type="button"
                onClick={() => setMobileGroup(mobileGroup === "resources" ? null : "resources")}
                className="flex w-full items-center justify-between py-1"
              >
                <p className="eyebrow">Resources & Laboratories</p>
                <ChevronDown className={cn("h-4 w-4 text-ink-3 transition-transform", mobileGroup === "resources" && "rotate-180")} />
              </button>
              {mobileGroup === "resources" && (
                <div className="dv-expand mt-2 grid gap-1">
                  {RESOURCES.map((r) => (
                    <button
                      key={r.hash}
                      type="button"
                      onClick={() => go(r.hash)}
                      className="flex min-h-[52px] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-accent"
                    >
                      <r.icon className="h-5 w-5 shrink-0 text-ink-3" />
                      <span>
                        <span className="block text-[15px] font-medium text-ink">{r.title}</span>
                        <span className="block text-xs text-ink-3">{r.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      <SearchPalette open={searchOpen} onOpenChange={setSearchOpen} navigate={navigate} />
    </header>
  );
}

/* -------------------------------------------------------------- the footer */

/** Editorial footer — brand sign-off, programme index, learning map, practice. */
export function SiteFooter({ navigate }: { navigate: (hash: string) => void }) {
  const manifest = curriculum.stats();

  const col = "space-y-2.5 text-[13px]";
  const link =
    "dv-link-underline block w-fit text-ink-2 transition-colors duration-150 hover:text-ink";

  return (
    <footer className="border-t border-border-subtle bg-surface-subtle/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        {/* brand column */}
        <div>
          <div className="flex items-center gap-2">
            <BrandGlyph className="h-5 w-5" />
            <span className="font-display text-[15px] font-semibold text-ink">DataVerse Academy</span>
          </div>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink-2">
            Learn the foundations. Master the intelligence. Build the future.
          </p>
          <p className="mt-3 max-w-xs text-[12px] leading-relaxed text-ink-3">
            A dependency-honest curriculum: every program output machine-verified on a
            real engine before you ever see it, and every laboratory runs in your
            browser — nothing you write here can touch a production system.
          </p>
        </div>

        {/* programmes */}
        <div>
          <p className="eyebrow">Programmes</p>
          <div className={cn(col, "mt-3")}>
            {DISPLAY_COURSES.map((c) => (
              <button key={c.href} type="button" onClick={() => navigate(c.href)} className={link}>
                {c.label}
              </button>
            ))}
            <button type="button" onClick={() => navigate("#/sql/cases")} className={link}>
              SQL Case Studies
            </button>
          </div>
        </div>

        {/* learn */}
        <div>
          <p className="eyebrow">Learn</p>
          <div className={cn(col, "mt-3")}>
            <button type="button" onClick={() => navigate("#/explore")} className={link}>Explore the catalogue</button>
            <button type="button" onClick={() => navigate("#/roadmap")} className={link}>Learning paths</button>
            <button type="button" onClick={() => navigate("#/placement")} className={link}>Placement tests</button>
            <button type="button" onClick={() => navigate("#/math/diagnostic")} className={link}>Mathematics diagnostic</button>
            <button type="button" onClick={() => navigate("#/tutor")} className={link}>Ada, the AI tutor</button>
          </div>
        </div>

        {/* practice */}
        <div>
          <p className="eyebrow">Practice</p>
          <div className={cn(col, "mt-3")}>
            <button type="button" onClick={() => navigate("#/labs")} className={link}>Learning Laboratories</button>
            <button type="button" onClick={() => navigate("#/playground")} className={link}>Python Playground</button>
            <button type="button" onClick={() => navigate("#/sql/lab")} className={link}>SQL Lab</button>
            <button type="button" onClick={() => navigate("#/numpy/playground")} className={link}>NumPy Playground</button>
            <button type="button" onClick={() => navigate("#/projects")} className={link}>Projects</button>
            <button type="button" onClick={() => navigate("#/career")} className={link}>Career Centre</button>
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>DataVerse Academy — an honest institution for the data age.</p>
          <p className="tabular">
            {curriculum.registry.schools.length} schools · {manifest.subjects} subjects ·{" "}
            {manifest.lessons.toLocaleString()} lessons · {manifest.totalHours.toLocaleString()} estimated hours
          </p>
        </div>
      </div>
    </footer>
  );
}
