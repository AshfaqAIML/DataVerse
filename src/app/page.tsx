"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Activity, Award, BookOpen, BrainCircuit, Check, ChevronLeft, ChevronRight, Code2,
  Database, Eye, FlaskConical, GraduationCap, KeyRound, Layers, LogOut, Moon, Play,
  RefreshCw, Search, Server, ShieldCheck, Sun, Terminal, TrendingUp, Users, X, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

/**
 * DataVerse Academy — Platform Foundation Console
 *
 * A single-page window into the technical foundation: every number on this
 * page is live from the API (no mock data) — auth, RBAC, catalog querying
 * (pagination/filter/sort/search executed server-side), and the API explorer.
 */

// ------------------------------------------------------------------ types

type Envelope<T> = { success: boolean; data: T; meta?: Record<string, unknown>; error?: { code: string; message: string } };

type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  headline?: string | null;
};

type Health = { status: string; database: string; latencyMs: number; service: string; time: string };

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  level: string;
  status: string;
  estimatedHours: number;
  subject: { id: string; slug: string; title: string; color: string };
  instructor: { id: string; name: string; headline: string | null } | null;
  _count: { modules: number; enrollments: number; projects: number; discussions: number };
};

type RoleRow = {
  key: string;
  name: string;
  description: string;
  rank: number;
  userCount: number;
  permissions: { key: string; description: string }[];
};

type PageMeta = { page: number; pageSize: number; total: number; totalPages: number; hasNext: boolean; hasPrev: boolean };

type Platform = {
  totals: Record<string, number>;
  completionRate: number;
  enrollmentTrend14d: { date: string; count: number }[];
  topCourses: { id: string; title: string; level: string; enrollments: number }[];
  usersByRole: { role: string; count: number }[];
};

type LearnerOverview = {
  xp: number;
  lessonsCompleted: number;
  hoursLearned: number;
  quizAvgScore: number | null;
  exercisesPassed: number;
  achievementsUnlocked: number;
  certificates: number;
  longestStreak: number;
  enrollments: { courseTitle: string; percentage: number; status: string }[];
};

type Endpoint = { method: "GET" | "POST" | "PATCH" | "DELETE"; path: string; access: string; note?: string };
type EndpointGroup = { group: string; icon: React.ComponentType<{ className?: string }>; endpoints: Endpoint[] };

// ------------------------------------------------------------------ fetch

async function api<T>(path: string, init?: RequestInit): Promise<Envelope<T>> {
  const res = await fetch(path, { credentials: "same-origin", headers: { "content-type": "application/json" }, ...init });
  const body = (await res.json()) as Envelope<T>;
  return body;
}

// ------------------------------------------------------------------ data

const DEMO_ACCOUNTS: { email: string; password: string; name: string; role: string; blurb: string }[] = [
  { email: "admin@dataverse.academy", password: "Admin123!", name: "Dana Admin", role: "ADMINISTRATOR", blurb: "Full platform control" },
  { email: "maya@dataverse.academy", password: "Instructor123!", name: "Maya Chen", role: "INSTRUCTOR", blurb: "Teaches Python & pandas" },
  { email: "sam@dataverse.academy", password: "Editor123!", name: "Sam Okafor", role: "CONTENT_EDITOR", blurb: "Owns the content pipeline" },
  { email: "student@dataverse.academy", password: "Student123!", name: "Priya Sharma", role: "STUDENT", blurb: "Mid-course: 7/12 lessons" },
  { email: "leo@dataverse.academy", password: "Student123!", name: "Leo Martins", role: "STUDENT", blurb: "Certified: finished Python" },
  { email: "ana@dataverse.academy", password: "Student123!", name: "Ana Sofia Reyes", role: "STUDENT", blurb: "Brand new: 2 lessons in" },
];

