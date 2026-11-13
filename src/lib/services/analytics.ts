import { db } from "@/lib/db";
import { AppError, forbidden, notFound } from "@/lib/api/errors";
import type { SessionUser } from "@/auth/session";

/**
 * Analytics service.
 *
 * - studentOverview: the learner dashboard payload
 *   (enrollments, XP, streak, time spent, quiz/exercise stats, activity).
 * - courseAnalytics: per-course funnel for instructors/staff.
 * - platformOverview: admin KPI panel (counts, 14-day trend, top courses).
 *
 * Read scope is enforced at the route layer via analytics:read-own /
 * analytics:read-all; this module only aggregates.
 */

export async function studentOverview(userId: string) {
  const [
    enrollments,
    lessonProgressAgg,
    timeSpentAgg,
    quizAgg,
    exerciseStats,
    unlockedCount,
    certificates,
    recentActivity,
    upcoming,
  ] = await Promise.all([
    db.enrollment.findMany({
      where: { userId, status: { in: ["ACTIVE", "COMPLETED"] } },
      include: {
        course: { select: { id: true, slug: true, title: true, level: true, heroImage: true, subject: { select: { title: true, color: true } } } },
        courseProgress: true,
      },
      orderBy: { enrolledAt: "desc" },
    }),
    db.lessonProgress.aggregate({ where: { userId, status: "COMPLETED" }, _count: true }),
    db.lessonProgress.aggregate({ where: { userId }, _sum: { timeSpentMinutes: true } }),
    db.assessmentAttempt.aggregate({ where: { userId, status: "GRADED" }, _avg: { score: true }, _count: true }),
    db.submission.groupBy({ by: ["status"], where: { userId }, _count: true }),
    db.achievementUnlock.count({ where: { userId } }),
    db.certificate.count({ where: { userId } }),
    db.lessonProgress.findMany({
      where: { userId, status: "COMPLETED" },
      orderBy: { completedAt: "desc" },
      take: 10,
      include: { lesson: { select: { id: true, title: true, estimatedMinutes: true, chapter: { select: { title: true, module: { select: { title: true, courseId: true } } } } } } },
    }),
    db.notification.count({ where: { userId, readAt: null } }),
  ]);

  // total achievement points via join-safe path
  const unlocked = await db.achievementUnlock.findMany({ where: { userId }, include: { achievement: { select: { points: true } } } });
  const points = unlocked.reduce((s, u) => s + u.achievement.points, 0);

  const streaks = await db.courseProgress.findMany({ where: { userId }, select: { completedLessonsStreak: true } });

  const lessonsCompleted = lessonProgressAgg._count;
  const totalMinutes = timeSpentAgg._sum.timeSpentMinutes ?? 0;
  const exercisesPassed = exerciseStats.find((s) => s.status === "PASSED")?._count ?? 0;
  const exerciseTotal = exerciseStats.reduce((s, g) => s + g._count, 0);

  return {
    xp: points + lessonsCompleted * 10,
    lessonsCompleted,
    learningMinutes: totalMinutes,
    hoursLearned: Math.round((totalMinutes / 60) * 10) / 10,
    quizzesTaken: quizAgg._count,
    quizAvgScore: quizAgg._avg.score ? Math.round(quizAgg._avg.score * 10) / 10 : null,
    exercisesPassed,
    exercisesTotal: exerciseTotal,
    achievementsUnlocked: unlockedCount,
    certificates,
    longestStreak: streaks.reduce((m, s) => Math.max(m, s.completedLessonsStreak), 0),
    unreadNotifications: upcoming,
    enrollments: enrollments.map((e) => ({
      courseId: e.course.id,
      courseSlug: e.course.slug,
      courseTitle: e.course.title,
      level: e.course.level,
      subject: e.course.subject,
      status: e.status,
      percentage: e.courseProgress?.percentage ?? 0,
      lessonsCompleted: e.courseProgress?.lessonsCompleted ?? 0,
      lessonsTotal: e.courseProgress?.lessonsTotal ?? 0,
      enrolledAt: e.enrolledAt,
      completedAt: e.completedAt,
    })),
    recentActivity: recentActivity.map((r) => ({
      lessonId: r.lesson.id,
      lessonTitle: r.lesson.title,
      moduleTitle: r.lesson.chapter.module.title,
      courseId: r.lesson.chapter.module.courseId,
      completedAt: r.completedAt,
      minutes: r.timeSpentMinutes,
    })),
  };
}

