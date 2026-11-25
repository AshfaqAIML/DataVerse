/**
 * Demo-learner seed — a REAL account with a REAL study history so the
 * dashboard's analytics charts can be verified live. Every row goes through
 * the same tables the platform writes to in production; nothing in the UI
 * is mocked.
 *
 *   bun scripts/seed-demo-learner.ts            (idempotent reset + create)
 *
 * The learner: Asha Patel — 4 enrollments (one completed), 30 completed
 * lessons spread across 84 days with realistic gaps and a live streak,
 * 6 graded quiz attempts, 8 exercise submissions, 2 project submissions,
 * 2 achievements, 1 certificate.
 */
import { db } from "../src/lib/db";
import { hashPassword } from "../src/auth/password";

const DEMO_EMAIL = "asha@dataverse.dev";
const DEMO_PASSWORD = "learn-and-verify-2026";

const DAY = 24 * 60 * 60 * 1000;
const ago = (days: number, hour = 19) => {
  const d = new Date(Date.now() - days * DAY);
  d.setHours(hour, 24, 0, 0);
  return d;
};

/** the study pattern: which of the last 84 days were active (day 0 = today) */
function activeDaysPattern(): number[] {
  const days: number[] = [];
  // weeks 1–6: steady 3–4 days/week (days 77..36)
  for (let w = 0; w < 6; w++) {
    days.push(77 - w * 7, 75 - w * 7, 73 - w * 7); // Mon/Wed/Fri rhythm
    if (w % 2 === 0) days.push(71 - w * 7);
  }
  // a 9-day holiday gap (days 35..27 untouched)
  // weeks after the gap: heavier (days 26..10), Tue/Thu/Sat/Sun
  for (let w = 0; w < 3; w++) {
    days.push(26 - w * 7, 24 - w * 7, 22 - w * 7, 21 - w * 7);
  }
  // the last stretch: a live 6-day streak (days 5..0)
  days.push(5, 4, 3, 2, 1, 0);
  return days.filter((d) => d >= 0 && d <= 83).sort((a, b) => a - b); // oldest first — lesson i lands on dayFor(i), the last lesson nearest today
}

async function reset() {
  const existing = await db.user.findUnique({ where: { email: DEMO_EMAIL }, select: { id: true } });
  if (existing) {
    await db.user.delete({ where: { id: existing.id } }); // cascades progress
    console.log("removed the previous demo learner (cascade)");
  }
  // demo course shells (from an interrupted run) are rebuilt from scratch
  const shells = await db.course.findMany({ where: { slug: { endsWith: "-demo" } }, select: { id: true } });
  for (const s of shells) await db.course.delete({ where: { id: s.id } }); // cascades modules/lessons/projects
  const paths = await db.learningPath.findMany({ where: { slug: "data-scientist-demo" }, select: { id: true } });
  for (const lp of paths) await db.learningPath.delete({ where: { id: lp.id } });
  if (shells.length > 0) console.log(`rebuilt ${shells.length} demo course shells`);
}

async function upsertSubject(slug: string, title: string, color: string, description: string) {
  return db.subject.upsert({ where: { slug }, update: { title, color, description }, create: { slug, title, color, description } });
}