const ENDPOINT_GROUPS: EndpointGroup[] = [
  {
    group: "System",
    icon: Server,
    endpoints: [
      { method: "GET", path: "/api", access: "public" },
      { method: "GET", path: "/api/search?q=python", access: "public", note: "cross-entity search" },
    ],
  },
  {
    group: "Authentication",
    icon: KeyRound,
    endpoints: [
      { method: "POST", path: "/api/auth/register", access: "public", note: "creates a STUDENT account" },
      { method: "POST", path: "/api/auth/login", access: "public", note: "opaque session cookie" },
      { method: "POST", path: "/api/auth/logout", access: "authenticated" },
      { method: "GET", path: "/api/auth/session", access: "public", note: "current user + role matrix" },
      { method: "PATCH", path: "/api/auth/password", access: "authenticated", note: "revokes other sessions" },
    ],
  },
  {
    group: "Users, Roles & Me",
    icon: Users,
    endpoints: [
      { method: "GET", path: "/api/me", access: "authenticated" },
      { method: "PATCH", path: "/api/me", access: "authenticated" },
      { method: "GET", path: "/api/users?filter[role]=STUDENT", access: "user:read" },
      { method: "PATCH", path: "/api/users/[id]", access: "self / user:update", note: "role changes: user:manage-role" },
      { method: "DELETE", path: "/api/users/[id]", access: "user:delete", note: "last-admin protected" },
      { method: "GET", path: "/api/roles", access: "public" },
    ],
  },
  {
    group: "Catalog",
    icon: BookOpen,
    endpoints: [
      { method: "GET", path: "/api/subjects", access: "public" },
      { method: "GET", path: "/api/courses?page=1&pageSize=10&filter[level]=BEGINNER&sort=-createdAt", access: "public" },
      { method: "POST", path: "/api/courses", access: "content:create" },
      { method: "GET", path: "/api/learning-paths", access: "public" },
      { method: "POST", path: "/api/courses/[id]/enroll", access: "authenticated" },
    ],
  },
  {
    group: "Content Tree",
    icon: Layers,
    endpoints: [
      { method: "GET", path: "/api/modules?courseId=...", access: "public" },
      { method: "GET", path: "/api/chapters?moduleId=...", access: "public" },
      { method: "GET", path: "/api/lessons?chapterId=...&search=csv", access: "public" },
      { method: "GET", path: "/api/lesson-sections?lessonId=...", access: "public" },
      { method: "GET", path: "/api/code-examples?lessonSectionId=...", access: "public" },
      { method: "POST", path: "/api/lessons", access: "content:create", note: "guests/students read published only" },
    ],
  },
  {
    group: "Practice & Assessment",
    icon: FlaskConical,
    endpoints: [
      { method: "GET", path: "/api/exercises?lessonId=...", access: "public", note: "solutions stripped for students" },
      { method: "POST", path: "/api/exercises/[id]/submissions", access: "enrolled", note: "runs test cases, grades" },
      { method: "GET", path: "/api/quizzes?lessonId=...", access: "public" },
      { method: "POST", path: "/api/quizzes/[id]/attempts", access: "enrolled", note: "start attempt" },
      { method: "POST", path: "/api/assessment-attempts/[id]/submit", access: "attempt owner", note: "server-side grading" },
      { method: "GET", path: "/api/submissions", access: "own / staff" },
    ],
  },
  {
    group: "Projects & Certificates",
    icon: Award,
    endpoints: [
      { method: "GET", path: "/api/projects", access: "public" },
      { method: "POST", path: "/api/projects/[id]/submissions", access: "enrolled" },
      { method: "PATCH", path: "/api/project-submissions/[id]", access: "project:review" },
      { method: "GET", path: "/api/certificates", access: "own / staff" },
      { method: "GET", path: "/api/certificates/verify/[code]", access: "public", note: "offline verification" },
    ],
  },
  {
    group: "Progress & Study Aids",
    icon: TrendingUp,
    endpoints: [
      { method: "POST", path: "/api/progress", access: "enrolled", note: "lesson -> module -> course rollup" },
      { method: "GET", path: "/api/progress/overview?courseId=...", access: "own / staff" },
      { method: "GET", path: "/api/enrollments", access: "own / staff" },
      { method: "GET", path: "/api/bookmarks", access: "authenticated" },
      { method: "GET", path: "/api/notes?lessonId=...", access: "authenticated" },
      { method: "GET", path: "/api/glossary?search=data", access: "public" },
    ],
  },
  {
    group: "Community & Notifications",
    icon: Users,
    endpoints: [
      { method: "GET", path: "/api/discussions?status=OPEN", access: "public" },
      { method: "POST", path: "/api/discussions", access: "authenticated" },
      { method: "POST", path: "/api/discussions/[id]/comments", access: "authenticated" },
      { method: "GET", path: "/api/notifications?filter[read]=false", access: "authenticated" },
      { method: "POST", path: "/api/notifications/read-all", access: "authenticated" },
    ],
  },
  {
    group: "AI Tutor & Analytics",
    icon: BrainCircuit,
    endpoints: [
      { method: "POST", path: "/api/ai/conversations", access: "ai:use", note: "lesson-grounded Socratic tutor" },
      { method: "POST", path: "/api/ai/conversations/[id]/messages", access: "ai:use" },
      { method: "GET", path: "/api/analytics/overview", access: "analytics:read-own" },
      { method: "GET", path: "/api/analytics/courses/[id]", access: "analytics:read-all" },
      { method: "GET", path: "/api/analytics/platform", access: "analytics:read-all" },
      { method: "GET", path: "/api/admin/overview", access: "user:read" },
    ],
  },
];

