/**
 * Audit: lesson-content completeness per course/school.
 * Counts lessons, sections, exercises, quizzes per course so we can see
 * which subjects are full courses vs registry shells.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const courses = await db.course.findMany({
    orderBy: [{ slug: "asc" }],
    include: {
      subject: true,
      modules: {
        include: {
          chapters: {
            include: {
              lessons: { include: { sections: true, quizzes: { include: { questions: true } }, exercises: true } },
            },
          },
        },
      },
    },
  });

  console.log(
    "course (school)                             lessons sections exers quizes qstns prj"
  );
  const rows: string[] = [];
  for (const c of courses) {
    const lessons = c.modules.flatMap((m) => m.chapters.flatMap((ch) => ch.lessons));
    const sections = lessons.reduce((a, l) => a + l.sections.length, 0);
    const exercises = lessons.reduce((a, l) => a + l.exercises.length, 0);
    const quizzes = lessons.reduce((a, l) => a + l.quizzes.length, 0);
    const questions = lessons.reduce(
      (a, l) => a + l.quizzes.reduce((b, q) => b + q.questions.length, 0),
      0
    );
    const projects = c.subject?.projects?.length ?? 0;
    rows.push(
      `${(c.slug + " (" + (c.subject?.school ?? "?") + ")").padEnd(44)} ${String(lessons.length).padStart(7)} ${String(
        sections
      ).padStart(8)} ${String(exercises).padStart(5)} ${String(quizzes).padStart(6)} ${String(questions).padStart(
        5
      )} ${String(projects).padStart(4)}`
    );
  }
  console.log(rows.join("\n"));
  const totalLessons = await db.lesson.count();
  const totalSections = await db.lessonSection.count();
  console.log(`\nTOTAL lessons=${totalLessons} sections=${totalSections}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
