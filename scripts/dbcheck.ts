import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const [courses, modules, lessons, exercises, quizzes, questions, users, achievements, enrollments, subjects, progress] = await Promise.all([
    db.course.count(), db.module.count(), db.lesson.count(), db.exercise.count(),
    db.quiz.count(), db.quizQuestion.count(), db.user.count(), db.achievement.count(),
    db.enrollment.count(), db.subject.count(), db.lessonProgress.count(),
  ]);
  console.log({ courses, modules, lessons, exercises, quizzes, questions, users, achievements, enrollments, subjects, progress });
  const cs = await db.course.findMany({ select: { slug: true, title: true, status: true, level: true, estimatedHours: true }, orderBy: { slug: "asc" } });
  console.table(cs);
  const qk = await db.quiz.groupBy({ by: ["kind"], _count: true });
  console.log(qk);
  const ac = await db.achievement.findMany({ select: { code: true, title: true, points: true } });
  console.log(ac.map(a => `${a.code} (${a.points}p)`).join(", "));
}
main().finally(() => db.$disconnect());