const LEVEL_COLORS: Record<string, string> = {
  BEGINNER: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  INTERMEDIATE: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  ADVANCED: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
};

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  POST: "bg-teal-500/15 text-teal-700 dark:text-teal-400 border-teal-500/30",
  PATCH: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  DELETE: "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30",
};

// ------------------------------------------------------------------ page

export default function Home() {
  const { toast } = useToast();
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [health, setHealth] = useState<Health | null>(null);

  const [loginOpen, setLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const refreshSession = useCallback(async () => {
    const res = await api<{ authenticated: boolean; user: SessionUser | null }>("/api/auth/session");
    setSessionUser(res.success && res.data ? res.data.user : null);
    setSessionLoaded(true);
  }, []);

  useEffect(() => {
    setMounted(true);
    refreshSession();
    api<Health>("/api").then((r) => setHealth(r.data ?? null));
  }, [refreshSession]);

  async function login(email: string, password: string) {
    setLoginBusy(true);
    try {
      const res = await api<{ user: SessionUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (res.success) {
        setSessionUser(res.data.user);
        setLoginOpen(false);
        setLoginEmail("");
        setLoginPassword("");
        toast({ title: `Signed in as ${res.data.user.name}`, description: `Role: ${res.data.user.role}` });
        refreshCatalog();
      } else {
        toast({ title: "Sign in failed", description: res.error?.message ?? "Invalid credentials", variant: "destructive" });
      }
    } finally {
      setLoginBusy(false);
    }
  }

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    setSessionUser(null);
    toast({ title: "Signed out", description: "Session revoked server-side." });
    refreshCatalog();
  }

  // ------------------------------------------------------------- catalog

  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [coursesMeta, setCoursesMeta] = useState<PageMeta | null>(null);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [level, setLevel] = useState("ALL");
  const [sort, setSort] = useState("-createdAt");
  const [enrolling, setEnrolling] = useState<string | null>(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set());
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setPage(1);
      setDebouncedSearch(search);
    }, 350);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [search]);

  const catalogUrl = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), sort });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (level !== "ALL") params.set("filter[level]", level);
    return `/api/courses?${params.toString()}`;
  }, [page, pageSize, debouncedSearch, level, sort]);

  const refreshCatalog = useCallback(async () => {
    setCoursesLoading(true);
    const res = await api<CourseRow[]>(catalogUrl);
    if (res.success) {
      setCourses(res.data);
      setCoursesMeta((res.meta?.pagination as PageMeta) ?? null);
    }
    setCoursesLoading(false);
  }, [catalogUrl]);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // student's existing enrollments — disables the Enroll button on those rows
  useEffect(() => {
    if (sessionUser?.role === "STUDENT") {
      api<{ course: { id: string } }[]>("/api/enrollments").then((r) => {
        setEnrolledCourseIds(new Set((r.data ?? []).map((e) => e.course.id)));
      });
    } else {
      setEnrolledCourseIds(new Set());
    }
  }, [sessionUser?.role, sessionUser?.id]);

  async function enroll(course: CourseRow) {
    setEnrolling(course.id);
    try {
      const res = await api<unknown>(`/api/courses/${course.id}/enroll`, { method: "POST", body: JSON.stringify({}) });
      if (res.success) {
        toast({ title: `Enrolled in ${course.title}`, description: "Progress tracking is now active for this course." });
        setEnrolledCourseIds((prev) => new Set(prev).add(course.id));
        refreshCatalog();
      } else {
        toast({ title: "Enrollment failed", description: res.error?.message ?? "Unknown error", variant: "destructive" });
      }
    } finally {
      setEnrolling(null);
    }
  }

  // ---------------------------------------------------------- counts row

  const [counts, setCounts] = useState<Record<string, number | null>>({ subjects: null, lessons: null, glossary: null, achievements: null, paths: null });
  useEffect(() => {
    (async () => {
      const grab = async (path: string) => {
        const r = await api<unknown[]>(`${path}?pageSize=1`);
        return r.success ? ((r.meta?.pagination as PageMeta)?.total ?? null) : null;
      };
      const [subjects, lessons, glossary, achievements, paths] = await Promise.all([
        grab("/api/subjects"),
        grab("/api/lessons"),
        grab("/api/glossary"),
        grab("/api/achievements"),
        grab("/api/learning-paths"),
      ]);
      setCounts({ subjects, lessons, glossary, achievements, paths });
    })();
  }, []);

  // ------------------------------------------------------ roles matrix

  const [roles, setRoles] = useState<RoleRow[]>([]);
  useEffect(() => {
    api<RoleRow[]>("/api/roles?pageSize=10").then((r) => setRoles(r.success ? (r.data ?? []) : []));
  }, []);

  const allPermissions = useMemo(() => {
    const set = new Map<string, string>();
    for (const role of roles) for (const p of role.permissions) set.set(p.key, p.description);
    return [...set.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [roles]);

  // ------------------------------------------------- contextual panels

  const [platform, setPlatform] = useState<Platform | null>(null);
  const [learner, setLearner] = useState<LearnerOverview | null>(null);
  const canReadAll = sessionUser?.permissions.includes("analytics:read-all");
  const isStudent = sessionUser?.role === "STUDENT";

  useEffect(() => {
    if (canReadAll) {
      api<Platform>("/api/analytics/platform").then((r) => setPlatform(r.success ? r.data : null));
    } else {
      setPlatform(null);
    }
  }, [canReadAll]);

  useEffect(() => {
    if (isStudent) {
      api<{ overview: LearnerOverview | null }>("/api/me").then((r) =>
        setLearner(r.success ? (r.data.overview ?? null) : null)
      );
    } else {
      setLearner(null);
    }
  }, [isStudent, sessionUser?.id]);

  // ------------------------------------------------------- api explorer

  const [tryResult, setTryResult] = useState<{ path: string; body: string } | null>(null);
  const [trying, setTrying] = useState(false);
  async function tryEndpoint(path: string) {
    setTrying(true);
    setTryResult({ path, body: "…" });
    try {
      const res = await fetch(path, { credentials: "same-origin" });
      const text = await res.text();
      try {
        setTryResult({ path, body: JSON.stringify(JSON.parse(text), null, 2) });
      } catch {
        setTryResult({ path, body: text });
      }
    } catch (err) {
      setTryResult({ path, body: `Request failed: ${err instanceof Error ? err.message : String(err)}` });
    } finally {
      setTrying(false);
    }
  }

  const isDark = theme === "dark" || (theme === "system" && systemTheme === "dark");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* ---------------------------------------------------------- header */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold tracking-tight truncate">DataVerse Academy</span>
                <Badge variant="outline" className="hidden sm:inline-flex border-emerald-500/40 text-emerald-700 dark:text-emerald-400">
                  Foundation Console
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground hidden sm:block truncate">
                Authentication · RBAC · Curriculum · Progress · Grading · Certificates · Analytics · AI Tutor
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {mounted && (
              <Button variant="ghost" size="icon" onClick={() => setTheme(isDark ? "light" : "dark")} aria-label="Toggle theme">
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            )}
            {sessionLoaded &&
              (sessionUser ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex flex-col items-end leading-tight">
                    <span className="text-sm font-medium">{sessionUser.name}</span>
                    <span className="text-xs text-muted-foreground">{sessionUser.role}</span>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 text-sm font-semibold">
                    {sessionUser.name.slice(0, 1)}
                  </div>
                  <Button variant="outline" size="sm" onClick={logout} className="gap-1.5">
                    <LogOut className="h-3.5 w-3.5" /> Sign out
                  </Button>
                </div>
              ) : (
                <Button size="sm" onClick={() => setLoginOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Sign in
                </Button>
              ))}
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------ main */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
            <TabsTrigger value="overview" className="gap-1.5 py-2">
              <Activity className="h-4 w-4" /> Overview
            </TabsTrigger>
            <TabsTrigger value="catalog" className="gap-1.5 py-2">
              <BookOpen className="h-4 w-4" /> Catalog
            </TabsTrigger>
            <TabsTrigger value="rbac" className="gap-1.5 py-2">
              <ShieldCheck className="h-4 w-4" /> Access Control
            </TabsTrigger>
            <TabsTrigger value="api" className="gap-1.5 py-2">
              <Terminal className="h-4 w-4" /> API Explorer
            </TabsTrigger>
          </TabsList>

          {/* ================================================== OVERVIEW */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={Server}
                label="API Service"
                value={health ? "Healthy" : "…"}
                hint={health ? `DB ${health.database} · ${health.latencyMs}ms` : "checking"}
                tone="emerald"
              />
              <StatCard icon={BookOpen} label="Published Courses" value={coursesMeta ? String(coursesMeta.total) : "…"} hint="server-side count" />
              <StatCard icon={Layers} label="Published Lessons" value={counts.lessons === null ? "…" : String(counts.lessons)} hint="content tree" />
              <StatCard
                icon={sessionUser ? ShieldCheck : Eye}
                label="Your Session"
                value={sessionUser ? sessionUser.role : "GUEST"}
                hint={sessionUser ? `${sessionUser.permissions.length} permissions` : "read-only catalog access"}
                tone={sessionUser ? "emerald" : "slate"}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon={Database} label="Subjects" value={counts.subjects === null ? "…" : String(counts.subjects)} />
              <StatCard icon={Zap} label="Learning Paths" value={counts.paths === null ? "…" : String(counts.paths)} />
              <StatCard icon={BookOpen} label="Glossary Terms" value={counts.glossary === null ? "…" : String(counts.glossary)} />
              <StatCard icon={Award} label="Achievements" value={counts.achievements === null ? "…" : String(counts.achievements)} />
            </div>

            {/* contextual panels */}
            {canReadAll && platform && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <TrendingUp className="h-4 w-4 text-emerald-600" /> Platform Analytics (admin view)
                  </CardTitle>
                  <CardDescription>
                    Live from GET /api/analytics/platform — {platform.totals.users} users, {platform.totals.enrollments} enrollments,{" "}
                    {platform.completionRate}% completion rate, {platform.totals.certificates} certificates issued.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {platform.topCourses.map((c) => (
                    <div key={c.id} className="rounded-lg border p-3">
                      <div className="text-sm font-medium truncate">{c.title}</div>
                      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{c.level}</span>
                        <span className="font-mono">{c.enrollments} enrolled</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {isStudent && learner && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <TrendingUp className="h-4 w-4 text-emerald-600" /> Your Learning Analytics
                  </CardTitle>
                  <CardDescription>Live from GET /api/me — the progress engine keeps these numbers consistent.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  <MiniStat label="XP" value={String(learner.xp)} />
                  <MiniStat label="Lessons" value={String(learner.lessonsCompleted)} />
                  <MiniStat label="Hours" value={String(learner.hoursLearned)} />
                  <MiniStat label="Quiz avg" value={learner.quizAvgScore === null ? "—" : `${learner.quizAvgScore}%`} />
                  <MiniStat label="Streak" value={String(learner.longestStreak)} />
                  <MiniStat label="Certificates" value={String(learner.certificates)} />
                </CardContent>
              </Card>
            )}

            {/* demo accounts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Demo accounts — the RBAC matrix, live</CardTitle>
                <CardDescription>
                  Every account below is seeded with a different role. Sign in and watch the API permissions change
                  (try creating a course as a student, then as Sam the Content Editor).
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {DEMO_ACCOUNTS.map((a) => (
                  <button
                    key={a.email}
                    onClick={() => {
                      setLoginEmail(a.email);
                      setLoginPassword(a.password);
                      setLoginOpen(true);
                    }}
                    className="group rounded-lg border p-3 text-left transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{a.name}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                        {a.role}
                      </Badge>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{a.blurb}</div>
                    <div className="mt-1.5 font-mono text-[11px] text-muted-foreground truncate">{a.email}</div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ================================================== CATALOG */}
          <TabsContent value="catalog" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Course catalog — live server-side querying</CardTitle>
                <CardDescription>
                  Pagination, filtering, sorting and search all execute in the API (never the client). The exact request is shown
                  under the table.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search courses (server-side contains)…"
                      className="pl-8"
                      aria-label="Search courses"
                    />
                  </div>
                  <Select value={level} onValueChange={(v) => { setPage(1); setLevel(v); }}>
                    <SelectTrigger className="w-full sm:w-40" aria-label="Filter by level">
                      <SelectValue placeholder="Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All levels</SelectItem>
                      <SelectItem value="BEGINNER">Beginner</SelectItem>
                      <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                      <SelectItem value="ADVANCED">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={sort} onValueChange={setSort}>
                    <SelectTrigger className="w-full sm:w-44" aria-label="Sort courses">
                      <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-createdAt">Newest first</SelectItem>
                      <SelectItem value="createdAt">Oldest first</SelectItem>
                      <SelectItem value="title">Title A–Z</SelectItem>
                      <SelectItem value="-title">Title Z–A</SelectItem>
                      <SelectItem value="-estimatedHours">Most hours</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" onClick={refreshCatalog} aria-label="Refresh">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="px-3 py-2.5 font-medium">Course</th>
                        <th className="px-3 py-2.5 font-medium">Level</th>
                        <th className="px-3 py-2.5 font-medium hidden md:table-cell">Instructor</th>
                        <th className="px-3 py-2.5 font-medium hidden sm:table-cell text-right">Modules</th>
                        <th className="px-3 py-2.5 font-medium text-right">Enrolled</th>
                        <th className="px-3 py-2.5 font-medium text-right">Hours</th>
                        <th className="px-3 py-2.5 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coursesLoading &&
                        Array.from({ length: 3 }).map((_, i) => (
                          <tr key={i} className="border-b last:border-0">
                            <td className="px-3 py-3" colSpan={7}>
                              <Skeleton className="h-5 w-3/4" />
                            </td>
                          </tr>
                        ))}
                      {!coursesLoading &&
                        courses.map((c) => (
                          <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-2">
                                <span className="h-2 w-2 rounded-full shrink-0" style={{ background: c.subject.color }} aria-hidden />
                                <div className="min-w-0">
                                  <div className="font-medium truncate max-w-[220px] sm:max-w-xs">{c.title}</div>
                                  <div className="text-xs text-muted-foreground truncate max-w-[220px] sm:max-w-xs">
                                    {c.subject.title}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-3">
                              <Badge variant="outline" className={LEVEL_COLORS[c.level] ?? ""}>
                                {c.level}
                              </Badge>
                            </td>
                            <td className="px-3 py-3 hidden md:table-cell text-muted-foreground">{c.instructor?.name ?? "—"}</td>
                            <td className="px-3 py-3 hidden sm:table-cell text-right font-mono text-xs">{c._count.modules}</td>
                            <td className="px-3 py-3 text-right font-mono text-xs">{c._count.enrollments}</td>
                            <td className="px-3 py-3 text-right font-mono text-xs">{c.estimatedHours}h</td>
                            <td className="px-3 py-3 text-right">
                              {enrolledCourseIds.has(c.id) ? (
                                <Badge variant="secondary" className="text-[11px]">
                                  <Check className="mr-1 h-3 w-3 text-emerald-600" /> Enrolled
                                </Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={!sessionUser || sessionUser.role !== "STUDENT" || enrolling === c.id}
                                  onClick={() => enroll(c)}
                                  className="h-7 text-xs"
                                >
                                  {enrolling === c.id
                                    ? "Enrolling…"
                                    : sessionUser?.role === "STUDENT"
                                      ? "Enroll"
                                      : sessionUser
                                        ? "Students only"
                                        : "Sign in to enroll"}
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      {!coursesLoading && courses.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                            No courses match this query.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* pagination controls */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>Rows:</span>
                    <Select value={String(pageSize)} onValueChange={(v) => { setPage(1); setPageSize(Number(v)); }}>
                      <SelectTrigger className="h-8 w-16" aria-label="Page size">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[5, 10, 20].map((n) => (
                          <SelectItem key={n} value={String(n)}>
                            {n}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {coursesMeta && (
                      <span>
                        showing{" "}
                        <span className="font-mono text-foreground">
                          {(coursesMeta.page - 1) * coursesMeta.pageSize + (courses.length ? 1 : 0)}–
                          {(coursesMeta.page - 1) * coursesMeta.pageSize + courses.length}
                        </span>{" "}
                        of <span className="font-mono text-foreground">{coursesMeta.total}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" disabled={!coursesMeta?.hasPrev} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </Button>
                    <span className="text-sm text-muted-foreground font-mono">
                      {coursesMeta ? `${coursesMeta.page} / ${coursesMeta.totalPages}` : "–"}
                    </span>
                    <Button variant="outline" size="sm" disabled={!coursesMeta?.hasNext} onClick={() => setPage((p) => p + 1)}>
                      Next <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="rounded-md bg-muted/60 px-3 py-2 font-mono text-xs text-muted-foreground break-all">
                  <span className="text-emerald-600 font-semibold">GET</span> {catalogUrl}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ==================================================== RBAC */}
          <TabsContent value="rbac" className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {roles.map((r) => (
                <Card key={r.key} className={r.key === sessionUser?.role ? "border-emerald-500/60" : ""}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">{r.name}</CardTitle>
                      {r.key === sessionUser?.role && (
                        <Badge className="bg-emerald-600 text-white text-[10px]" >You</Badge>
                      )}
                    </div>
                    <CardDescription className="text-xs leading-relaxed">{r.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-mono text-foreground">{r.userCount}</span> users ·{" "}
                      <span className="font-mono text-foreground">{r.permissions.length}</span> permissions
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {r.permissions.slice(0, 4).map((p) => (
                        <Badge key={p.key} variant="secondary" className="text-[10px] font-mono px-1.5 py-0">
                          {p.key}
                        </Badge>
                      ))}
                      {r.permissions.length > 4 && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          +{r.permissions.length - 4}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Permission matrix</CardTitle>
                <CardDescription>
                  Rows are permissions (resource:action), columns are roles. Enforced by the API guard
                  <span className="font-mono"> requirePermission()</span> on every route — this table is rendered from live
                  GET /api/roles data.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="max-h-96 overflow-y-auto rounded-lg border custom-scroll">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-muted/95 backdrop-blur">
                      <tr className="text-left">
                        <th className="px-3 py-2 font-medium">Permission</th>
                        {roles.map((r) => (
                          <th key={r.key} className="px-3 py-2 font-medium text-center whitespace-nowrap">
                            {r.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {allPermissions.map(([key, description]) => (
                        <tr key={key} className="border-t hover:bg-muted/30">
                          <td className="px-3 py-1.5">
                            <div className="font-mono">{key}</div>
                            <div className="text-muted-foreground text-[11px]">{description}</div>
                          </td>
                          {roles.map((r) => (
                            <td key={r.key} className="px-3 py-1.5 text-center">
                              {r.permissions.some((p) => p.key === key) ? (
                                <Check className="h-3.5 w-3.5 mx-auto text-emerald-600" aria-label="granted" />
                              ) : (
                                <X className="h-3.5 w-3.5 mx-auto text-muted-foreground/40" aria-label="denied" />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ================================================== API */}
          <TabsContent value="api" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-5">
              <div className="lg:col-span-3 space-y-4 max-h-[70vh] overflow-y-auto pr-1 custom-scroll">
                {ENDPOINT_GROUPS.map((g) => (
                  <Card key={g.group}>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-sm">
                        <g.icon className="h-4 w-4 text-emerald-600" /> {g.group}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1.5">
                      {g.endpoints.map((e) => (
                        <div
                          key={e.method + e.path}
                          className="flex flex-col gap-1 rounded-md border px-2.5 py-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge variant="outline" className={`font-mono text-[10px] w-14 justify-center ${METHOD_COLORS[e.method]}`}>
                              {e.method}
                            </Badge>
                            <code className="text-xs break-all">{e.path}</code>
                          </div>
                          <div className="flex items-center gap-2 pl-16 sm:pl-0">
                            {e.note && <span className="hidden md:inline text-[11px] text-muted-foreground">{e.note}</span>}
                            <Badge variant="secondary" className="text-[10px] whitespace-nowrap">
                              {e.access}
                            </Badge>
                            {e.method === "GET" && (
                              <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => tryEndpoint(e.path)} disabled={trying}>
                                <Play className="h-3 w-3 mr-1" /> Try
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="lg:col-span-2">
                <Card className="lg:sticky lg:top-24">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Code2 className="h-4 w-4 text-emerald-600" /> Live response
                    </CardTitle>
                    <CardDescription className="font-mono text-[11px] break-all">
                      {tryResult ? tryResult.path : "Press “Try” on any GET endpoint"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <pre className="max-h-[55vh] overflow-auto rounded-md bg-muted/60 p-3 text-[11px] leading-relaxed font-mono whitespace-pre-wrap break-all custom-scroll">
                      {tryResult?.body ?? "// Response JSON appears here, straight from the route handler."}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* ---------------------------------------------------------- footer */}
      <footer className="border-t bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
          <span>
            DataVerse Academy — technical foundation. Next.js 16 · Prisma · normalized relational schema ·{" "}
            {health ? "SQLite (sandbox), Postgres-ready" : "…"}
          </span>
          <span className="font-mono">
            {health ? `api healthy · ${health.latencyMs}ms db latency` : "connecting…"}
          </span>
        </div>
      </footer>

      {/* ---------------------------------------------------- login dialog */}
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sign in to DataVerse Academy</DialogTitle>
            <DialogDescription>
              Sessions are opaque tokens stored server-side (scrypt-hashed passwords, httpOnly cookie). Pick a demo account from
              the Overview tab or enter credentials.
            </DialogDescription>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              login(loginEmail, loginPassword);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input id="login-email" type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required autoComplete="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <Input
                id="login-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {loginEmail && (
              <div className="rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                Demo account: <span className="font-mono">{loginEmail}</span>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setLoginOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loginBusy} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {loginBusy ? "Signing in…" : "Sign in"}
              </Button>
            </div>
          </form>
          <Separator />
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.slice(0, 6).map((a) => (
              <button
                key={a.email}
                type="button"
                onClick={() => login(a.email, a.password)}
                disabled={loginBusy}
                className="rounded-md border px-2.5 py-2 text-left text-xs hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-colors"
              >
                <div className="font-medium">{a.name}</div>
                <div className="text-muted-foreground font-mono text-[10px] truncate">{a.role}</div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------ small parts

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = "slate",
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
  tone?: "slate" | "emerald";
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-4">
        <div className="min-w-0">
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="mt-1 text-xl font-semibold tracking-tight truncate">{value}</div>
          {hint && <div className="mt-0.5 text-[11px] text-muted-foreground truncate">{hint}</div>}
        </div>
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            tone === "emerald" ? "bg-emerald-600/15 text-emerald-600" : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </CardContent>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}