async function main() {
  await reset();

  const studentRole = await db.role.upsert({
    where: { key: "STUDENT" },
    update: {},
    create: { key: "STUDENT", name: "Student", description: "A learner with personal progress tracking" },
  });

  const prog = await upsertSubject("programming-demo", "Programming", "#6366f1", "Python, SQL and the craft of code");
  const stats = await upsertSubject("statistics-demo", "Statistics", "#10b981", "Describing data and reasoning under uncertainty");
  const da = await upsertSubject("data-analysis-demo", "Data Analysis", "#0ea5e9", "From raw tables to decisions");

  const mkCourse = async (slug: string, title: string, subtitle: string, subjectId: string, hours: number, modules: number, lessonsPerModule: number) => {
    const course = await db.course.create({
      data: { slug, title, subtitle, description: `${title} — the seeded demo course carrying genuine analytics history.`, subjectId, level: "BEGINNER", status: "DRAFT", estimatedHours: hours },
    });
    let lessonNo = 0;
    for (let mi = 0; mi < modules; mi++) {
      const module = await db.module.create({ data: { courseId: course.id, title: `Module ${mi + 1}: ${["Foundations", "Working with Data", "Craft"][mi] ?? "Practice"}`, orderIndex: mi } });
      const chapter = await db.chapter.create({ data: { moduleId: module.id, title: `Chapter ${mi + 1}`, orderIndex: 0 } });
      for (let li = 0; li < lessonsPerModule; li++) {
        lessonNo += 1;
        const lesson = await db.lesson.create({
          data: { chapterId: chapter.id, title: `${title.split(" ")[0]} lesson ${lessonNo}: ${["basics", "practice", "deep dive", "review", "application", "synthesis", "pitfalls", "next steps"][li % 8]}`, orderIndex: li, estimatedMinutes: 35, status: "PUBLISHED" },
        });
        // one checkpoint quiz on the first lesson of each module
        if (li === 0 && mi < 2) {
          const quiz = await db.quiz.create({ data: { lessonId: lesson.id, title: `Checkpoint: ${title} module ${mi + 1}`, kind: "CHECKPOINT", passingScore: 70 } });
          for (let qi = 0; qi < 3; qi++) {
            const q = await db.quizQuestion.create({ data: { quizId: quiz.id, prompt: `Checkpoint question ${qi + 1} for ${title}, module ${mi + 1}?`, kind: "MCQ", points: 1, orderIndex: qi, explanation: "Seeded explanation." } });
            for (let oi = 0; oi < 3; oi++) {
              await db.answerOption.create({ data: { questionId: q.id, text: `Option ${oi + 1}`, isCorrect: oi === 0, orderIndex: oi } });
            }
          }
        }
        // one exercise on the last lesson of each module
        if (li === lessonsPerModule - 1) {
          await db.exercise.create({
            data: {
              lessonId: lesson.id,
              title: `Exercise: ${title} module ${mi + 1}`,
              prompt: "Write the function so the tests pass.",
              language: "PYTHON",
              difficulty: "EASY",
              orderIndex: mi,
              starterCode: "def solve(x):\n    # TODO\n    pass\n",
            },
          });
        }
      }
    }
    return db.course.findUniqueOrThrow({
      where: { slug },
      include: { modules: { include: { chapters: { include: { lessons: { include: { quizzes: true, exercises: true } } } } } } },
    });
  };

  const python = await mkCourse("python-foundations-demo", "Python Foundations", "From first line to confident scripts", prog.id, 24, 2, 8);
  const statsCourse = await mkCourse("descriptive-statistics-demo", "Descriptive Statistics", "Centres, spread and shape", stats.id, 18, 2, 6);
  const analytics = await mkCourse("data-analytics-demo", "Data Analytics Fundamentals", "Questions, tables and answers", da.id, 20, 2, 5);
  const sqlCourse = await mkCourse("sql-for-analysts-demo", "SQL for Analysts", "Select, join, aggregate", prog.id, 14, 2, 4);

  const flat = (course: typeof python) => course.modules.flatMap((m) => m.chapters.flatMap((c) => c.lessons));

  // a learning path so the dashboard roadmap panel has a genuine plan
  const path = await db.learningPath.upsert({
    where: { slug: "data-scientist-demo" },
    update: {},
    create: { slug: "data-scientist-demo", title: "The Data Scientist Roadmap", description: "The seeded staged path — programming, then statistics, then analysis.", audience: "Demo learners", status: "PUBLISHED" },
  });
  const pathOrder: Array<[string, number, number, string | null]> = [
    [python.id, 0, 1, "Code Foundations"],
    [statsCourse.id, 1, 2, "Numbers That Describe"],
    [analytics.id, 2, 3, "Working with Data"],
    [sqlCourse.id, 3, 4, "The Query Craft"],
  ];
  for (const [courseId, orderIndex, stageIndex, stageTitle] of pathOrder) {
    const existingLink = await db.learningPathCourse.findFirst({ where: { learningPathId: path.id, courseId } });
    if (!existingLink) {
      await db.learningPathCourse.create({ data: { learningPathId: path.id, courseId, orderIndex, stageIndex, stageTitle } });
    }
  }

  // projects
  let projA = await db.project.findFirst({ where: { courseId: python.id } });
  if (!projA) {
    projA = await db.project.create({
      data: { courseId: python.id, title: "Sales Summary CLI", brief: "Read a CSV and print an honest summary.", requirements: ["parse csv", "compute totals", "format output"], difficulty: "BEGINNER", points: 80, status: "PUBLISHED" },
    });
  }
  let projB = await db.project.findFirst({ where: { courseId: analytics.id } });
  if (!projB) {
    projB = await db.project.create({
      data: { courseId: analytics.id, title: "Retail Case Study", brief: "Answer five business questions from a raw extract.", requirements: ["clean", "explore", "report"], difficulty: "INTERMEDIATE", points: 120, status: "PUBLISHED" },
    });
  }

  // achievements
  const ach = async (code: string, title: string, description: string, points: number) =>
    (await db.achievement.findUnique({ where: { code } })) ?? db.achievement.create({ data: { code, title, description, points, icon: "star" } });
  const a1 = await ach("first-steps", "First Steps", "Complete your first lesson", 20);
  const a2 = await ach("quiz-novice", "Quiz Novice", "Pass five checkpoint quizzes", 50);

  // ---------------------------------------------------------------- the learner
  const user = await db.user.create({
    data: {
      email: DEMO_EMAIL,
      passwordHash: await hashPassword(DEMO_PASSWORD),
      name: "Asha Patel",
      headline: "Career changer, aiming at data analysis",
      roleId: studentRole.id,
    },
  });

  const courses = [
    { course: python, pct: 1.0, status: "COMPLETED" as const, doneCount: flat(python).length },
    { course: statsCourse, pct: 0.75, status: "ACTIVE" as const, doneCount: Math.floor(flat(statsCourse).length * 0.75) },
    { course: analytics, pct: 0.4, status: "ACTIVE" as const, doneCount: Math.floor(flat(analytics).length * 0.4) },
    { course: sqlCourse, pct: 0.25, status: "ACTIVE" as const, doneCount: Math.floor(flat(sqlCourse).length * 0.25) },
  ];

  const activeDays = activeDaysPattern();
  // distribute the 30 completed lessons over the active days (newest days first)
  const completedLessons = courses.flatMap((c) => flat(c.course).slice(0, c.doneCount).map((l) => ({ lesson: l, course: c.course })));

  // spread the completed lessons evenly across the pattern, oldest → newest,
  // so the final lessons land on the recent days (the live streak)
  const dayFor = (i: number) => {
    const at = Math.min(activeDays.length - 1, Math.floor((i / Math.max(1, completedLessons.length)) * activeDays.length));
    return activeDays[at];
  };
  let lastLessonId: string | null = null;

  for (const [i, item] of completedLessons.entries()) {
    const d = dayFor(i);
    const minutes = 18 + ((i * 7) % 34);
    await db.lessonProgress.create({
      data: {
        userId: user.id,
        lessonId: item.lesson.id,
        status: "COMPLETED",
        completedAt: ago(d, 14 + (i % 5)),
        lastAccessedAt: ago(d, 14 + (i % 5)),
        timeSpentMinutes: minutes,
        quizBestScore: i % 5 === 0 ? 71 + (i % 20) : null,
      },
    });
    lastLessonId = item.lesson.id;
  }

  for (const c of courses) {
    const total = flat(c.course).length;
    const enrollment = await db.enrollment.create({
      data: {
        userId: user.id,
        courseId: c.course.id,
        status: c.status,
        enrolledAt: ago(c.status === "COMPLETED" ? 80 : 60 - Math.round(c.pct * 20)),
        completedAt: c.status === "COMPLETED" ? ago(30) : null,
        source: "self",
      },
    });
    await db.courseProgress.create({
      data: {
        userId: user.id,
        courseId: c.course.id,
        enrollmentId: enrollment.id,
        percentage: Math.round(c.pct * 100),
        lessonsCompleted: c.doneCount,
        lessonsTotal: total,
        completedLessonsStreak: c.status === "COMPLETED" ? total : Math.min(4, c.doneCount),
        lastLessonId: c.status === "COMPLETED" ? null : lastLessonId,
        updatedAt: ago(c.status === "COMPLETED" ? 30 : 1),
      },
    });
  }

  // quiz attempts on the checkpoint quizzes (graded, mixed outcomes)
  const quizByCourse: Array<[typeof python, number[]]> = [
    [python, [71, 83, 92]],
    [statsCourse, [62, 79]],
    [analytics, [68]],
  ];
  const attemptDates = [70, 55, 40, 33, 20, 8];
  let attemptIdx = 0;
  for (const [course, scores] of quizByCourse) {
    const quizzes = flat(course).flatMap((l) => l.quizzes).slice(0, scores.length);
    for (const [qi, quiz] of quizzes.entries()) {
      const score = scores[qi];
      await db.assessmentAttempt.create({
        data: {
          userId: user.id,
          quizId: quiz.id,
          status: "GRADED",
          score,
          passed: score >= 70,
          startedAt: ago(attemptDates[attemptIdx] ?? 3, 15),
          submittedAt: ago(attemptDates[attemptIdx] ?? 3, 16),
          gradedAt: ago(attemptDates[attemptIdx] ?? 3, 16),
        },
      });
      attemptIdx += 1;
    }
  }

  // exercise submissions — a PASSED / ERROR mix over the weeks
  const exercisePairs = [python, statsCourse, analytics].flatMap((c) => flat(c).flatMap((l) => l.exercises.map((e) => ({ e }))));
  const submissionSpecs: Array<{ days: number; status: string; score: number | null }> = [
    { days: 68, status: "ERROR", score: null },
    { days: 64, status: "PASSED", score: 100 },
    { days: 50, status: "PASSED", score: 90 },
    { days: 41, status: "ERROR", score: null },
    { days: 22, status: "PASSED", score: 95 },
    { days: 12, status: "PASSED", score: 85 },
    { days: 6, status: "PASSED", score: 100 },
    { days: 1, status: "PASSED", score: 90 },
  ];
  for (const [i, spec] of submissionSpecs.entries()) {
    const target = exercisePairs[i % exercisePairs.length];
    if (!target) break;
    await db.submission.create({
      data: {
        userId: user.id,
        exerciseId: target.e.id,
        code: "def solve(x):\n    return x",
        status: spec.status,
        score: spec.score,
        createdAt: ago(spec.days, 17),
      },
    });
  }

  // project submissions
  await db.projectSubmission.create({
    data: { userId: user.id, projectId: projA.id, status: "APPROVED", score: 88, repoUrl: "https://github.com/asha/sales-summary", submittedAt: ago(28), reviewedAt: ago(26), notes: "Clean, tested, honest." },
  });
  await db.projectSubmission.create({
    data: { userId: user.id, projectId: projB.id, status: "UNDER_REVIEW", submittedAt: ago(4), repoUrl: "https://github.com/asha/retail-case" },
  });

  // achievements + certificate
  await db.achievementUnlock.create({ data: { userId: user.id, achievementId: a1.id, unlockedAt: ago(70) } });
  await db.achievementUnlock.create({ data: { userId: user.id, achievementId: a2.id, unlockedAt: ago(8) } });
  await db.certificate.create({
    data: {
      code: `DVA-DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      userId: user.id,
      courseId: python.id,
      title: "DataVerse Academy — Python Foundations Certificate",
      score: 88,
      grade: "DISTINCTION",
      issuedAt: ago(30),
    },
  });

  // ---------------------------------------------------------------- summary
  const [lp, cp, aa, sb, ps, cert] = await Promise.all([
    db.lessonProgress.count({ where: { userId: user.id } }),
    db.courseProgress.count({ where: { userId: user.id } }),
    db.assessmentAttempt.count({ where: { userId: user.id } }),
    db.submission.count({ where: { userId: user.id } }),
    db.projectSubmission.count({ where: { userId: user.id } }),
    db.certificate.count({ where: { userId: user.id } }),
  ]);
  console.log(`\ndemo learner seeded: ${user.email} / ${DEMO_PASSWORD}`);
  console.log(`lessonProgress=${lp} courseProgress=${cp} attempts=${aa} submissions=${sb} projects=${ps} certificates=${cert}`);
  console.log(`active days in the pattern: ${activeDays.length} of 84`);
}

main()
  .catch((e) => {
    console.error("seed failed:", e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
