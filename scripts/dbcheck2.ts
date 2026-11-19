import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const quizzes = await db.quiz.findMany({
    include: {
      lesson: { include: { chapter: { include: { module: { include: { course: { select: { slug: true, title: true } } } } } } } },
      _count: { select: { questions: true } },
      questions: { include: { answerOptions: true } },
    },
  });
  for (const q of quizzes) {
    const kinds = [...new Set(q.questions.map((x) => x.kind))].join(",");
    console.log(`${q.kind.padEnd(12)} pass=${q.passingScore} attempts=${q.maxAttempts ?? "∞"} Q=${q._count.questions} kinds=${kinds} | ${q.lesson.chapter.module.course.slug} / ${q.title}`);
  }
  console.log("\n--- exercises ---");
  const ex = await db.exercise.findMany({
    include: {
      lesson: {
        include: {
          chapter: { include: { module: { include: { course: { select: { slug: true } } } } } },
        },
      },
      _count: { select: { testCases: true } },
    },
  });
  for (const e of ex) console.log(`${e.language} ${e.difficulty.padEnd(8)} tests=${e._count.testCases} | ${e.lesson.chapter.module.course.slug} / ${e.title}`);
  console.log("\n--- achievements ---");
  const ac = await db.achievement.findMany();
  for (const a of ac) console.log(`${a.code.padEnd(24)} ${a.points}p ${a.title} — ${a.description}`);
  console.log("\n--- learning paths ---");
  const lp = await db.learningPath.findMany({ include: { courses: { include: { course: { select: { slug: true, title: true } } } } } });
  for (const p of lp) {
    console.log(p.slug, "-", p.title);
    for (const c of p.courses) console.log("   stage", c.stageIndex, c.stageTitle, "->", c.course.title);
  }
  console.log("\n--- published courses ---");
  const cs = await db.course.findMany({ where: { status: "PUBLISHED" }, include: { subject: true, _count: { select: { modules: true } } } });
  for (const c of cs) console.log(c.slug, "|", c.title, "|", c.subject.slug, "| modules:", c._count.modules, "| hours:", c.estimatedHours);
}
main().finally(() => db.$disconnect());