export async function courseAnalytics(courseId: string) {
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      _count: { select: { enrollments: true, modules: true, certificates: true } },
    },
  });
  if (!course) throw notFound("Course not found");

  const [lessonsTotal, progressRows, quizAgg, submissionsAgg, topLearners] = await Promise.all([
    db.lesson.count({ where: { chapter: { module: { courseId } } } }),
    db.courseProgress.findMany({ where: { courseId }, select: { percentage: true, lessonsCompleted: true, userId: true } }),
    db.assessmentAttempt.groupBy({
      by: ["passed"],
      where: { quiz: { lesson: { chapter: { module: { courseId } } } }, status: "GRADED" },
      _count: true,
      _avg: { score: true },
    }),
    db.submission.groupBy({
      by: ["status"],
      where: { exercise: { lesson: { chapter: { module: { courseId } } } } },
      _count: true,
    }),
    db.courseProgress.findMany({
      where: { courseId },
      orderBy: { percentage: "desc" },
      take: 5,
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
    }),
  ]);

  const active = progressRows.filter((p) => p.percentage > 0 && p.percentage < 100).length;
  const completed = progressRows.filter((p) => p.percentage >= 100).length;
  const notStarted = progressRows.length - active - completed;
  const avgProgress = progressRows.length > 0
    ? Math.round((progressRows.reduce((s, p) => s + p.percentage, 0) / progressRows.length) * 10) / 10
    : 0;

  const quizAttempts = quizAgg.reduce((s, g) => s + g._count, 0);
  const quizPassed = quizAgg.find((g) => g.passed === true)?._count ?? 0;
  const quizAvgScore = (() => {
    const w = quizAgg.map((g) => ({ avg: g._avg.score ?? 0, n: g._count })).filter((x) => x.n > 0);
    const n = w.reduce((s, x) => s + x.n, 0);
    return n > 0 ? Math.round((w.reduce((s, x) => s + x.avg * x.n, 0) / n) * 10) / 10 : null;
  })();

  return {
    courseId: course.id,
    courseTitle: course.title,
    status: course.status,
    lessonsTotal,
    modulesTotal: course._count.modules,
    enrolledTotal: course._count.enrollments,
    certificatesIssued: course._count.certificates,
    funnel: { notStarted, active, completed },
    avgProgress,
    quiz: { attempts: quizAttempts, passed: quizPassed, avgScore: quizAvgScore },
    exercises: {
      byStatus: Object.fromEntries(submissionsAgg.map((g) => [g.status, g._count])),
      total: submissionsAgg.reduce((s, g) => s + g._count, 0),
    },
    topLearners: topLearners.map((p) => ({
      user: p.user,
      percentage: p.percentage,
      lessonsCompleted: p.lessonsCompleted,
    })),
  };
}

export async function platformOverview() {
  const now = new Date();
  const since = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000);

  const [
    users, courses, lessons, exercises, quizzes, glossaryTerms,
    publishedCourses, enrollments, completions, certificates,
    activeLearners, submissions, gradedAttempts, discussions,
  ] = await Promise.all([
    db.user.count(),
    db.course.count(),
    db.lesson.count(),
    db.exercise.count(),
    db.quiz.count(),
    db.glossaryTerm.count(),
    db.course.count({ where: { status: "PUBLISHED" } }),
    db.enrollment.count(),
    db.enrollment.count({ where: { status: "COMPLETED" } }),
    db.certificate.count(),
    db.enrollment.count({ where: { status: "ACTIVE" } }),
    db.submission.count(),
    db.assessmentAttempt.count({ where: { status: "GRADED" } }),
    db.discussion.count(),
  ]);

  // 14-day enrollment trend
  const trendRows = await db.enrollment.findMany({
    where: { enrolledAt: { gte: since } },
    select: { enrolledAt: true },
  });
  const trend: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    trend.push({ date: key, count: trendRows.filter((r) => r.enrolledAt.toISOString().slice(0, 10) === key).length });
  }

  const topCourses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    include: { _count: { select: { enrollments: true } }, subject: { select: { title: true, color: true } } },
    orderBy: { enrollments: { _count: "desc" } },
    take: 5,
  });

  const roleBreakdown = await db.user.groupBy({ by: ["roleId"], _count: true });
  const roles = await db.role.findMany({ select: { id: true, key: true, name: true } });

  return {
    totals: {
      users, courses, publishedCourses, lessons, exercises, quizzes,
      glossaryTerms, enrollments, activeLearners, completions,
      certificates, submissions, gradedAttempts, discussions,
    },
    completionRate: enrollments > 0 ? Math.round((completions / enrollments) * 1000) / 10 : 0,
    enrollmentTrend14d: trend,
    topCourses: topCourses.map((c) => ({
      id: c.id, slug: c.slug, title: c.title, level: c.level,
      subject: c.subject, enrollments: c._count.enrollments,
    })),
    usersByRole: roleBreakdown.map((r) => ({
      role: roles.find((x) => x.id === r.roleId)?.key ?? r.roleId,
      count: r._count,
    })),
  };
}

/** Guard: analytics:read-all or (own analytics for analytics:read-own). */
export function assertAnalyticsScope(actor: SessionUser, targetUserId?: string) {
  if (actor.permissions.includes("analytics:read-all")) return;
  if (targetUserId && actor.id === targetUserId && actor.permissions.includes("analytics:read-own")) return;
  throw forbidden("You can only read your own analytics");
}
